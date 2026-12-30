/* Ô ăn quan, đấu với máy, 2 người cùng máy thay lượt (two-players.js), hoặc theo lượt qua link tin nhắn (link-match.js).
   Luật dân gian ở mandarin-square-rules.js, viết mới cho Game9K.
   Ô đánh số theo vòng ngược chiều kim đồng hồ: 0 = quan, 1..5 = dân của người chơi,
   6 = quan, 7..11 = dân của máy (hoặc của người 2). Bàn ngang: 0 bên trái, hàng người chơi ở dưới.
   Bàn dọc (màn đứng): xoay ngược chiều kim đồng hồ, 6 ở trên, hàng người chơi bên phải. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var R = window.MandarinRules, ME = 0, AI = 1, QUAN = R.QUAN, MAX_TURNS = R.MAX_TURNS, ROWS = R.ROWS;
    var fresh = R.fresh, clone = R.clone, isQ = R.isQ, rowSum = R.rowSum, over = R.over, play = R.play, prepare = R.prepare, finish = R.finish, moves = R.moves;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var STEP = reduce ? 35 : 130;
    var LEVELS = [T('Dễ', 'Easy'), T('Khó', 'Hard')];
    var level = 0, s, turn = -1, turns, busy = true, sel = null, hint = false, timers = [], finishAnim = null;
    var links = LinkMatch('mancala', R.link), match = null, ui; // ván theo lượt qua link đang mở, phần giao diện dùng chung (link-match-panel.js)

    var HELP = [
        T('Bốc sỏi ở hàng của bạn, rải quanh bàn và ăn quân của máy. Nhiều điểm hơn là thắng.', 'Sow stones around the board and capture. More points wins.'),
        T('Mỗi người giữ một hàng. Thay nhau bốc sỏi ở hàng mình, rải quanh bàn và ăn quân. Nhiều điểm hơn là thắng.', 'Each player owns a row. Take turns sowing from your own row and capturing. More points wins.'),
    ];
    var duo = TwoPlayers({ icons: ['●', '●'], help: HELP, onMode: function (on) {
        $('stop').textContent = on ? T('Dừng ván', 'Stop game') : T('Kết thúc lượt', 'End round');
    } });
    /** Bên đang được chọn ô: chơi với máy thì chỉ bạn, chơi 2 người thì cả hai. */
    function canPlay() { return !busy && (match ? turn === mine() : turn === ME || (duo.on && turn === AI)); }
    /** Bên của người đang cầm máy: ván qua link thì người đi sau giữ hàng 7..11. */
    function mine() { return match ? match.side - 1 : ME; }
    /** Ván qua link của người đi sau: xoay bàn nửa vòng để hàng của mình vẫn nằm phía mình. */
    function shown(i) { return match && match.side === 2 ? (i + 6) % 12 : i; }
    function live() { return !!match || round.playing(); }
    function storeName(side) { return match ? (side === mine() ? T('Kho của bạn', 'Your store') : T('Kho của bạn ấy', "Friend's store")) : duo.on ? T('Kho ', 'Store: ') + duo.names[side] : side === ME ? T('Kho của bạn', 'Your store') : T('Kho của máy', "Computer's store"); }

    $('l1').textContent = T('Bạn', 'You');
    $('l2').textContent = T('Máy', 'Computer');
    $('l3').textContent = T('Lượt', 'Turn');
    $('fast').textContent = T('Tua nhanh ⏩', 'Fast forward ⏩');
    $('stop').textContent = T('Kết thúc lượt', 'End round');
    $('help').textContent = T('Luật chơi', 'Rules');

    // ─── Máy: thử mọi nước, nhìn trước bằng minimax ─────────────────────────
    function value(x) {
        var v = (x.sc[AI] - x.debt[AI]) - (x.sc[ME] - x.debt[ME]);
        return over(x) ? v + rowSum(x, AI) - rowSum(x, ME) : v + 0.2 * (rowSum(x, AI) - rowSum(x, ME));
    }
    function search(x, side, depth) {
        if (over(x)) { var y = clone(x); finish(y); return y.sc[AI] - y.sc[ME]; }
        if (depth === 0) return value(x);
        var z = clone(x);
        if (!prepare(z, side)) { finish(z); return z.sc[AI] - z.sc[ME]; }
        var best = side === AI ? -1e9 : 1e9;
        moves(z, side).forEach(function (m) {
            var y = clone(z);
            play(y, side, m[0], m[1]);
            var v = search(y, 1 - side, depth - 1);
            best = side === AI ? Math.max(best, v) : Math.min(best, v);
        });
        return best;
    }
    function choose(x) {
        var hard = level === 1;
        var list = moves(x, AI).map(function (m) {
            var y = clone(x);
            play(y, AI, m[0], m[1]);
            // Khó: nhìn trước 2 nước nữa. Dễ: chỉ nhìn nước của mình, nhiễu lớn.
            return { m: m, v: hard ? search(y, ME, 2) + Math.random() * 0.8 : value(y) + Math.random() * 7 };
        });
        list.sort(function (a, b) { return b.v - a.v; });
        if (!hard && Math.random() < 0.35) return list[Math.floor(Math.random() * list.length)].m;
        // Thỉnh thoảng chọn nước nhì nếu gần bằng, để máy không cứng nhắc.
        if (list.length > 1 && list[0].v - list[1].v < 1.5 && Math.random() < 0.25) return list[1].m;
        return list[0].m;
    }

    // ─── Bố cục và vẽ (canvas, nét theo devicePixelRatio ≤ 2) ─────────────────
    var cv = $('cv'), ctx = cv.getContext('2d'), bg = document.createElement('canvas'), L = null;
    var view = null, flights = [], pulses = {}, hand = null, raf = 0;
    var PEB = [['#fffaf0', '#d2b48c'], ['#f8fafc', '#94a3b8'], ['#e0f2fe', '#6b9cc4'], ['#ecfccb', '#86a95a'], ['#ffe4e6', '#d28b98'], ['#ede9fe', '#9d8fd6']];

    function rr(g, x, y, w, h, r) {
        if (typeof r === 'number') r = [r, r, r, r];
        g.beginPath();
        g.moveTo(x + r[0], y); g.lineTo(x + w - r[1], y); g.arcTo(x + w, y, x + w, y + r[1], r[1]);
        g.lineTo(x + w, y + h - r[2]); g.arcTo(x + w, y + h, x + w - r[2], y + h, r[2]);
        g.lineTo(x + r[3], y + h); g.arcTo(x, y + h, x, y + h - r[3], r[3]);
        g.lineTo(x, y + r[0]); g.arcTo(x, y, x + r[0], y, r[0]);
        g.closePath();
    }
    function layout() {
        var W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
        if (!W || !H) return;
        cv.width = bg.width = Math.round(W * dpr); cv.height = bg.height = Math.round(H * dpr);
        var vert = H > W * 1.2, cw, ch, qd, n = { W: W, H: H, dpr: dpr, vert: vert, rects: [], slots: [] }, i;
        if (vert) {
            ch = Math.min(H / 8.5, 120); cw = Math.min((W - 0.4 * ch) / 2, ch * 1.8); qd = 0.85 * ch;
        } else {
            ch = cw = Math.min(W / 7.2, H / 3.7, 180); qd = 0.9 * cw;
        }
        var pad = 0.14 * ch, bw = vert ? 2 * cw : 5 * cw + 2 * qd, bh = vert ? 5 * ch + 2 * qd : 2 * ch;
        var th = (vert ? 0.62 : 0.5) * ch, gap = 0.16 * ch, fw = bw + 2 * pad, fh = bh + 2 * pad;
        var fx = (W - fw) / 2, fy = (H - fh) / 2, bx = fx + pad, by = fy + pad;
        n.frame = [fx, fy, fw, fh, Math.min(fw, fh) * 0.22];
        n.trays = [[fx, fy + fh + gap, fw, th], [fx, fy - gap - th, fw, th]];
        if (mine() === AI) n.trays.reverse();
        n.unit = Math.min(cw, ch);
        for (var cell = 0; cell < 12; cell++) {
            var x, y, w, h, shape = null;
            i = shown(cell); // chỗ của ô trên màn hình
            if (!vert) {
                if (i === 0) { x = bx; y = by; w = qd; h = bh; shape = 'L'; }
                else if (i === 6) { x = bx + qd + 5 * cw; y = by; w = qd; h = bh; shape = 'R'; }
                else if (i < 6) { x = bx + qd + (i - 1) * cw; y = by + ch; w = cw; h = ch; }
                else { x = bx + qd + (11 - i) * cw; y = by; w = cw; h = ch; }
            } else {
                if (i === 6) { x = bx; y = by; w = bw; h = qd; shape = 'T'; }
                else if (i === 0) { x = bx; y = by + qd + 5 * ch; w = bw; h = qd; shape = 'B'; }
                else if (i < 6) { x = bx + cw; y = by + qd + (5 - i) * ch; w = cw; h = ch; }
                else { x = bx; y = by + qd + (i - 7) * ch; w = cw; h = ch; }
            }
            n.rects.push({ x: x, y: y, w: w, h: h, shape: shape, cx: x + w / 2, cy: y + h / 2 });
        }
        n.r = Math.max(4, n.unit * 0.1);
        n.R = n.unit * 0.25;
        n.rects.forEach(function (c, i) { n.slots.push(slotsFor(c, n)); });
        n.fs = Math.max(13, Math.min(16, n.trays[0][3] * 0.28));
        ctx.font = '700 ' + n.fs + 'px system-ui, sans-serif';
        n.lw = Math.max(ctx.measureText(storeName(ME)).width, ctx.measureText(storeName(AI)).width) + n.fs;
        L = n;
        paintBoard();
        placeArrows();
        draw();
    }
    /** Chỗ cố định cho từng viên trong ô (viên thứ k luôn nằm ở chỗ k, không nhảy). */
    function slotsFor(c, n) {
        var out = [], qx = c.cx, qy = c.cy, rx = c.w * 0.36, ry = c.h * 0.34;
        if (c.shape === 'L') qx = c.x + c.w * 0.58; else if (c.shape === 'R') qx = c.x + c.w * 0.42;
        else if (c.shape === 'T') qy = c.y + c.h * 0.58; else if (c.shape === 'B') qy = c.y + c.h * 0.42;
        if (c.shape) { c.qx = qx; c.qy = qy; }
        for (var k = 0; out.length < 40 && k < 400; k++) {
            var t = Math.sqrt(((k % 26) + 2.5) / 28.5) * (k >= 26 ? 0.8 : 1), a = k * 2.39996 + (k >= 26 ? 1.2 : 0);
            var x = c.cx + Math.cos(a) * t * rx * (c.shape === 'L' || c.shape === 'R' ? 0.9 : 1), y = c.cy + Math.sin(a) * t * ry;
            if (c.shape && Math.hypot(x - qx, y - qy) < n.R + n.r * 0.6) continue;
            out.push([x, y]);
        }
        return out;
    }
    function shapeRadii(c) {
        var k = Math.min(c.w, c.h) * 0.5;
        return c.shape === 'L' ? [k * 1.4, 6, 6, k * 1.4] : c.shape === 'R' ? [6, k * 1.4, k * 1.4, 6] : c.shape === 'T' ? [k * 1.4, k * 1.4, 6, 6] : c.shape === 'B' ? [6, 6, k * 1.4, k * 1.4] : 10;
    }
    function wood(g, x, y, w, h, a, b, seed) {
        var gr = g.createLinearGradient(x, y, x + w * 0.3, y + h);
        gr.addColorStop(0, a); gr.addColorStop(1, b);
        g.fillStyle = gr; g.fill();
        g.save(); g.clip();
        g.strokeStyle = 'rgba(146, 84, 34, .16)'; g.lineWidth = 1.2;
        var horiz = w >= h;
        for (var k = 0; k < 22; k++) {
            var off = (k + 0.5) / 22, ph = (seed + k) * 1.7;
            g.beginPath();
            for (var t = 0; t <= 1.001; t += 0.05) {
                var wob = Math.sin(t * 7 + ph) * 3 + Math.sin(t * 17 + ph * 2) * 1.2;
                var px = horiz ? x + t * w : x + off * w + wob, py = horiz ? y + off * h + wob : y + t * h;
                if (t === 0) g.moveTo(px, py); else g.lineTo(px, py);
            }
            g.stroke();
        }
        g.restore();
    }
    function paintBoard() {
        var g = bg.getContext('2d'), f = L.frame;
        g.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
        g.clearRect(0, 0, L.W, L.H);
        // Khay (kho) của hai bên.
        L.trays.forEach(function (t, side) {
            g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
            rr(g, t[0], t[1], t[2], t[3], t[3] / 2); g.fillStyle = '#d89b5b'; g.fill(); g.restore();
            rr(g, t[0], t[1], t[2], t[3], t[3] / 2); wood(g, t[0], t[1], t[2], t[3], '#e7b47a', '#cf8f4f', side * 9);
            rr(g, t[0] + 5, t[1] + 5, t[2] - 10, t[3] - 10, (t[3] - 10) / 2);
            var ig = g.createLinearGradient(0, t[1], 0, t[1] + t[3]);
            ig.addColorStop(0, '#c98a4c'); ig.addColorStop(0.35, '#f0c995'); ig.addColorStop(1, '#f6d7aa');
            g.fillStyle = ig; g.fill();
        });
        // Khung bàn gỗ.
        g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 10;
        rr(g, f[0], f[1], f[2], f[3], f[4]); g.fillStyle = '#d08f4e'; g.fill(); g.restore();
        rr(g, f[0], f[1], f[2], f[3], f[4]); wood(g, f[0], f[1], f[2], f[3], '#f0bf82', '#cc8a48', 3);
        rr(g, f[0] + 1.5, f[1] + 1.5, f[2] - 3, f[3] - 3, f[4]); g.strokeStyle = 'rgba(255,240,210,.55)'; g.lineWidth = 2; g.stroke();
        // Hố khắc.
        L.rects.forEach(function (c, i) {
            var m = Math.max(3, L.unit * 0.06), x = c.x + m, y = c.y + m, w = c.w - 2 * m, h = c.h - 2 * m;
            var rad = shapeRadii({ w: w, h: h, shape: c.shape });
            rr(g, x, y, w, h, rad);
            var gr = g.createRadialGradient(c.cx, c.cy, Math.min(w, h) * 0.1, c.cx, c.cy, Math.max(w, h) * 0.7);
            var own = ROWS[mine()].indexOf(i) >= 0, hue = ['#fde9c8', '#e8b77c'];
            if (!own) hue = ['#f6e0bd', '#dcab73'];
            if (duo.on && !isQ(i)) hue = own ? ['#ffe1dc', '#e9988f'] : ['#dbe9ff', '#8fb0e6']; // màu của hai thẻ người chơi
            gr.addColorStop(0, hue[0]); gr.addColorStop(1, hue[1]);
            g.fillStyle = gr; g.fill();
            g.save(); rr(g, x, y, w, h, rad); g.clip();
            g.shadowColor = 'rgba(110,60,20,.55)'; g.shadowBlur = 8; g.shadowOffsetX = 2; g.shadowOffsetY = 3;
            rr(g, x - 20, y - 20, w + 40, h + 40, 0); rr(g, x, y, w, h, rad);
            g.strokeStyle = 'rgba(110,60,20,.6)'; g.lineWidth = 3; g.stroke();
            g.restore();
        });
    }
    function pebble(x, y, r, k) {
        ctx.beginPath(); ctx.ellipse(x + r * 0.22, y + r * 0.38, r * 1.02, r * 0.85, 0, 0, 7);
        ctx.fillStyle = 'rgba(90,45,10,.28)'; ctx.fill();
        var c = PEB[k % PEB.length], gr = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.1);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, c[0]); gr.addColorStop(1, c[1]);
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.92, (k % 5) * 0.6, 0, 7); ctx.fillStyle = gr; ctx.fill();
    }
    function bigStone(x, y, R) {
        ctx.beginPath(); ctx.ellipse(x + R * 0.15, y + R * 0.3, R * 1.02, R * 0.88, 0, 0, 7);
        ctx.fillStyle = 'rgba(90,30,10,.35)'; ctx.fill();
        var gr = ctx.createRadialGradient(x - R * 0.4, y - R * 0.45, R * 0.1, x, y, R * 1.1);
        gr.addColorStop(0, '#fecaca'); gr.addColorStop(0.35, '#f43f5e'); gr.addColorStop(1, '#9f1239');
        ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = gr; ctx.fill();
        ctx.lineWidth = Math.max(2, R * 0.12); ctx.strokeStyle = '#fcd34d'; ctx.stroke();
    }
    /** Ngồi đối diện: chữ ở phía người 2 xoay 180° quanh tâm (x, y). */
    function turned(x, y, paint) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI); ctx.translate(-x, -y);
        paint();
        ctx.restore();
    }
    function badge(x, y, text, strong) {
        var fs = Math.max(13, Math.min(22, L.unit * 0.24));
        ctx.font = '800 ' + fs + 'px system-ui, sans-serif';
        var w = Math.max(fs * 1.4, ctx.measureText(text).width + fs * 0.8);
        rr(ctx, x - w / 2, y - fs * 0.7, w, fs * 1.4, fs * 0.7);
        ctx.fillStyle = strong ? 'rgba(180,83,9,.92)' : 'rgba(67,40,18,.72)'; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y + 1);
        // Hai phía cùng đọc một bàn: gạch chân để 6 không lẫn với 9.
        if (duo.face() && /^[69]+$/.test(text)) { var u = ctx.measureText(text).width; ctx.fillRect(x - u / 2, y + fs * 0.42, u, 2); }
    }
    function traySlot(side, k) {
        var t = L.trays[side], r = L.r * 0.9, step = r * 2.1, cols = Math.max(4, Math.floor((t[2] - t[3] * 1.6 - L.lw - 2 * r) / step)), rows = Math.max(1, Math.min(5, Math.floor((t[3] - 10) / (r * 1.7))));
        var kk = k % (cols * rows), layer = Math.floor(k / (cols * rows));
        return [t[0] + t[3] * 0.5 + L.lw + r + (kk % cols) * step + (Math.floor(kk / cols) % 2) * r + layer * 3, t[1] + t[3] / 2 + [0, -1, 1, -2, 2][Math.floor(kk / cols) % 5] * r * 1.6 - layer * 2];
    }
    function trayInfo(x, side) {
        var net = x.sc[side];
        var qn = Math.min(x.qk[side], Math.max(0, Math.floor(net / QUAN)));
        return { q: qn, p: Math.max(0, Math.min(80, net - qn * QUAN)) };
    }
    function draw() {
        raf = 0;
        if (!L) return;
        var now = performance.now(), x = view || s, live = false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(bg, 0, 0);
        ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
        L.rects.forEach(function (c, i) {
            var can = canPlay() && ROWS[turn].indexOf(i) >= 0 && x.d[i] > 0;
            var glow = i === sel ? 1 : can && hint ? 0.35 + 0.35 * Math.sin(now / 260) : 0;
            var p = pulses[i] ? 1 - (now - pulses[i].t) / 450 : 0;
            if (p > 0) { glow = Math.max(glow, p); live = true; } else delete pulses[i];
            if (hint && can) live = true;
            if (glow > 0) {
                var m = Math.max(3, L.unit * 0.06);
                rr(ctx, c.x + m, c.y + m, c.w - 2 * m, c.h - 2 * m, shapeRadii({ w: c.w - 2 * m, h: c.h - 2 * m, shape: c.shape }));
                ctx.fillStyle = 'rgba(253,224,71,' + (0.28 * glow) + ')'; ctx.fill();
                ctx.lineWidth = 3; ctx.strokeStyle = (pulses[i] && pulses[i].c) || 'rgba(245,158,11,' + glow + ')'; ctx.stroke();
            }
            if (c.shape && x.q[i]) bigStone(c.qx, c.qy, L.R);
            var sl = L.slots[i];
            for (var k = 0; k < x.d[i]; k++) { var pt = sl[k % sl.length]; pebble(pt[0] + (k >= sl.length ? 2 : 0), pt[1] - (k >= sl.length ? 2 : 0), L.r, k + i); }
            var bxp = c.shape === 'L' ? c.x + c.w * 0.62 : c.shape === 'R' ? c.x + c.w * 0.38 : c.cx;
            var byp = c.shape === 'T' ? c.y + c.h * 0.2 : c.shape === 'B' ? c.y + c.h * 0.8 : c.shape ? c.y + c.h - L.unit * 0.3 : c.y + c.h - L.unit * 0.2;
            if (c.shape) { badge(bxp, byp, x.q[i] ? QUAN + x.d[i] + '' : x.d[i] + '', x.q[i]); }
            else if (i > 6 && duo.face()) { var tx = c.x + L.unit * 0.22, ty = c.y + L.unit * 0.2; turned(tx, ty, function () { badge(tx, ty, x.d[i] + '', false); }); }
            else badge(c.x + c.w - L.unit * 0.22, byp, x.d[i] + '', false);
        });
        [ME, AI].forEach(function (side) {
            var t = L.trays[side], info = trayInfo(x, side), k;
            for (k = 0; k < info.p; k++) { var p = traySlot(side, k); pebble(p[0], p[1], L.r * 0.9, k); }
            for (k = 0; k < info.q; k++) bigStone(t[0] + t[2] - t[3] * (0.5 + k * 0.7), t[1] + t[3] / 2, t[3] * 0.3);
            ctx.font = '700 ' + L.fs + 'px system-ui, sans-serif';
            ctx.fillStyle = 'rgba(92,51,18,.85)'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            var lx = t[0] + t[3] * 0.45, ly = t[1] + t[3] / 2;
            if (side === AI && duo.face()) turned(lx + (L.lw - L.fs) / 2, ly, function () { ctx.fillText(storeName(side), lx, ly); });
            else ctx.fillText(storeName(side), lx, ly);
        });
        if (hand && hand.n > 0) {
            var hc = L.rects[hand.i], hy = hc.cy - L.unit * 0.15;
            ctx.save(); ctx.globalAlpha = 0.95;
            for (var j = 0; j < Math.min(hand.n, 6); j++) pebble(hc.cx - L.r * 1.8 + (j % 3) * L.r * 1.8, hy - L.unit * 0.25 - Math.floor(j / 3) * L.r * 1.4, L.r * 1.05, j);
            ctx.restore();
            badge(hc.cx, hy - L.unit * 0.62, '✋ ' + hand.n, true);
        }
        flights = flights.filter(function (f) {
            var p = Math.min(1, (now - f.t0) / f.dur), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            var fxp = f.a[0] + (f.b[0] - f.a[0]) * e, fyp = f.a[1] + (f.b[1] - f.a[1]) * e - f.h * 4 * e * (1 - e);
            if (f.big) bigStone(fxp, fyp, L.R * (1 + 0.25 * Math.sin(Math.PI * e))); else pebble(fxp, fyp, L.r * (1 + 0.35 * Math.sin(Math.PI * e)), f.k);
            return p < 1;
        });
        if (flights.length || live) request();
    }
    function request() { if (!raf) raf = requestAnimationFrame(draw); }
    function fly(a, b, dur, k, big, delay) {
        var h = Math.max(L.unit * 0.5, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35);
        flights.push({ a: a, b: b, t0: performance.now() + (delay || 0), dur: dur, k: k, big: big, h: h });
        request();
    }
    function screenPoint(i) {
        var box = cv.getBoundingClientRect(), c = L.rects[i];
        return [box.left + c.cx, box.top + c.cy];
    }
    function placeArrows() {
        var a = $('arrows');
        if (sel === null || !L) { a.hidden = true; return; }
        var c = L.rects[sel], B = 58, G = 8;
        a.classList.toggle('v', L.vert);
        $('goA').textContent = L.vert ? '▲' : '◀';
        $('goB').textContent = L.vert ? '▼' : '▶';
        $('goA').setAttribute('aria-label', T('Rải hướng này', 'Sow this way') + ' ' + $('goA').textContent);
        $('goB').setAttribute('aria-label', T('Rải hướng này', 'Sow this way') + ' ' + $('goB').textContent);
        var off = cv.offsetLeft, top = cv.offsetTop;
        // Hàng của người 2 nằm phía bên kia: mũi tên hiện vào giữa bàn, không che ô vừa chọn.
        if (shown(sel) > 6) {
            a.style.left = (off + (L.vert ? c.x + c.w + G : c.cx - B - G / 2)) + 'px';
            a.style.top = (top + (L.vert ? c.cy - B - G / 2 : c.y + c.h + G)) + 'px';
        } else if (L.vert) { a.style.left = (off + c.x - B - G) + 'px'; a.style.top = (top + c.cy - B - G / 2) + 'px'; }
        else { a.style.left = (off + c.cx - B - G / 2) + 'px'; a.style.top = (top + c.y - B - G) + 'px'; }
        a.hidden = false;
    }
    /** Nút A là ◀ hoặc ▲. Hai hàng chạy ngược chiều nhau quanh bàn, nên hàng người 2 đảo dấu. */
    function dirOf(btn) { return (L.vert ? (btn === 'A' ? 1 : -1) : (btn === 'A' ? -1 : 1)) * (shown(sel) > 6 ? -1 : 1); }

    function say(text) { $('msg').textContent = text; if (duo.on) duo.say(text); }
    function hud() {
        var x = view || s;
        if (duo.on) {
            [ME, AI].forEach(function (k) { duo.note(k, num(Math.max(0, x.sc[k] - x.debt[k])), x.debt[k] ? T('nợ ', 'owes ') + x.debt[k] : ''); });
            return;
        }
        var a = mine(), z = 1 - a;
        $('me').textContent = num(Math.max(0, x.sc[a] - x.debt[a]));
        $('ai').textContent = num(Math.max(0, x.sc[z] - x.debt[z]));
        $('debt').textContent = x.debt[a] ? T('nợ ', 'owes ') + x.debt[a] : '';
        $('l2').textContent = match ? T('Bạn ấy', 'Friend') : T('Máy', 'Computer');
        $('turn').textContent = turn === a ? T('Bạn', 'You') : turn === z ? (match ? T('Bạn ấy', 'Friend') : T('Máy', 'CPU')) : '-';
        $('hMe').classList.toggle('on', turn === a);
        $('hAi').classList.toggle('on', turn === z);
    }
    function show(x) { view = x; hud(); request(); }

    // ─── Hoạt ảnh một nước ───────────────────────────────────────────────────
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function animate(side, frames, done) {
        busy = true;
        $('fast').hidden = false;
        var k = 1, caps = 0, why = null;
        finishAnim = function () {
            timers.forEach(clearTimeout); timers = []; flights = []; hand = null;
            $('fast').hidden = true; finishAnim = null;
            show(null); busy = false;
            if (!caps && why) say(why);
            done();
        };
        show(frames[0].x);
        (function step() {
            if (!live()) return;
            if (k >= frames.length) return finishAnim();
            var f = frames[k], prev = frames[k - 1].x, i = f.i, wait = STEP;
            k++;
            if (f.kind === 'pick') {
                hand = { i: i, n: prev.d[i] }; pulses[i] = { t: performance.now() };
                show(f.x); FX.sound('tap'); wait = STEP * 2;
            } else if (f.kind === 'drop') {
                var from = hand ? hand.i : i, sl = L.slots[i];
                fly([L.rects[from].cx, L.rects[from].cy - L.unit * 0.3], sl[(f.x.d[i] - 1) % sl.length], STEP * 0.95, f.x.d[i] + i);
                if (hand) hand.n--;
                later(function () { if (hand) hand.i = i; show(f.x); FX.sound('drop'); }, STEP);
                wait = STEP * 1.05;
            } else if (f.kind === 'cap') {
                caps++;
                var gain = (f.x.sc[f.side] - prev.sc[f.side]), info = trayInfo(prev, f.side), cell = L.rects[i], mix = clone(prev);
                mix.d[i] = 0; mix.q[i] = f.x.q[i];
                hand = null; show(mix);
                pulses[i] = { t: performance.now(), c: '#34d399' };
                for (var j = 0; j < Math.min(prev.d[i], 24); j++) fly(L.slots[i][j % L.slots[i].length], traySlot(f.side, info.p + j), STEP * 4, j, false, j * 25);
                if (cell.shape && prev.q[i]) fly([cell.qx, cell.qy], [L.trays[f.side][0] + L.trays[f.side][2] - L.trays[f.side][3] * 0.5, L.trays[f.side][1] + L.trays[f.side][3] / 2], STEP * 4.5, 0, true);
                var sp = screenPoint(i);
                FX.float(sp[0], sp[1] - 10, '+' + gain, f.side === mine() || duo.on ? '#34d399' : '#fb7185', 28);
                FX.burst(sp[0], sp[1], f.side === mine() || duo.on ? '#fde047' : '#fda4af', 14);
                FX.sound(f.side === mine() || duo.on ? 'good' : 'bad');
                later(function () { show(f.x); }, STEP * 4.6);
                wait = STEP * 5.2;
            } else if (f.kind === 'stop') {
                hand = null; show(f.x);
                why = f.why === 'quan' ? T('Gặp ô quan: hết lượt.', 'A lord square is next: turn over.')
                    : f.why === 'non' ? T('Quan non (dưới 5 dân): chưa ăn được.', 'Lord square has under 5 stones: cannot capture yet.')
                    : f.why === 'empty' ? T('Hai ô trống liền: hết lượt.', 'Two empty squares: turn over.') : null;
                if (f.why === 'non' || (f.why !== 'empty' && !caps)) pulses[i] = { t: performance.now(), c: '#fb7185' };
                wait = STEP * 2;
            }
            later(step, wait);
        })();
    }
    function move(side, cell, dir) {
        sel = null; hint = false; placeArrows(); say('');
        var frames = [{ x: clone(s), i: cell, kind: 'start' }];
        play(s, side, cell, dir, function (x, i, kind, extra) {
            frames.push({ x: clone(x), i: i, kind: kind, side: extra, why: extra });
        });
        if (match) ui.push(match, R.code(cell, dir)); // nhớ ngay: rời trang giữa lúc rải sỏi vẫn không mất nước
        animate(side, frames, function () { if (match) return settle(); turns++; next(1 - side); });
    }

    // ─── Ván ─────────────────────────────────────────────────────────────────
    function end(early) {
        if (!early) finish(s);
        turn = -1; show(null);
        // Điểm gửi đi không bao giờ âm: một người mới vay dân nhiều lần có thể bị âm,
        // mà số âm làm hỏng bảng kỷ lục và thử thách giữa bạn bè.
        var me = Math.max(0, early ? s.sc[ME] - s.debt[ME] : s.sc[ME]), ai = Math.max(0, s.sc[AI] - (early ? s.debt[AI] : 0));
        if (duo.on) { // ván 2 người: không gửi điểm
            var res = early ? duo.stopped() : duo.done(me > ai ? ME : me < ai ? AI : -1, '', T('Ván này ', 'This game ') + me + ' – ' + ai + '.');
            if (!early) { if (me !== ai) { FX.confetti(); FX.sound('win'); } else FX.sound('good'); }
            later(function () { round.end(undefined, res); addLevels(); }, early ? 0 : 1100);
            return;
        }
        var head = early ? T('Hết lượt', 'Round over') : me > ai ? T('Bạn thắng!', 'You win!') : me < ai ? T('Máy thắng', 'The computer wins') : T('Hoà', 'Draw');
        if (!early) { if (me > ai) { FX.confetti(); FX.sound('win'); } else if (me < ai) FX.sound('lose'); }
        later(function () {
            round.end(me, { won: !early && me > ai, chipKey: 'l' + level, heading: head, text: T('Mức ', 'Level ') + LEVELS[level] + ' · ' + T('Bạn ', 'You ') + me + ' – ' + T('Máy ', 'Computer ') + ai });
            addLevels();
        }, early ? 0 : 700);
    }
    function next(side) {
        if (!round.playing()) return;
        turn = side;
        if (duo.on) duo.turn(side);
        if (over(s) || turns >= MAX_TURNS) return end();
        var had = rowSum(s, side) > 0;
        if (!prepare(s, side)) return end();
        if (!had) {
            say(duo.on ? T('Hàng hết dân: rải lại 5 viên.', 'Row empty: 5 stones go back.') : side === ME ? T('Hàng bạn hết dân: lấy 5 điểm trong kho rải lại.', 'Your row is empty: 5 points from your store are put back.') : T('Hàng máy hết dân: máy rải lại 5 dân.', "Computer's row is empty: 5 stones put back."));
            ROWS[side].forEach(function (i) { pulses[i] = { t: performance.now() }; });
        }
        show(null);
        if (side === AI && !duo.on) {
            busy = true;
            later(function () {
                if (!round.playing()) return;
                var m = choose(s);
                pulses[m[0]] = { t: performance.now() };
                request();
                later(function () { move(AI, m[0], m[1]); }, reduce ? 60 : 260);
            }, reduce ? 120 : 420);
        } else {
            busy = false;
            if (turns < 2) { hint = true; say(T('Chạm một ô sáng của bạn để bốc sỏi.', 'Tap one of your glowing squares.')); }
            else if (had && !$('msg').textContent) say('');
            request();
        }
    }
    function cellAt(e) {
        var box = cv.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
        for (var i = 0; i < 12; i++) { var c = L.rects[i]; if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return i; }
        return -1;
    }
    function choosePit(i) {
        if (!canPlay() || !live()) return;
        if (ROWS[turn].indexOf(i) < 0 || !s.d[i]) {
            if (i >= 0) { FX.shake(cv); FX.sound('bad'); say(isQ(i) ? T('Ô quan không bốc được.', 'A lord square cannot be picked.') : match && ROWS[turn].indexOf(i) < 0 ? T('Đó là hàng của bạn ấy. Chọn ô của bạn.', "That is your friend's row. Pick your own.") : duo.on && ROWS[turn].indexOf(i) < 0 ? T('Đó là hàng của bạn kia.', 'That is the other row.') : i >= 7 && !duo.on && !match ? T('Đó là hàng của máy. Chọn ô của bạn.', "That is the computer's row. Pick your own.") : T('Ô này trống. Chọn ô có sỏi.', 'This square is empty.')); }
            sel = null; placeArrows(); request(); return;
        }
        sel = sel === i ? null : i; hint = false;
        pulses[i] = { t: performance.now() }; FX.sound('tap');
        placeArrows(); request();
        if (sel !== null && duo.face()) say(T('Chọn hướng rải ', 'Pick a direction ') + (L.vert ? '▲ ▼' : '◀ ▶'));
        else if (sel !== null) say(L.vert ? T('Chọn hướng rải: ▲ hoặc ▼ (phím mũi tên).', 'Pick a direction: ▲ or ▼ (arrow keys).') : T('Chọn hướng rải: ◀ hoặc ▶ (phím ←/→).', 'Pick a direction: ◀ or ▶ (keys ←/→).'));
    }
    cv.addEventListener('pointerdown', function (e) { if (L) choosePit(cellAt(e)); });
    function go(dir) {
        if (sel === null || !canPlay()) return;
        move(turn, sel, dir);
    }
    $('goA').onclick = function () { go(dirOf('A')); };
    $('goB').onclick = function () { go(dirOf('B')); };
    $('fast').onclick = function () { if (finishAnim) finishAnim(); };
    duo.stop($('stop'), function () {
        if (match) return leave();
        if (!round.playing() || turn < 0) return;
        timers.forEach(clearTimeout); timers = []; flights = []; hand = null; finishAnim = null;
        $('fast').hidden = true; sel = null; placeArrows();
        end(true);
    });
    $('help').onclick = function () { $('rules').hidden = false; $('rules').querySelector('button').focus({ preventScroll: true }); };
    $('rules').innerHTML = '<h2>' + T('Luật chơi', 'Rules') + '</h2><ul>' + [
        T('Chọn một ô dân của bạn và hướng rải: bốc hết, rải mỗi ô một viên (đi qua cả ô quan).', 'Pick one of your squares and a direction: take all stones, drop one per square (lord squares too).'),
        T('Ô kế tiếp có sỏi: bốc lên rải tiếp.', 'Next square has stones: pick them up and keep sowing.'),
        T('Ô kế trống, ô sau có sỏi: ăn hết ô đó; lại trống – có sỏi thì ăn tiếp.', 'Next is empty and the one after has stones: capture it; repeat for chains.'),
        T('Gặp ô quan hoặc hai ô trống liền: hết lượt.', 'A lord square or two empty squares: turn over.'),
        T('Quan non: ô quan còn quan mà dưới 5 dân thì chưa ăn được.', 'A lord square with its lord and under 5 stones cannot be captured.'),
        T('Hàng hết dân: lấy 5 điểm trong kho rải lại (thiếu thì vay bên kia, trả cuối ván).', 'Empty row: put back 5 points from your store (borrow if short, repay at the end).'),
        T('Hết cả hai quan: mỗi bên thu sỏi trên hàng mình. Quan 10 điểm, dân 1 điểm.', 'Both lords gone: each side takes the stones on its row. Lord 10, stone 1.'),
    ].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><button class="go">' + T('Đã hiểu', 'Got it') + '</button>';
    $('rules').querySelector('button').onclick = function () { $('rules').hidden = true; };
    addEventListener('keydown', function (e) {
        if (!live() || !$('rules').hidden || (e.target && e.target.tagName === 'INPUT')) return;
        if (finishAnim && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); finishAnim(); return; }
        var d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: L && L.vert ? 1 : 0, ArrowDown: L && L.vert ? -1 : 0 }[e.key];
        if (sel !== null && d) { e.preventDefault(); go(shown(sel) > 6 ? -d : d); return; }
        if (e.key === 'Escape') { sel = null; placeArrows(); request(); }
        if (/^[1-5]$/.test(e.key) && turn >= 0) choosePit(ROWS[turn][+e.key - 1]);
    });
    addEventListener('resize', layout);
    function addLevels() {
        var box = document.createElement('div');
        box.className = 'levels';
        LEVELS.forEach(function (name, k) {
            var b = document.createElement('button');
            b.textContent = name;
            b.setAttribute('aria-pressed', String(k === level));
            b.onclick = function () { level = k; box.querySelectorAll('button').forEach(function (x, j) { x.setAttribute('aria-pressed', String(j === k)); }); };
            box.appendChild(b);
        });
        duo.setup(box);
        ui.fill();
    }

    // ─── Theo lượt qua link (docs/nghiep-vu/155) ─────────────────────────────
    function quiet() { timers.forEach(clearTimeout); timers = []; flights = []; hand = null; finishAnim = null; $('fast').hidden = true; sel = null; view = null; pulses = {}; }
    /** Bàn đứng yên theo đúng dãy nước của ván: tới lượt ai, hay ván đã xong. */
    function settle() {
        if (!match) return;
        var r = R.replay(match.moves), st = ui.hud(match), a = mine();
        s = r.s; turns = match.moves.length; busy = false; sel = null; placeArrows();
        turn = r.over ? -1 : r.side;
        hint = st.mine;
        show(null);
        var line = ui.note(match);
        if (!line && r.over) {
            var me = r.score[a], you = r.score[1 - a];
            line = (me > you ? T('Bạn thắng! ', 'You win! ') : me < you ? T('Bạn ấy thắng ván này. ', 'Your friend wins this one. ') : T('Hoà. ', 'Draw. ')) + me + ' – ' + you;
        } else if (!line) {
            line = st.mine ? T('Tới lượt bạn: chạm một ô sáng của bạn.', 'Your turn: tap one of your glowing squares.')
                : match.sent === false ? T('Bấm Gửi nước đi để bạn ấy đi tiếp.', 'Press Send move so your friend can play.') : T('Gửi link để bạn ấy đi tiếp.', 'Send the link so your friend can move.');
        }
        say(line);
        return r;
    }
    /** Mở một ván: nước mới nhất là của bạn ấy thì cho xem lại nước đó rồi mới tới lượt mình. */
    function enter(m, calm) {
        quiet();
        match = m; duo.on = false;
        document.body.classList.remove('duo', 'duo-face');
        document.querySelector('.cover').hidden = true;
        $('l1').textContent = T('Bạn', 'You');
        $('stop').textContent = T('Rời ván', 'Leave');
        var n = m.moves.length, theirs = n > 0 && (n % 2 === 1 ? 1 : 2) !== m.side; // nước cuối do bên kia đi
        var before = theirs && !m.note && !calm ? R.replay(m.moves.slice(0, n - 1)) : null;
        if (!before) { s = R.replay(m.moves).s; layout(); settle(); return; }
        var last = R.decode(m.moves[n - 1]), side = before.side;
        s = before.s; turn = side; busy = true; ui.hud(m);
        layout(); hud();
        say(T('Bạn ấy vừa đi:', 'Your friend just played:'));
        var frames = [{ x: clone(s), i: last[0], kind: 'start' }];
        play(s, side, last[0], last[1], function (x, i, kind, extra) { frames.push({ x: clone(x), i: i, kind: kind, side: extra, why: extra }); });
        animate(side, frames, function () { var r = settle(); if (r && r.over && r.score[mine()] > r.score[1 - mine()]) { FX.confetti(); FX.sound('win'); } });
    }
    /** Xem lại ván: bàn sau n nước đầu, không nhận nước đi. Bước tới một nước thì cho xem sỏi rải (bấm Tua nhanh để bỏ qua). */
    function review(m, n, forward) {
        quiet();
        var at = R.replay(m.moves.slice(0, forward ? n - 1 : n));
        s = at.s; turn = -1; busy = true; hint = false; sel = null; placeArrows();
        show(null);
        if (!forward) return;
        var mv = R.decode(m.moves[n - 1]), side = at.side, frames = [{ x: clone(s), i: mv[0], kind: 'start' }];
        play(s, side, mv[0], mv[1], function (x, i, kind, extra) { frames.push({ x: clone(x), i: i, kind: kind, side: extra, why: extra }); });
        animate(side, frames, function () { s = R.replay(m.moves.slice(0, n)).s; turn = -1; busy = true; show(null); });
    }
    function leave() {
        quiet();
        match = null; ui.off(); turn = -1; busy = true;
        s = fresh(); turns = 0;
        $('stop').textContent = T('Kết thúc lượt', 'End round');
        layout(); hud(); say('');
        document.querySelector('.cover').hidden = false;
        ui.fill();
    }
    ui = LinkMatch.ui({
        links: links, foot: $('foot'), before: $('stop'), enter: enter, view: review, tell: say,
        busy: function () { return round.playing(); },
        words: {
            bad: T('Link ván ô ăn quan này không đọc được. Nhờ bạn gửi lại link mới nhất.', 'This game link cannot be read. Ask your friend to send the latest one.'),
            title: T('Ô ăn quan Game9K', 'Game9K O An Quan'),
            turn: T('Tới lượt bạn trong ván ô ăn quan!', 'Your turn in our O An Quan game!'),
            over: T('Xong ván ô ăn quan rồi, mở ra xem nhé!', 'Our O An Quan game is over, take a look!'),
        },
    });

    s = fresh(); turns = 0;
    var round = Round({
        title: T('Ô ăn quan', 'O An Quan'),
        help: HELP[0],
        chip: {}, // bàn kín khung và game đã có dòng chỉ dẫn từng lượt: không thêm bong bóng
        start: function () {
            match = null; ui.off(); $('stop').textContent = T('Kết thúc lượt', 'End round');
            duo.begin();
            s = fresh(); turns = 0; sel = null; flights = []; hand = null; view = null; pulses = {};
            say(''); layout();
            next(duo.on ? duo.starter : ME);
        },
    });
    addLevels();
    FX.soundButton($('foot'));
    layout();
    ui.start();
})();
