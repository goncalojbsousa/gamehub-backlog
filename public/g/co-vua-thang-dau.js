/*
 * Cờ vua Thang Đấu. Viết mới cho Game9K (docs/nghiep-vu/40-co-vua-thang-dau.md).
 * Thang 8 đối thủ máy: thắng người này mở khoá người kế. Luật và máy ở co-vua-core.js,
 * tính cách ở co-vua-thang-dau-doi-thu.js, máy nghĩ trong co-vua-thang-dau-worker.js.
 * Cảnh 3D ở co-vua-thang-dau-3d.js; máy không có WebGL thì chơi bản 2D vẽ bằng canvas.
 * Thành tích chỉ lưu trên máy người chơi (localStorage), không gửi đi đâu.
 */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var C = window.Chess, OPP = window.LADDER.OPPONENTS, vi = T('vi', 'en') === 'vi';
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    var UNDO_MAX = 3;
    function L(pair) { return vi ? pair[0] : pair[1]; }
    function nameOf(o) { return vi ? o.name : o.en; }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    G9K.loading(10);

    // ─── Thành tích trên máy ─────────────────────────────────────────────────
    var KEY = 'g9k-co-vua-thang-dau';
    var data = (function () {
        try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) return d; } catch (e) { /* trình duyệt chặn lưu trữ */ }
        return { v: 1, unlocked: 0, rec: {}, streak: 0, bestStreak: 0, top: -1, view: '' };
    })();
    function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* chơi tiếp, chỉ không nhớ */ } }
    function rec(id) { return data.rec[id] || (data.rec[id] = { g: 0, w: 0, d: 0, l: 0, streak: 0, best: 0, fewest: 0, score: 0 }); }

    // ─── Chân dung vẽ bằng SVG ───────────────────────────────────────────────
    function shade(hex, k) {
        var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
        function f(c) { return Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); }
        return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
    }
    var faceId = 0;
    function face(o, size) {
        var f = o.face, id = 'f' + (++faceId), hair = f.hair, skin = f.skin, out = [];
        var shirt = f.hoodie || shade(f.bg, -0.45);
        out.push('<svg class="face" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" role="img" aria-label="' + esc(nameOf(o)) + '">');
        out.push('<defs><clipPath id="' + id + '"><circle cx="50" cy="50" r="50"/></clipPath><radialGradient id="' + id + 'g" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="' + shade(f.bg, 0.25) + '"/><stop offset="1" stop-color="' + shade(f.bg, -0.2) + '"/></radialGradient></defs>');
        out.push('<g clip-path="url(#' + id + ')"><rect width="100" height="100" fill="url(#' + id + 'g)"/>');
        // Tóc phía sau đầu.
        if (f.cut === 'ponytail') out.push('<path d="M66 30 C86 36 84 70 74 86 C70 72 70 52 62 40Z" fill="' + hair + '"/>');
        if (f.cut === 'pigtails') out.push('<circle cx="24" cy="44" r="10" fill="' + hair + '"/><circle cx="76" cy="44" r="10" fill="' + hair + '"/>');
        if (f.cut === 'bun' || f.cut === 'grey-bun') out.push('<circle cx="50" cy="17" r="11" fill="' + hair + '"/>');
        // Vai, cổ, đầu, tai.
        out.push('<path d="M14 100 C16 80 30 72 50 72 C70 72 84 80 86 100Z" fill="' + shirt + '"/>');
        if (f.scarf) out.push('<path d="M32 76 C40 84 60 84 68 76 L70 84 C60 92 40 92 30 84Z" fill="' + f.scarf + '"/>');
        out.push('<rect x="43" y="60" width="14" height="14" rx="5" fill="' + shade(skin, -0.12) + '"/>');
        out.push('<ellipse cx="30" cy="48" rx="4.5" ry="6" fill="' + shade(skin, -0.06) + '"/><ellipse cx="70" cy="48" rx="4.5" ry="6" fill="' + shade(skin, -0.06) + '"/>');
        if (f.earring) out.push('<circle cx="30" cy="56" r="2.2" fill="' + f.earring + '"/><circle cx="70" cy="56" r="2.2" fill="' + f.earring + '"/>');
        out.push('<ellipse cx="50" cy="46" rx="19" ry="22" fill="' + skin + '"/>');
        // Tóc phía trước.
        var front = {
            pigtails: 'M31 42 C30 24 42 20 50 20 C60 20 70 26 69 42 C64 34 58 30 50 31 C44 34 38 36 31 42Z',
            cap: 'M30 40 C30 24 40 20 50 20 C60 20 70 24 70 40 Z',
            bun: 'M31 44 C30 26 40 22 50 22 C62 22 71 30 69 46 C66 36 60 30 50 30 C42 30 36 36 31 44Z',
            'grey-bun': 'M31 44 C30 26 40 22 50 22 C62 22 71 30 69 46 C66 36 60 30 50 30 C42 30 36 36 31 44Z',
            side: 'M30 44 C28 24 42 18 54 20 C66 22 72 32 70 44 C66 34 56 28 40 32 C36 36 33 40 30 44Z',
            ponytail: 'M31 44 C30 26 40 21 50 21 C61 21 70 28 69 44 C64 33 56 29 48 30 C40 32 35 38 31 44Z',
            bald: 'M31 44 C31 38 32 34 34 32 L36 44Z M69 44 C69 38 68 34 66 32 L64 44Z',
            swept: 'M30 42 C28 22 44 16 56 19 C68 22 72 32 70 42 C66 30 58 26 48 27 C40 28 34 34 30 42Z',
        }[f.cut];
        if (front) out.push('<path d="' + front + '" fill="' + hair + '"/>');
        if (f.cut === 'cap') out.push('<path d="M29 36 C30 20 42 16 50 16 C60 16 71 22 71 36Z" fill="' + f.cap + '"/><path d="M50 34 C60 32 76 34 82 38 C74 40 60 40 50 38Z" fill="' + shade(f.cap, -0.25) + '"/>');
        if (f.bow) out.push('<path d="M62 24 l8 -5 l0 10z M62 24 l-8 -5 l0 10z" fill="' + f.bow + '"/><circle cx="62" cy="24" r="2.5" fill="' + shade(f.bow, -0.2) + '"/>');
        // Mắt, mày, má, miệng.
        var brow = shade(hair === '#efece6' || hair === '#d9d4cc' ? '#8a8580' : hair, 0);
        out.push('<path d="M38 39 q4 -3 8 0 M54 39 q4 -3 8 0" stroke="' + brow + '" stroke-width="2" fill="none" stroke-linecap="round"/>');
        out.push('<ellipse cx="42" cy="45" rx="2.6" ry="3.2" fill="#2a1a10"/><ellipse cx="58" cy="45" rx="2.6" ry="3.2" fill="#2a1a10"/><circle cx="43" cy="44" r=".9" fill="#fff"/><circle cx="59" cy="44" r=".9" fill="#fff"/>');
        out.push('<ellipse cx="37" cy="53" rx="4" ry="2.4" fill="#e8846f" opacity=".35"/><ellipse cx="63" cy="53" rx="4" ry="2.4" fill="#e8846f" opacity=".35"/>');
        out.push('<path d="M47 50 q3 3 6 0" stroke="' + shade(skin, -0.3) + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>');
        if (f.wrinkles) out.push('<path d="M33 47 l-3 1 M67 47 l3 1 M44 33 q6 -2 12 0" stroke="' + shade(skin, -0.3) + '" stroke-width="1" fill="none" stroke-linecap="round"/>');
        if (f.mustache) out.push('<path d="M41 57 C45 53 49 55 50 56 C51 55 55 53 59 57 C55 58 52 58 50 57 C48 58 45 58 41 57Z" fill="' + hair + '"/>');
        if (f.beard) out.push('<path d="M32 50 C33 66 42 72 50 72 C58 72 67 66 68 50 C64 58 58 60 50 60 C42 60 36 58 32 50Z" fill="' + hair + '"/><path d="M44 58 q6 4 12 0" stroke="' + shade(skin, -0.35) + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>');
        else out.push('<path d="M44 58 q6 5 12 0" stroke="#8a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>');
        if (f.stubble) out.push('<path d="M35 56 C38 66 46 68 50 68 C54 68 62 66 65 56" stroke="' + shade(skin, -0.35) + '" stroke-width="3" stroke-dasharray="1 2" fill="none" opacity=".6"/>');
        if (f.glasses) out.push('<g fill="none" stroke="#2a1a10" stroke-width="1.6"><circle cx="42" cy="45" r="6.5"/><circle cx="58" cy="45" r="6.5"/><path d="M48.5 45 h3 M35.5 44 l-4 -1 M64.5 44 l4 -1"/></g>');
        out.push('</g></svg>');
        return out.join('');
    }

    // ─── Hình quân 2D từ cùng dáng tiện xoay của bản 3D ─────────────────────
    var SH = window.PIECE_SHAPES;
    /** Đường viền nhìn ngang của quân loại t, trong hộp cao 1,2 đơn vị (gốc ở đáy giữa). */
    function outline(t) {
        var p = SH.lathe[t], pts = [];
        for (var i = 0; i < p.length; i++) pts.push([p[i][0], p[i][1]]);
        var back = pts.slice().reverse().map(function (q) { return [-q[0], q[1]]; });
        return pts.concat(back);
    }
    function pathOf(t, flip) {
        var parts = [outline(t)];
        if (t === 2) parts.push(SH.horse.map(function (q) { return [flip ? -q[0] : q[0], q[1]]; }));
        if (t === 4) for (var i = -2; i <= 2; i += 2) parts.push([[i * 0.08 - 0.05, 0.66], [i * 0.08 + 0.05, 0.66], [i * 0.08 + 0.05, 0.75], [i * 0.08 - 0.05, 0.75]]);
        return parts;
    }
    function svgPiece(v) {
        var t = Math.abs(v), dark = v < 0, d = '';
        pathOf(t, dark).forEach(function (pts) { d += 'M' + pts.map(function (q) { return (q[0] * 40 + 25).toFixed(1) + ' ' + (62 - q[1] * 48).toFixed(1); }).join('L') + 'Z'; });
        if (t === 5) for (var i = -2; i <= 2; i++) d += 'M' + (25 + i * 6.5) + ' 18.5a2.2 2.2 0 1 0 0.1 0Z';
        return '<svg viewBox="0 0 50 64" aria-hidden="true"><path d="' + d + '" fill="' + (dark ? '#3b2219' : '#efe3c8') + '" stroke="' + (dark ? '#120905' : '#6d5535') + '" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    }

    /** Bàn cờ 2D cho máy không có WebGL (hoặc người chơi chọn bản nhẹ). Cùng giao diện với Board3D. */
    function Board2D(host) {
        var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        host.appendChild(canvas);
        var b = new Int8Array(64), mk = {}, anim = null, lifted = -1, size = 0, ox = 0, oy = 0, dpr = 1, frames = 0;
        var paths = {};
        function piecePath(t, flip) {
            var k = t + (flip ? 'f' : '');
            if (paths[k]) return paths[k];
            var p = new Path2D();
            pathOf(t, flip).forEach(function (pts) { pts.forEach(function (q, i) { if (i) p.lineTo(q[0], -q[1]); else p.moveTo(q[0], -q[1]); }); p.closePath(); });
            if (t === 5) for (var i = -2; i <= 2; i++) { p.moveTo(i * 0.13 + 0.045, -0.9); p.arc(i * 0.13, -0.9, 0.045, 0, 7); }
            return (paths[k] = p);
        }
        function fit() {
            dpr = Math.min(2, window.devicePixelRatio || 1);
            var w = host.clientWidth || 1, h = host.clientHeight || 1;
            canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
            size = Math.floor(Math.min(w, h) - 8);
            ox = (w - size) / 2; oy = (h - size) / 2;
            draw();
        }
        function sqXY(sq) { var s = size / 8.7, m = (size - 8 * s) / 2; return [ox + m + (sq & 7) * s, oy + m + (7 - (sq >> 3)) * s, s]; }
        function drawPiece(v, x, y, s, alpha) {
            var t = Math.abs(v), dark = v < 0, k = s * 0.74;
            ctx.save();
            ctx.globalAlpha = alpha == null ? 1 : alpha;
            ctx.translate(x + s / 2, y + s * 0.9);
            ctx.fillStyle = 'rgba(0,0,0,.28)';
            ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.07, 0, 0, 7); ctx.fill();
            ctx.scale(k, k);
            var g = ctx.createLinearGradient(-0.35, 0, 0.35, 0);
            if (dark) { g.addColorStop(0, '#24140e'); g.addColorStop(0.35, '#6a4230'); g.addColorStop(1, '#1c100b'); }
            else { g.addColorStop(0, '#cdb88f'); g.addColorStop(0.35, '#fbf4e4'); g.addColorStop(1, '#bfa67c'); }
            ctx.fillStyle = g;
            ctx.strokeStyle = dark ? '#0e0805' : '#6d5535';
            ctx.lineWidth = 1.4 / k; ctx.lineJoin = 'round';
            var p = piecePath(t, dark);
            ctx.fill(p); ctx.stroke(p);
            ctx.restore();
        }
        function draw() {
            frames++;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            var fr = ctx.createLinearGradient(ox, oy, ox + size, oy + size);
            fr.addColorStop(0, '#4a2f20'); fr.addColorStop(1, '#2c1b12');
            ctx.fillStyle = fr;
            ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ox, oy, size, size, 10) : ctx.rect(ox, oy, size, size); ctx.fill();
            for (var sq = 0; sq < 64; sq++) {
                var c = sqXY(sq), dark = ((sq & 7) + (sq >> 3)) % 2 === 0;
                ctx.fillStyle = dark ? '#6b432d' : '#dcbf93';
                ctx.fillRect(c[0], c[1], c[2] + 0.5, c[2] + 0.5);
            }
            var mg = (size - 8 * size / 8.7) / 2;
            ctx.fillStyle = '#e8cf9f'; ctx.font = '600 ' + Math.max(9, Math.round(mg * 0.72)) + 'px Georgia, serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            for (var k2 = 0; k2 < 8; k2++) {
                var a = sqXY(k2), r = sqXY(k2 * 8);
                ctx.fillText('abcdefgh'[k2], a[0] + a[2] / 2, oy + size - mg / 2);
                ctx.fillText(String(k2 + 1), ox + mg / 2, r[1] + r[2] / 2);
            }
            function tint(sq2, color) { var q = sqXY(sq2); ctx.fillStyle = color; ctx.fillRect(q[0], q[1], q[2], q[2]); }
            if (mk.last) { tint(mk.last.from, 'rgba(242,180,90,.35)'); tint(mk.last.to, 'rgba(242,180,90,.35)'); }
            if (mk.check >= 0) { var ch = sqXY(mk.check); ctx.fillStyle = 'rgba(210,85,63,.6)'; ctx.beginPath(); ctx.arc(ch[0] + ch[2] / 2, ch[1] + ch[2] / 2, ch[2] * 0.48, 0, 7); ctx.fill(); }
            if (mk.sel >= 0) tint(mk.sel, 'rgba(246,211,139,.45)');
            for (sq = 0; sq < 64; sq++) {
                if (!b[sq] || (anim && (sq === anim.from || sq === anim.cap))) continue;
                var p2 = sqXY(sq);
                drawPiece(b[sq], p2[0], p2[1] - (sq === lifted ? p2[2] * 0.08 : 0), p2[2]);
            }
            (mk.legal || []).forEach(function (m) {
                var q = sqXY(m.to);
                ctx.beginPath();
                if (m.cap) { ctx.strokeStyle = 'rgba(224,120,79,.95)'; ctx.lineWidth = q[2] * 0.08; ctx.arc(q[0] + q[2] / 2, q[1] + q[2] / 2, q[2] * 0.42, 0, 7); ctx.stroke(); }
                else { ctx.fillStyle = 'rgba(79,154,104,.92)'; ctx.arc(q[0] + q[2] / 2, q[1] + q[2] / 2, q[2] * 0.15, 0, 7); ctx.fill(); }
            });
            if (mk.cursor >= 0) { var cu = sqXY(mk.cursor); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(cu[0] + 2, cu[1] + 2, cu[2] - 4, cu[2] - 4); }
            if (anim) {
                var A = sqXY(anim.from), B = sqXY(anim.to), e = anim.k < 0.5 ? 2 * anim.k * anim.k : 1 - Math.pow(-2 * anim.k + 2, 2) / 2;
                if (anim.capV) { var cq = sqXY(anim.cap); drawPiece(anim.capV, cq[0], cq[1], cq[2], 1 - e); }
                drawPiece(anim.v, A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e - Math.sin(Math.PI * e) * A[2] * 0.25, A[2]);
            }
        }
        function move(m, before, done) {
            var capSq = m.flag === 1 ? m.to - 8 * before : m.cap ? m.to : -1;
            anim = { from: m.from, to: m.to, v: b[m.from], cap: capSq, capV: capSq >= 0 ? b[capSq] : 0, k: 0 };
            var t0 = performance.now(), dur = reduce ? 1 : 240;
            (function step() {
                anim.k = Math.min(1, (performance.now() - t0) / dur);
                draw();
                if (anim.k < 1) return requestAnimationFrame(step);
                anim = null;
                b[m.to] = m.promo ? m.promo * before : b[m.from]; b[m.from] = 0;
                if (m.flag === 1) b[capSq] = 0;
                if (m.flag === 2) { var rf = m.to > m.from ? m.from + 3 : m.from - 4, rt = m.to > m.from ? m.from + 1 : m.from - 1; b[rt] = b[rf]; b[rf] = 0; }
                draw();
                done();
            })();
        }
        function squareAt(x, y) {
            var box = canvas.getBoundingClientRect(), px = x - box.left, py = y - box.top, s = size / 8.7, m = (size - 8 * s) / 2;
            var f = Math.floor((px - ox - m) / s), r = 7 - Math.floor((py - oy - m) / s);
            return f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f;
        }
        if (window.ResizeObserver) new ResizeObserver(fit).observe(host); else addEventListener('resize', fit);
        fit();
        return {
            kind: '2d', canvas: canvas,
            set: function (board) { b = new Int8Array(board); draw(); },
            move: move, marks: function (m) { mk = m; draw(); },
            lift: function (sq, y) { lifted = y > 0 ? sq : -1; draw(); },
            squareAt: squareAt,
            screenOf: function (sq) { var q = sqXY(sq), box = canvas.getBoundingClientRect(); return [box.left + q[0] + q[2] / 2, box.top + q[1] + q[2] / 2]; },
            setSafe: function () {}, orbit: function () {}, view: function () { return { az: 0, el: 0 }; }, resetView: function () {}, resize: fit,
            frames: function () { return frames; }, spin: function () {},
            dispose: function () { canvas.remove(); },
        };
    }

    // ─── Căn phòng mờ phía sau (giả chiều sâu trường ảnh) ───────────────────
    function drawRoom() {
        var c = $('room'), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d');
        c.width = Math.round(w / 2); c.height = Math.round(h / 2);
        x.scale(0.5, 0.5);
        var g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#24170f'); g.addColorStop(0.62, '#1a110c'); g.addColorStop(1, '#0f0906');
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        // Cửa sổ đêm và rèm.
        var wx = w * 0.62, ww = Math.min(260, w * 0.28), wh = h * 0.34, wy = h * 0.08;
        var sky = x.createLinearGradient(0, wy, 0, wy + wh);
        sky.addColorStop(0, '#1d2c4a'); sky.addColorStop(1, '#33476b');
        x.fillStyle = sky; x.fillRect(wx, wy, ww, wh);
        x.fillStyle = '#f5e7c4'; x.beginPath(); x.arc(wx + ww * 0.72, wy + wh * 0.3, Math.max(6, ww * 0.06), 0, 7); x.fill();
        x.fillStyle = '#3a2418'; x.fillRect(wx + ww / 2 - 3, wy, 6, wh); x.fillRect(wx, wy + wh / 2 - 3, ww, 6);
        x.fillStyle = '#5c2f24'; x.fillRect(wx - ww * 0.22, wy - 10, ww * 0.24, wh + 40); x.fillRect(wx + ww - 2, wy - 10, ww * 0.24, wh + 40);
        // Kệ sách bên trái.
        var sx = w * 0.04, sw = Math.min(340, w * 0.34), colors = ['#7a3b2e', '#3f5a4a', '#8a6a3a', '#2f3e5c', '#6b4a6a', '#9a5a2a', '#4a3a2a'];
        for (var r = 0; r < 4; r++) {
            var y = h * 0.1 + r * h * 0.16;
            x.fillStyle = '#2f1d13'; x.fillRect(sx, y + h * 0.13, sw, 8);
            for (var bx = sx + 6, i = 0; bx < sx + sw - 14; i++) {
                var bw = 10 + ((i * 7 + r * 3) % 9), bh = h * 0.1 + ((i * 13 + r) % 5) * 4;
                x.fillStyle = colors[(i + r * 2) % colors.length];
                x.fillRect(bx, y + h * 0.13 - bh, bw, bh);
                bx += bw + 2;
            }
        }
        // Quầng đèn ấm.
        var lamp = x.createRadialGradient(w * 0.24, h * 0.34, 10, w * 0.24, h * 0.34, Math.max(w, h) * 0.6);
        lamp.addColorStop(0, 'rgba(255,190,110,.38)'); lamp.addColorStop(1, 'rgba(255,190,110,0)');
        x.fillStyle = lamp; x.fillRect(0, 0, w, h);
    }
    drawRoom();
    addEventListener('resize', drawRoom);

    // ─── Màn thang đấu ───────────────────────────────────────────────────────
    $('title').textContent = T('Cờ vua Thang Đấu', 'Chess Ladder');
    $('lead').textContent = T('Tám đối thủ, mỗi người một lối đánh. Thắng một người để mở khoá người kế tiếp.', 'Eight opponents, eight styles. Beat one to unlock the next.');
    function renderLadder() {
        var won = 0;
        OPP.forEach(function (o) { if (data.rec[o.id] && data.rec[o.id].w) won++; });
        var top = data.top >= 0 ? OPP[data.top] : null;
        $('stats').innerHTML = [
            [T('Đã hạ', 'Beaten'), won + '/8'],
            [T('Chuỗi thắng', 'Win streak'), data.streak + (data.bestStreak > data.streak ? ' <small>(' + T('cao nhất ', 'best ') + data.bestStreak + ')</small>' : '')],
            [T('Mạnh nhất đã hạ', 'Strongest beaten'), top ? esc(nameOf(top)) + ' · ' + top.elo : '-'],
        ].map(function (s) { return '<div><small>' + s[0] + '</small><b>' + s[1] + '</b></div>'; }).join('');
        $('rungs').innerHTML = OPP.map(function (o, i) {
            var r = data.rec[o.id] || { g: 0 }, open = i <= data.unlocked, next = i === data.unlocked;
            var line = r.g ? '<span class="rec">' + T('Thắng ', 'W ') + '<b>' + r.w + '</b> · ' + T('Hoà ', 'D ') + r.d + ' · ' + T('Thua ', 'L ') + r.l + (r.best > 1 ? ' · ' + T('chuỗi ', 'streak ') + r.best : '') + '</span>' : '<span class="rec">' + (open ? T('Chưa đấu', 'Not played yet') : '') + '</span>';
            var act = open ? '<button class="btn' + (next ? ' main' : '') + '" data-play="' + i + '">' + (r.w ? T('Đấu lại', 'Rematch') : T('Vào đấu', 'Play')) + '</button>'
                : '<span class="lock">🔒 ' + T('Thắng ', 'Beat ') + esc(nameOf(OPP[i - 1])) + T(' để mở', ' to unlock') + '</span>';
            return '<li class="rung' + (open ? '' : ' locked') + (next ? ' next' : '') + '">' + '<span class="step">' + (i + 1) + '/8</span>' + face(o, 64) +
                '<div><h2 class="name">' + esc(nameOf(o)) + '<span class="elo">' + o.elo + '</span></h2><p class="role">' + esc(L(o.role)) + '</p><p class="style">' + esc(L(o.style)) + '</p></div>' +
                '<div class="foot">' + line + act + '</div></li>';
        }).join('');
    }
    $('rungs').addEventListener('click', function (e) {
        var b = e.target.closest('[data-play]');
        if (b) begin(+b.getAttribute('data-play'));
    });

    // ─── Ván đấu ─────────────────────────────────────────────────────────────
    var view = null, s = null, oi = 0, busy = true, over = true, selected = -1, legal = [], lastMove = null;
    var myMoves = 0, moveLog = [], undo = [], undos = 0, captured = [], cursor = 12, showCursor = false, askId = 0;
    var worker = null;
    try { worker = new Worker('co-vua-thang-dau-worker.js'); } catch (e) { worker = null; }
    var pending = {};
    if (worker) {
        worker.onmessage = function (e) { var cb = pending[e.data.id]; delete pending[e.data.id]; if (cb) cb(e.data.uci); };
        worker.onerror = function () { worker = null; Object.keys(pending).forEach(function (k) { var cb = pending[k]; delete pending[k]; think(cb); }); };
    }
    var books = {};
    /** Máy nghĩ: trong Worker nếu có, không thì trên luồng chính với giới hạn thời gian thấp hơn. */
    function think(cb) {
        var o = OPP[oi], id = ++askId;
        if (worker) {
            pending[id] = cb;
            worker.postMessage({ id: id, fen: C.toFen(s), hist: s.hist, opponent: oi });
            return id;
        }
        setTimeout(function () {
            books[o.id] = books[o.id] || C.buildBook(o.book);
            var m = C.bestMove(s, Object.assign({}, o.ai, { book: books[o.id], ms: Math.min(o.ai.ms, 900) }));
            cb(m ? C.uci(m) : '');
        }, 30);
        return id;
    }

    var wantMode = /[?&]view=2d/.test(location.search) ? '2d' : data.view || '3d';
    function makeView() {
        if (view) { view.dispose(); view = null; }
        if (wantMode !== '2d') view = window.Board3D ? window.Board3D($('view'), { coarse: coarse, reduce: reduce }) : null;
        if (!view) view = Board2D($('view'));
        $('mode').textContent = view.kind === '3d' ? T('Bàn 2D', '2D board') : T('Bàn 3D', '3D board');
        $('mode').hidden = !window.Board3D || (view.kind === '2d' && wantMode !== '2d');
        frameSafe();
        if (s) { view.set(s.b, captured); paint(); }
    }
    /** Trên máy tính cảnh 3D tràn màn hình: bàn cờ chỉ chiếm phần giữa hai cột bảng. */
    function frameSafe() {
        if (!view) return;
        var wide = matchMedia('(min-width: 900px) and (min-height: 560px)').matches;
        view.setSafe(wide ? Math.max(0.4, (innerWidth - 2 * 330) / innerWidth) : 1);
    }
    addEventListener('resize', frameSafe);
    $('mode').onclick = function () {
        wantMode = view.kind === '3d' ? '2d' : '3d';
        data.view = wantMode; save();
        makeView();
    };

    function bubble(text, thinking) {
        var el = document.querySelector('#opp .bubble');
        if (!el) return;
        el.innerHTML = thinking ? '<i aria-label="' + T('Đang nghĩ', 'Thinking') + '"><span></span><span></span><span></span></i>' : esc(text);
    }
    function say(kind, chance) {
        if (chance && Math.random() > chance) return;
        bubble(L(OPP[oi].say[kind]));
    }
    function renderOpp() {
        var o = OPP[oi], r = rec(o.id);
        $('opp').innerHTML = face(o, 120) + '<div class="who"><h2 class="name">' + esc(nameOf(o)) + '<span class="elo">' + o.elo + '</span></h2>' +
            '<p class="role">' + esc(L(o.role)) + '</p><p class="style">' + esc(L(o.style)) + '</p>' +
            '<p class="rec">' + T('Bạn gặp ', 'Your record: ') + r.w + T(' thắng, ', ' W, ') + r.d + T(' hoà, ', ' D, ') + r.l + T(' thua', ' L') + '</p><div class="bubble"></div></div>';
    }
    var LETTERS = { '♘': 'N', '♗': 'B', '♖': 'R', '♕': 'Q', '♔': 'K' };
    function sanText(st, m) { return C.san(st, m).replace(/[♘♗♖♕♔]/g, function (c) { return LETTERS[c]; }); }
    function paint() {
        var check = s && !over && C.inCheck(s) ? s.k[s.turn === 1 ? 0 : 1] : -1;
        view.marks({ legal: legal, sel: selected, last: lastMove, check: check, cursor: showCursor ? cursor : -1 });
    }
    function hud() {
        var rows = '';
        for (var i = 0; i < moveLog.length; i += 2) rows += '<li><i>' + (i / 2 + 1) + '.</i><span class="me">' + moveLog[i] + '</span><span class="cpu">' + (moveLog[i + 1] || '') + '</span></li>';
        $('log').innerHTML = rows || '<li class="empty">' + T('Chưa có nước nào', 'No moves yet') + '</li>';
        var lg = $('log');
        lg.scrollTop = 1e6; lg.scrollLeft = 1e6;
        var me = [], cpu = [], mat = 0;
        captured.forEach(function (v) { (v < 0 ? me : cpu).push(v); });
        for (var sq = 0; sq < 64; sq++) if (s.b[sq]) mat += (s.b[sq] > 0 ? 1 : -1) * C.VAL[Math.abs(s.b[sq])];
        function row(list, who) {
            list.sort(function (a, b) { return Math.abs(b) - Math.abs(a); });
            return '<small>' + who + '</small> ' + list.map(svgPiece).join('');
        }
        var lead = Math.round(mat / 100);
        $('capMe').innerHTML = row(me, T('Bạn ăn', 'You took')) + (lead > 0 ? '<em>+' + lead + '</em>' : '');
        $('capCpu').innerHTML = row(cpu, T('Máy ăn', 'CPU took')) + (lead < 0 ? '<em>+' + -lead + '</em>' : '');
        $('undo').disabled = busy || over || !undo.length || undos >= UNDO_MAX;
        $('undo').innerHTML = T('Đi lại', 'Undo') + ' <small>' + (UNDO_MAX - undos) + '</small>';
        $('resign').disabled = over;
    }
    function toast(text) { $('toast').textContent = text || ''; }

    function begin(i) {
        oi = i;
        $('ladder').hidden = true; $('match').hidden = false; $('end').hidden = true;
        s = C.start(); over = false; busy = false; selected = -1; legal = []; lastMove = null;
        myMoves = 0; moveLog = []; undo = []; undos = 0; captured = []; showCursor = false;
        renderOpp();
        if (!view) makeView(); else view.resize();
        view.resetView();
        view.set(s.b, captured);
        paint(); hud();
        say('hi');
        toast(T('Bạn cầm quân trắng, đi trước. Chạm một quân để đi.', 'You play White and move first. Tap a piece.'));
        G9K.roundStart();
        $('view').focus({ preventScroll: true });
    }

    function doMove(m, byPlayer) {
        busy = true;
        var before = s.turn, text = sanText(s, m), capSq = m.flag === 1 ? m.to - 8 * before : m.cap ? m.to : -1;
        if (byPlayer) undo.push({ s: C.clone(s), log: moveLog.length, last: lastMove, caps: captured.slice(), my: myMoves });
        if (capSq >= 0) captured.push(s.b[capSq]);
        C.play(s, m);
        moveLog.push(text);
        lastMove = m;
        if (byPlayer) myMoves++;
        selected = -1; legal = [];
        toast('');
        paint(); hud();
        view.move(m, before, function () {
            if (capSq >= 0) {
                var at = view.screenOf(m.to, 0.4);
                FX.burst(at[0], at[1], byPlayer ? '#f2b45a' : '#d2553f', 12);
                FX.sound(byPlayer ? 'good' : 'drop');
                say(byPlayer ? 'lost' : 'take', 0.6);
            } else FX.sound('tap');
            if (m.promo) { var p = view.screenOf(m.to, 0.5); FX.burst(p[0], p[1], '#f6d38b', 22); }
            paint();
            var st = C.status(s);
            if (st !== 'play') return finish(st);
            if (s.turn === -1) cpuTurn();
            else {
                busy = false;
                if (C.inCheck(s)) { toast(T('Chiếu! Hãy cứu vua.', 'Check! Save your king.')); FX.shake($('view')); }
                hud();
            }
        });
    }
    function cpuTurn() {
        bubble('', true);
        hud();
        var t0 = performance.now(), game = s;
        think(function (text) {
            if (over || game !== s) return;
            var m = text ? C.fromUci(s, text) : null;
            if (!m) return;
            // Máy yếu nghĩ quá nhanh: chờ một chút cho giống người đang nghĩ.
            setTimeout(function () {
                if (over || game !== s) return;
                bubble(T('Tới lượt bạn.', 'Your move.'));
                doMove(m, false);
                if (!over && C.inCheck(s)) say('check');
            }, Math.max(0, 550 - (performance.now() - t0)));
        });
    }

    function select(sq) {
        if (selected >= 0 && selected !== sq) view.lift(selected, 0);
        selected = sq;
        legal = sq >= 0 ? C.legalMoves(s).filter(function (m) { return m.from === sq; }) : [];
        if (sq >= 0) { view.lift(sq, 0.15); FX.sound('tap'); }
        paint();
    }
    function tapSquare(sq) {
        if (busy || over || s.turn !== 1 || sq < 0) return;
        var to = legal.filter(function (m) { return m.to === sq; });
        if (selected >= 0 && to.length) {
            if (to.length > 1) return askPromotion(to);
            view.lift(selected, 0);
            return doMove(to[0], true);
        }
        if (s.b[sq] > 0) {
            if (sq === selected) { view.lift(sq, 0); select(-1); return; }
            select(sq);
            if (!legal.length) { FX.sound('bad'); FX.shake($('view')); toast(T('Quân này chưa đi được.', 'This piece cannot move now.')); }
            else if (myMoves === 0) toast(T('Chạm ô có chấm xanh để đi', 'Tap a square with a green dot'));
            return;
        }
        if (selected >= 0) { FX.sound('bad'); view.lift(selected, 0); select(-1); }
    }
    function askPromotion(options) {
        busy = true;
        var box = $('promoBtns'), names = [T('Hậu', 'Queen'), T('Xe', 'Rook'), T('Tượng', 'Bishop'), T('Mã', 'Knight')];
        $('promoText').textContent = T('Phong tốt thành:', 'Promote to:');
        box.innerHTML = '';
        [C.Q, C.R, C.B, C.N].forEach(function (t, k) {
            var b = document.createElement('button');
            b.innerHTML = svgPiece(t);
            b.setAttribute('aria-label', names[k]);
            b.onclick = function () {
                $('promo').hidden = true;
                view.lift(selected, 0);
                doMove(options.filter(function (m) { return m.promo === t; })[0], true);
            };
            box.appendChild(b);
        });
        $('promo').hidden = false;
        box.firstChild.focus({ preventScroll: true });
    }

    $('undo').onclick = function () {
        if (busy || over || !undo.length || undos >= UNDO_MAX) return;
        var u = undo.pop();
        undos++;
        s = u.s; moveLog.length = u.log; lastMove = u.last; captured = u.caps; myMoves = u.my;
        selected = -1; legal = [];
        view.set(s.b, captured);
        paint(); hud();
        toast(T('Đã đi lại. Còn ', 'Move taken back. ') + (UNDO_MAX - undos) + T(' lần.', ' left.'));
        bubble(T('Được, đi lại đi.', 'Fine, take it back.'));
    };
    $('resign').onclick = function () {
        if (over) return;
        if ($('resign').getAttribute('data-sure') !== '1') {
            $('resign').setAttribute('data-sure', '1');
            $('resign').textContent = T('Chắc chưa?', 'Sure?');
            setTimeout(function () { $('resign').removeAttribute('data-sure'); $('resign').textContent = T('Xin thua', 'Resign'); }, 2600);
            return;
        }
        $('resign').removeAttribute('data-sure');
        $('resign').textContent = T('Xin thua', 'Resign');
        finish('quit');
    };
    $('resign').textContent = T('Xin thua', 'Resign');
    $('logTitle').textContent = T('Bảng ghi nước', 'Moves');

    // ─── Chạm, kéo xoay, bàn phím ────────────────────────────────────────────
    var down = null, viewEl = $('view');
    viewEl.addEventListener('pointerdown', function (e) {
        down = { x: e.clientX, y: e.clientY, base: view.view(), drag: false };
        try { viewEl.setPointerCapture(e.pointerId); } catch (err) { /* không sao */ }
    });
    viewEl.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!down.drag && Math.abs(dx) + Math.abs(dy) > 12) down.drag = true;
        if (down.drag) view.orbit(dx * 0.006, dy * 0.005, down.base);
    });
    viewEl.addEventListener('pointerup', function (e) {
        var d = down;
        down = null;
        if (d && !d.drag) { showCursor = false; tapSquare(view.squareAt(e.clientX, e.clientY)); paint(); }
    });
    viewEl.addEventListener('pointercancel', function () { down = null; });
    viewEl.addEventListener('keydown', function (e) {
        if (over) return;
        var mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (mv) {
            e.preventDefault();
            cursor = Math.max(0, Math.min(7, (cursor >> 3) + mv[1])) * 8 + Math.max(0, Math.min(7, (cursor & 7) + mv[0]));
            showCursor = true; paint();
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault(); showCursor = true; tapSquare(cursor); paint();
        }
    });
    viewEl.setAttribute('aria-label', T('Bàn cờ. Phím mũi tên chọn ô, Enter để đi. Kéo để xoay.', 'Chess board. Arrow keys pick a square, Enter moves. Drag to turn.'));

    // ─── Hết ván: điểm, thành tích, mở khoá ─────────────────────────────────
    var WHY = {
        stalemate: T('Hết nước đi mà không bị chiếu.', 'No legal move and not in check.'),
        repeat: T('Một thế cờ lặp lại ba lần.', 'The same position three times.'),
        fifty: T('50 nước không ăn quân, không đi tốt.', '50 moves without a capture or pawn move.'),
        material: T('Không bên nào đủ quân để chiếu hết.', 'Neither side can checkmate.'),
    };
    /** Điểm (cao hơn là tốt hơn): thắng theo Elo đối thủ và số nước, hoà một phần tư, thua gần như không. */
    function scoreOf(result, elo, moves, usedUndo) {
        if (result === 'win') return Math.max(elo, elo * 2 + Math.max(0, 60 - moves) * 10 - usedUndo * 100);
        if (result === 'draw') return Math.max(0, Math.round(elo / 2) - usedUndo * 50);
        if (result === 'lose') return Math.min(100, moves * 2);
        return 0;
    }
    function finish(st) {
        if (over) return;
        over = true; busy = true; selected = -1; legal = [];
        toast('');
        Object.keys(pending).forEach(function (k) { delete pending[k]; });
        var o = OPP[oi], r = rec(o.id);
        var result = st === 'quit' ? 'quit' : st === 'mate' ? (s.turn === -1 ? 'win' : 'lose') : 'draw';
        var score = scoreOf(result, o.elo, myMoves, undos);
        var unlocked = false;
        r.g++;
        if (result === 'win') {
            r.w++; r.streak++; r.best = Math.max(r.best, r.streak);
            r.fewest = r.fewest ? Math.min(r.fewest, myMoves) : myMoves;
            data.streak++; data.bestStreak = Math.max(data.bestStreak, data.streak);
            data.top = Math.max(data.top, oi);
            if (oi === data.unlocked && oi < OPP.length - 1) { data.unlocked++; unlocked = true; }
        } else {
            r.streak = 0;
            if (result === 'draw') r.d++; else { r.l++; data.streak = 0; }
        }
        r.score = Math.max(r.score, score);
        save();
        paint(); hud();
        if (result === 'win') { FX.confetti(); FX.sound('win'); say('lose'); }
        else if (result === 'draw') { FX.sound('good'); say('draw'); }
        else { FX.sound('lose'); FX.shake($('view')); say('win'); }
        G9K.roundEnd(score);
        var head = result === 'win' ? T('Chiếu hết! Bạn thắng', 'Checkmate! You win') : result === 'draw' ? T('Hoà', 'Draw') : result === 'quit' ? T('Bạn xin thua', 'You resigned') : T('Bị chiếu hết', 'Checkmated');
        var line = esc(nameOf(o)) + ' (' + o.elo + ') · ' + myMoves + T(' nước của bạn', ' moves by you') + (undos ? ' · ' + T('đi lại ', 'undo ') + undos : '');
        var next = unlocked ? OPP[oi + 1] : null;
        setTimeout(function () {
            var box = $('end');
            box.innerHTML = '<h2>' + head + '</h2><div class="score">' + num(score) + '</div><p>' + (result === 'draw' ? WHY[st] + ' ' : '') + line + '</p>' +
                (next ? '<div class="unlock">' + face(next, 48) + '<div><b>' + T('Đã mở khoá: ', 'Unlocked: ') + esc(nameOf(next)) + '</b><br><small>' + esc(L(next.style)) + '</small></div></div>' : '') +
                (result === 'win' && oi === OPP.length - 1 ? '<p>' + T('Bạn đã hạ cả tám đối thủ!', 'You have beaten all eight!') + '</p>' : '') +
                '<div class="row">' + (next ? '<button class="btn main" id="goNext">' + T('Đấu ', 'Play ') + esc(nameOf(next)) + '</button>' : '') +
                '<button class="btn' + (next ? '' : ' main') + '" id="again">' + T('Đấu lại', 'Rematch') + '</button><button class="btn" id="toLadder">' + T('Thang đấu', 'Ladder') + '</button></div>';
            box.hidden = false;
            $('again').onclick = function () { begin(oi); };
            $('toLadder').onclick = showLadder;
            if (next) $('goNext').onclick = function () { begin(oi + 1); };
            box.querySelector('.btn.main').focus({ preventScroll: true });
        }, result === 'quit' ? 0 : 1200);
    }
    function showLadder() {
        $('match').hidden = true; $('ladder').hidden = false;
        renderLadder();
        var next = document.querySelector('.rung.next');
        if (next && next.scrollIntoView) next.scrollIntoView({ block: 'center' });
    }

    FX.soundButton($('acts'));
    G9K.loading(60);
    renderLadder();
    G9K.loading(100);
    G9K.ready();
    // Cho test và đo đạc (không ảnh hưởng ván chơi).
    window.__ladder = {
        begin: begin, scoreOf: scoreOf, face: face, view: function () { return view; }, state: function () { return s; },
        load: function (fen) { s = C.fromFen(fen); captured = []; lastMove = null; view.set(s.b, captured); paint(); hud(); },
    };
})();
