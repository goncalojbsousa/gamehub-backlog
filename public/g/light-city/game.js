/**
 * Chip Thắp Sáng Thành Phố: màn hình, thao tác và lượt chơi (docs/nghiep-vu/113-chip-thap-sang-thanh-pho.md).
 * Một thành phố mở ra là một lượt (round_start); chạy hết ngày, hoặc thành phố lớn dần dừng lại, là hết lượt (round_end có điểm, cao hơn là tốt hơn).
 */
// Bản lưu của người chơi tới trước (docs/nghiep-vu/100-ban-luu-toan-cuc.md): mở lại là vào đúng thành phố đang xây.
G9K.load({ old: 'g9k_light_city_v1', progress: LightCore.reached, round: LightCore.ROUND, show: LightCore.label }).then(function (saved) {
    'use strict';
    var C = LightCore, X = LightText, A = LightArt, N = LightNotes, DAY_SEC = 22, NOON = 20; // NOON: bước 20 là 10 giờ sáng
    var HUE = { sun: '#ffc52e', wind: '#7cc7f2', hydro: '#2f7de0', bat: '#1ea68d', gas: '#a48fd6' };
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function button(cls, text, go) { var b = el('button', cls, text); b.onclick = go; return b; }
    function icon(d) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); var p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); s.appendChild(p); return s; }
    var ICON = { pause: 'M8 5v14M16 5v14', undo: 'M9 6L4 11l5 5M4 11h10a5 5 0 010 10h-3', hint: 'M9 18h6M10 21h4M8 14a6 6 0 118 0c-.8.8-1 1.4-1 2H9c0-.6-.2-1.2-1-2z', back: 'M15 5l-7 7 7 7', play: 'M8 5l11 7-11 7z', close: 'M6 6l12 12M18 6L6 18', star: 'M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5-5.9-3.2-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z' };
    function clock(h) { h = h % 24; var m = Math.floor(h * 4) / 4; return String(Math.floor(m)).padStart(2, '0') + ':' + String(m % 1 * 60).padStart(2, '0'); }
    function mw(v) { return v.toLocaleString(T('vi-VN', 'en-US'), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' MW'; }
    function pct(v) { return Math.floor(v * 1000) / 10 >= 99.5 ? '100%' : Math.floor(v * 100) + '%'; }

    // ─── Bản lưu ─────────────────────────────────────────────────────────────
    var kept = C.read(saved);
    function save(restart) { kept.at = Date.now(); G9K.save(kept, { restart: restart === true }); }
    /** Việc đang dở được ghi lúc đang sắp đặt; ngày đang chạy thì khi mở lại sẽ chạy từ sáng. */
    function keep() { kept.now = mode; kept[mode === 'town' ? 'run' : 'city'] = C.pack(s); save(); }
    var fresh = [];
    function meet(id) { if (N.found[id] && !kept.met[id]) { kept.met[id] = 1; fresh.push(id); save(); } if (window.G9K && G9K.learn) G9K.learn(id); }

    // ─── Trạng thái ──────────────────────────────────────────────────────────
    var s = null, mode = 'demo', phase = 'plan', cast = null, peek = NOON, pick = '', drag = null, clk = 0, speed = 1, inRound = false, waiting = false, paused = false, hue = 10, time = 0, last = 0, grown = {}, sparks = [], lit = {}, turn = {}, asked = null, bubble = null, dirty = true, scrubbed = false, hints = 0, teach = null;
    var V = null, ground = null, view = $('view'), sky = $('sky'), still = $('still'), cg = still.getContext('2d'), g = view.getContext('2d'), sg = sky.getContext('2d'), cars = [];
    function now() { return phase !== 'plan' ? (s.now || cast.list[0]) : cast.list[Math.min(peek, cast.list.length - 1)]; }
    function refresh() { cast = C.forecast(s); dirty = true; }
    function P(p) { return { x: V.X(p.x), y: V.Y(p.y) }; }

    // ─── Bố cục ──────────────────────────────────────────────────────────────
    function layout() {
        var f = $('field'), W = f.clientWidth, H = f.clientHeight, wide = W > H * 1.05 && W >= 560, roomy = W >= 1000 && H >= 640, dpr = Math.min(sharp, window.devicePixelRatio || 1), css = f.style;
        f.classList.toggle('wide', wide); f.classList.toggle('roomy', roomy); f.classList.toggle('short', H < 470);
        var side = wide && mode !== 'demo' ? (roomy ? 340 : Math.min(270, W * 0.36)) : 0; css.setProperty('--side', side + 'px'); css.setProperty('--graph', (roomy ? Math.min(300, H * 0.3) : H < 470 ? 76 : wide ? 128 : H < 640 ? 58 : 78) + 'px');
        var foot = mode === 'demo' ? (wide ? 20 : H * 0.36) : wide ? 8 : $('panel').offsetHeight + 4, head = 62, free = { x: side + 8, w: W - side - 16, y: head, h: H - head - foot };
        var u0 = Math.min(free.w / 100, free.h / 114), skyH = Math.max(16 * u0, Math.min(free.h * 0.2, 26 * u0)); if (H < 470) skyH = 9 * u0;
        var box = { y: free.y + skyH * 0.72, h: free.h - skyH * 0.72 }, sy = Math.min(box.h / 100, u0 * 1.42), sx = Math.min(free.w / 100, sy * 1.75), spots = s.places.concat((s.level.rest || []).map(function (p) { return { id: p.id, is: p.is, x: p.x, y: p.y, mw: p.mw, later: true }; })), xs = spots.map(function (p) { return p.x; }), ys = spots.map(function (p) { return p.y; }), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), z = Math.max(1, Math.min(1.5, 100 / (Math.max.apply(null, xs) - Math.min.apply(null, xs) + 26), 100 / (hi - lo + 40))), mx = z > 1 ? (Math.max.apply(null, xs) + Math.min.apply(null, xs)) / 2 : 50, my = z > 1 ? (hi + lo) / 2 - 2 : 50, u = Math.min(sx, sy) * (wide ? 1.12 : 1.04) * z, x0 = free.x + (free.w - sx * 100) / 2, y0 = box.y + (box.h - sy * 100) / 2, flip = s.level.flip;
        V = { W: W, H: H, dpr: dpr, u: u, X: function (x) { return x0 + (50 + (x - mx) * z * (flip ? -1 : 1)) * sx; }, Y: function (y) { return y0 + (50 + (y - my) * z) * sy; }, sx: sx * z, sy: sy * z, top: y0 + 3 * sy }; // z: thành phố nhỏ thì nhìn gần hơn
        var r = $('field').getBoundingClientRect(); V.ox = r.left; V.oy = r.top; V.shore = Math.min(V.Y(s.level.coast || 86), y0 + 97 * sy);
        var low = mode === 'demo' || wide ? H : H - foot + 26; [[sky, Math.min(H, V.top + 10 * u)], [still, low], [view, low]].forEach(function (r) { var c = r[0]; c.width = Math.round(W * dpr); c.height = Math.round(r[1] * dpr); c.style.width = W + 'px'; c.style.height = Math.round(r[1]) + 'px'; }); // không vẽ phần nằm dưới bảng
        css.setProperty('--tx', free.x + free.w / 2 + 'px'); css.setProperty('--ty', head + (H < 470 ? 8 : 20) + 'px'); css.setProperty('--tw', Math.min(free.w - 12, 460) + 'px');
        A.forget(); ground = A.land(V, spots, s.level.coast || 86, (s.level.n || 0) + (s.level.town || 0) % 50 + 2);
        cars = ground.roads.map(function (r, i) { return { r: r, t: (i * 0.37) % 1, v: 0.045 + (i % 3) * 0.012, c: ['#e8604c', '#2f7de0', '#ffffff', '#ffc52e'][i % 4] }; });
        var ch = $('chart'); if (ch.offsetWidth) { ch.width = Math.round(ch.offsetWidth * dpr); ch.height = Math.round(ch.offsetHeight * dpr); } dirty = true;
    }

    // ─── Vẽ ──────────────────────────────────────────────────────────────────
    /** Dây từ a tới b: các đoạn võng giữa những cột điện. */
    function wire(l) {
        var p = C.find(s, l.a), q = C.find(s, l.b), a = P(p), b = P(q), u = V.u, ha = A.HOOK[s.put[l.a] || p.is], hb = A.HOOK[s.put[l.b] || q.is], n = Math.max(1, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / (17 * u))), pts = [{ x: a.x + ha[0] * u, y: a.y + ha[1] * u }];
        for (var i = 1; i < n; i++) pts.push({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n - 6 * u, foot: a.y + (b.y - a.y) * i / n });
        pts.push({ x: b.x + hb[0] * u, y: b.y + hb[1] * u }); return pts;
    }
    function hang(g, pts) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 2.6 * V.u, b.x, b.y); } }
    function along(pts, t) { t = Math.max(0, Math.min(0.9999, t)) * (pts.length - 1); var i = Math.floor(t), f = t - i, a = pts[i], b = pts[i + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 2.6 * V.u, e = 1 - f; return { x: e * e * a.x + 2 * e * f * mx + f * f * b.x, y: e * e * a.y + 2 * e * f * my + f * f * b.y }; }
    /** Màu của một vật nhỏ sau khi phủ màu trời: nhân từng kênh. */
    function dim(hex, c) { var n = parseInt(hex.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (v, i) { return Math.round(v * c[i] / 255); }) + ')'; }
    /**
     * Phần đứng yên: trời, đất, công trình, dây, màu của giờ và đèn. Chỉ vẽ lại khi có gì đổi, nhiều nhất 16 lần mỗi giây, máy chậm thì thưa hơn;
     * lớp trên (cánh quạt, xe, điện chạy, vòng báo) mới vẽ mỗi khung hình.
     */
    var old = { at: -1 }, gapSec = 0.06, sharp = 2, slowFor = 0, drawn = 0;
    function scene() {
        var u = V.u, W = V.W, H = V.H, d = V.dpr, o = now(), h = hue, n = A.night(h), c = A.blend(h), glow = Math.max(0, (n - 0.15) / 0.85), g = cg;
        sg.setTransform(d, 0, 0, d, 0, 0); A.sky(sg, W, V.top, h, s.level.weather.sky, time, Math.max(u, 4), 1 + o.wind / 6);
        g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(ground.canvas, 0, 0, W, H);
        var things = s.places.map(function (p) { return { y: P(p).y, p: p }; }), wires = s.lines.map(wire); wires.forEach(function (w) { w.forEach(function (q) { if (q.foot) things.push({ y: q.foot, q: q }); }); }); things.sort(function (a, b) { return a.y - b.y; });
        things.forEach(function (t) {
            if (t.q) { A.pylon(g, t.q.x, t.q.foot, u); return; } var p = t.p, q = P(p), kind = s.put[p.id], name = kind || (C.isUse(p) ? p.is : '');
            if (name) A.draw(g, name, q.x, q.y, u, false, grown[p.id] === undefined ? 1 : pop(grown[p.id])); else if (mode !== 'demo') A.pad(g, p.is, q.x, q.y, u, (asked && asked.at === p.id) || (pick && C.canPut(s, pick, p.id)), (p.k || 1) > 1);
        });
        g.lineCap = 'round'; wires.forEach(function (w) { hang(g, w); g.strokeStyle = 'rgba(38,36,79,.75)'; g.lineWidth = Math.max(1.4, 0.34 * u); g.stroke(); });
        // Màu của giờ: chỉ phủ lên đất và núi. Giữa trưa màu là trắng nên bỏ qua.
        if (c[2].some(function (v) { return v < 253; })) { g.save(); g.clip(ground.clip); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(' + c[2] + ')'; g.fillRect(0, 0, W, H); g.restore(); }
        if (glow < 0.02) return;
        s.places.forEach(function (p) {
            var q = P(p), at = lit[p.id] || 0, name = s.put[p.id] || (C.isUse(p) ? p.is : ''); if (at < 0.02 || !name) return;
            if (C.isUse(p)) { g.globalCompositeOperation = 'lighter'; A.glow(g, q.x, q.y - 2 * u, 17 * u, at * glow * 0.62); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = at * glow; A.draw(g, name, q.x, q.y, u, true); g.globalAlpha = 1;
        });
        g.globalCompositeOperation = 'lighter'; ground.roads.forEach(function (r) { var on = (lit[r[2]] || 0) + (lit[r[3]] || 0); if (on > 0.5) for (var t = 0.2; t < 0.85; t += 0.2) { var q = A.bend(r[0], r[1], t); A.glow(g, q.x, q.y + 1.4 * u, 4.4 * u, glow * 0.5 * Math.min(1, on)); } }); g.globalCompositeOperation = 'source-over';
    }
    /** Đèn đổi dần, rồi xem có cần vẽ lại phần đứng yên không. */
    function settle(dt) {
        var o = now(), h = hue, moved = false; s.places.forEach(function (p) {
            var kind = s.put[p.id], use = C.isUse(p), want = use ? (o.ratio[p.id] >= 1 ? 1 : o.ratio[p.id] > 0.15 ? 0.25 + 0.35 * o.ratio[p.id] : 0) : kind ? 0.9 : 0; if (p.is === 'school' && (h % 24 > 17 || h % 24 < 6)) want *= 0.35;
            var at = lit[p.id] || 0, to = at + (want - at) * Math.min(1, dt * 5); if (Math.abs(want - to) < 0.01) to = want; if (to !== at) moved = true; lit[p.id] = to; if (grown[p.id] !== undefined) { moved = true; if ((grown[p.id] += dt * 2.6) > 1) delete grown[p.id]; }
        });
        if (dirty || dt === 0 || old.pick !== pick || old.asked !== asked) old.at = -1; else if (time - old.at < gapSec) return; else if (!moved && Math.abs(old.hue - hue) < 0.012 && time - old.at < (phase === 'plan' ? 0.25 : 0.1)) return;
        old = { at: time, hue: hue, pick: pick, asked: asked }; var t0 = performance.now(); scene(); gapSec = Math.max(0.06, Math.min(0.25, gapSec * 0.7 + (performance.now() - t0) / 1000 * 8 * 0.3));
    }
    function paint(dt) {
        settle(dt); var u = V.u, W = V.W, H = V.H, d = V.dpr, o = now(), h = hue, n = A.night(h), c = A.blend(h)[2], glow = Math.max(0, (n - 0.15) / 0.85), i;
        g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
        g.fillStyle = '#fff'; for (i = 0; i < 16; i++) { var wy = V.shore + (5 + i * 3.1 % 20) * u, a0 = Math.sin(time * 1.3 + i * 2) * (1 - n * 0.6); if (a0 > 0 && wy < H) { g.globalAlpha = a0 * 0.4; g.beginPath(); g.ellipse((i * 0.618 % 1) * W + Math.sin(time * 0.4 + i) * 3 * u, wy, 1.7 * u, 0.24 * u, 0, 0, 7); g.fill(); } } g.globalAlpha = 1;
        cars.forEach(function (r) {
            r.t += dt * r.v * (n > 0.6 ? 0.7 : 1); if (r.t > 1) { r.t = 0; r.back = !r.back; } if (r.t < 0.14 || r.t > 0.86) return; var t = r.back ? 1 - r.t : r.t, p = A.bend(r.r[0], r.r[1], t), q = A.bend(r.r[0], r.r[1], t + (r.back ? -0.02 : 0.02)), dir = q.x < p.x ? -1 : 1, y = p.y + 2 * u;
            g.save(); g.translate(p.x, y); g.scale(u * dir, u); g.fillStyle = dim(r.c, c); g.beginPath(); g.roundRect(-1.1, -0.75, 2.2, 0.95, 0.3); g.roundRect(-0.6, -1.3, 1.15, 0.75, 0.3); g.fill(); g.fillStyle = dim('#bfe3f5', c); g.fillRect(-0.4, -1.12, 0.75, 0.42); g.fillStyle = '#26244f'; g.beginPath(); g.arc(-0.6, 0.22, 0.27, 0, 7); g.arc(0.6, 0.22, 0.27, 0, 7); g.fill(); g.restore(); if (glow > 0.1) A.glow(g, p.x + 1.8 * u * dir, y, 3 * u, glow * 0.8);
        });
        s.places.forEach(function (p) {
            var q = P(p), kind = s.put[p.id], j, w; if (kind === 'wind') { turn[p.id] = (turn[p.id] || p.x) + dt * (o.wind * (p.k || 1) >= 25 ? 0 : o.wind < 3.5 ? 0.12 : 0.9 + 2.4 * C.turbine(o.wind * (p.k || 1))); A.blades(g, q.x, q.y, u, turn[p.id], grown[p.id] === undefined ? 1 : pop(grown[p.id]), dim('#ffffff', c), dim('#c9d2e2', c)); }
            if (kind === 'hydro' && o.make[p.id] > 0.05) { g.fillStyle = dim('#ffffff', c); for (j = 0; j < 7; j++) { w = (time * 1.2 + j * 0.37) % 1; g.globalAlpha = 1 - w; g.beginPath(); g.arc(q.x + (-5.2 + j % 3 * 2.2 - w * 1.2) * u, q.y + (-2.4 + j % 3 * 1.2 + w * 2.2) * u, (0.3 + w * 0.5) * u, 0, 7); g.fill(); } g.globalAlpha = 1; }
            if ((kind === 'gas' && o.make[p.id] > 0.05) || (p.is === 'works' && o.ratio[p.id] > 0.3 && h % 24 > 7 && h % 24 < 18)) { g.fillStyle = dim('#ffffff', c); for (j = 0; j < 4; j++) { w = (time * 0.35 + j / 4) % 1; g.globalAlpha = 0.5 * (1 - w); g.beginPath(); g.arc(q.x + ((kind ? -1 : -0.5) + w * 3.4) * u, q.y + ((kind ? -12.4 : -14) - w * 5) * u, (0.7 + w * 1.5) * u, 0, 7); g.fill(); } g.globalAlpha = 1; }
        });
        // Điện chạy trên dây
        g.lineCap = 'round'; s.lines.forEach(function (l, k) {
            var w = o.flow[k] || 0, f = Math.abs(w), full = f > C.LINE_MW - 0.02, chosen = bubble && bubble.line === l; if (f <= 0.02 && !chosen) return; var pts = wire(l);
            if (chosen) { hang(g, pts); g.strokeStyle = 'rgba(47,125,224,.75)'; g.lineWidth = u; g.stroke(); } if (f <= 0.02) return;
            hang(g, pts); g.strokeStyle = full ? 'rgba(255,122,50,.85)' : 'rgba(255,214,90,' + (0.35 + 0.5 * f / C.LINE_MW) + ')'; g.lineWidth = Math.max(2, (0.4 + 0.5 * f / C.LINE_MW) * u); g.stroke();
            g.fillStyle = full ? '#ffe0c4' : '#fffbe0'; g.beginPath(); for (var j = 0, m = pts.length * 2, r = Math.max(1.8, 0.55 * u); j < m; j++) { var t = (j / m + time * 0.13 * (1 + f / C.LINE_MW)) % 1, q = along(pts, w > 0 ? t : 1 - t); g.moveTo(q.x + r, q.y); g.arc(q.x, q.y, r, 0, 7); } g.fill();
        });
        if (mode !== 'demo') { s.places.forEach(function (p) { badge(p, o); }); over(); }
        sparks = sparks.filter(function (e) { e.t += dt * 1.6; if (e.t >= 1) return false; g.strokeStyle = 'rgba(255,214,90,' + (1 - e.t) + ')'; g.lineWidth = 0.8 * u * (1 - e.t); g.beginPath(); g.ellipse(e.x, e.y, (3 + 9 * e.t) * u, (1.7 + 5 * e.t) * u, 0, 0, 7); g.stroke(); return true; });
    }
    function pop(t) { return t < 0.6 ? 0.3 + 0.82 * Math.sin(t / 0.6 * Math.PI / 2) : 1.12 - 0.12 * (t - 0.6) / 0.4; }
    function linked(id) { return s.lines.some(function (l) { return l.a === id || l.b === id; }); }
    /** Vòng nhỏ trên mỗi khu: phần điện đang nhận; trên pin và hồ: phần còn trữ. */
    function badge(p, o) {
        var u = V.u, q = P(p), kind = s.put[p.id], r = Math.max(10, Math.min(15, 2.5 * u)), y; if (C.isUse(p)) {
            y = q.y + (A.HOOK[p.is][1] - 1) * u - r; var ok = o.ratio[p.id], hope = linked(p.id), c = ok >= 1 && hope ? '#129079' : '#d93a5e', need = C.need(p, o.h, s.grow) > 0.01;
            g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(38,36,79,.16)'; g.lineWidth = r * 0.26; g.beginPath(); g.arc(q.x, y, r * 0.78, 0, 7); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(q.x, y, r * 0.78, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (hope ? (need ? ok : 1) : 0)); g.stroke();
            if (!hope) { r *= 1 + Math.sin(time * 4) * 0.06; } g.fillStyle = !hope ? '#8c8ba6' : c; g.save(); g.translate(q.x, y); g.scale(r / 10, r / 10); g.beginPath(); g.moveTo(1.2, -5); g.lineTo(-3.2, 1); g.lineTo(-0.3, 1); g.lineTo(-1.2, 5); g.lineTo(3.2, -1.1); g.lineTo(0.3, -1.1); g.closePath(); g.fill(); g.restore();
        } else if (kind === 'bat' || kind === 'hydro') { var full = (o.store[p.id] || 0) / C.KIT[kind].mwh, w = 11 * u; y = q.y + 6.6 * u; g.fillStyle = 'rgba(38,36,79,.88)'; g.beginPath(); g.roundRect(q.x - w / 2 - 2, y - 2, w + 4, 1.7 * u + 4, 5); g.fill(); g.fillStyle = kind === 'bat' ? '#4fe0b8' : '#6cc4ff'; g.beginPath(); g.roundRect(q.x - w / 2, y, Math.max(1.5, w * full), 1.7 * u, 3); g.fill(); }
        else if (kind === 'wind' && o.wind * (p.k || 1) >= 25) { g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x, q.y - 9 * u, r, 0, 7); g.fill(); g.fillStyle = '#d93a5e'; g.fillRect(q.x - r * 0.4, q.y - 9 * u - r * 0.4, r * 0.8, r * 0.8); }
    }
    /** Lớp chỉ dẫn: dây đang kéo, tầm với, bàn tay chỉ đường. */
    function over() {
        var u = V.u; if (drag && drag.moved) {
            var a = P(drag.p), hit = at(drag.x, drag.y), why = hit && hit !== drag.p ? C.whyNot(s, drag.p.id, hit.id) : '', b = hit && hit !== drag.p ? P(hit) : { x: drag.x, y: drag.y }, bad = !!why && why !== 'have';
            g.strokeStyle = 'rgba(47,125,224,.5)'; g.lineWidth = 2; g.setLineDash([7, 7]); g.beginPath(); g.ellipse(a.x, a.y, C.REACH * V.sx, C.REACH * V.sy, 0, 0, 7); g.stroke(); g.setLineDash([]);
            g.strokeStyle = bad ? '#d93a5e' : '#ffc52e'; g.lineWidth = Math.max(4, u); g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y - 4 * u); g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 2 * u, b.x, b.y - (hit ? 4 * u : 0)); g.stroke(); if (hit && hit !== drag.p) { g.lineWidth = 3; g.beginPath(); g.ellipse(b.x, b.y, 9 * u, 5.2 * u, 0, 0, 7); g.stroke(); }
        }
        if (asked && asked.at) { var z = P(C.find(s, asked.at)), e0 = time * 0.9 % 1; g.strokeStyle = 'rgba(255,181,31,' + (1 - e0) + ')'; g.lineWidth = 0.9 * u; g.beginPath(); g.ellipse(z.x, z.y, (7.4 + 4 * e0) * u, (4.2 + 2.4 * e0) * u, 0, 0, 7); g.stroke(); }
        if (asked && asked.from && !drag) { var p = P(C.find(s, asked.from)), q = P(C.find(s, asked.to)), t = (time * 0.55) % 1.3, e = Math.min(1, t), k = e * e * (3 - 2 * e), x = p.x + (q.x - p.x) * k, y = p.y + (q.y - p.y) * k; g.globalAlpha = 0.9; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y - 3 * u); g.lineTo(x, y - 3 * u); g.stroke(); g.strokeStyle = '#ffb51f'; g.lineWidth = 0.9 * u; g.stroke(); g.globalAlpha = t > 1 ? Math.max(0, (1.3 - t) / 0.3) : 1; hand(x, y - 2 * u); g.globalAlpha = 1; }
    }
    function hand(x, y) { var k = Math.max(1, V.u / 4); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#fff'; g.strokeStyle = '#26244f'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-3, 2); g.lineTo(-3, -2); g.quadraticCurveTo(0, -5, 3, -2); g.lineTo(3, 10); g.lineTo(11, 12); g.quadraticCurveTo(14, 13, 13, 17); g.lineTo(11, 26); g.lineTo(-1, 26); g.lineTo(-9, 16); g.quadraticCurveTo(-8, 12, -3, 15); g.closePath(); g.fill(); g.stroke(); g.restore(); }

    // ─── Biểu đồ dự báo ──────────────────────────────────────────────────────
    var past = [];
    function chart() {
        var c = $('chart'), q = c.getContext('2d'), d = V.dpr, W = c.width / d, H = c.height / d, list = past.concat(cast.list), top = 1, i, tall = H - 15; if (!W) return; q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, W, H);
        list.forEach(function (o) { top = Math.max(top, o.need, Math.min(o.need * 1.6, o.got + o.charge + o.spare)); }); top *= 1.12; function X0(i) { return i / C.STEPS * W; } function Y0(v) { return tall - Math.min(v, top) / top * (tall - 3); }
        q.fillStyle = '#eceffc'; q.fillRect(X0(52), 0, W, tall); q.fillRect(0, 0, X0(3), tall); // 18 giờ tới 5 giờ 30: trời tối
        var w = W / C.STEPS + 0.6; list.forEach(function (o, i) { var y = 0, x = X0(i); C.ORDER.forEach(function (k) { var v = Math.max(0, o.by[k] - (k === 'sun' || k === 'wind' ? o.charge * o.by[k] / Math.max(0.001, o.by.sun + o.by.wind) : 0)); if (v > 0.01) { q.fillStyle = HUE[k]; q.fillRect(x, Y0(y + v), w, Y0(y) - Y0(y + v) + 0.4); y += v; } }); if (o.charge > 0.02) { q.fillStyle = 'rgba(30,166,141,.35)'; q.fillRect(x, Y0(y + o.charge), w, Y0(y) - Y0(y + o.charge)); } if (o.need - o.got > 0.02) { q.fillStyle = i % 2 ? '#d93a5e' : '#f0889e'; q.fillRect(x, Y0(o.need), w, Y0(o.got) - Y0(o.need)); } });
        q.strokeStyle = '#26244f'; q.lineWidth = 2; q.lineJoin = 'round'; q.beginPath(); list.forEach(function (o, i) { q.lineTo(X0(i + 0.5), Y0(o.need)); }); q.stroke();
        q.fillStyle = '#5b5a80'; q.font = '600 ' + (W > 280 ? 12 : 11) + 'px Jakarta, sans-serif'; q.textAlign = 'center'; [6, 12, 18, 24].forEach(function (h) { q.fillText(T(h + ' giờ', h % 24 + ':00'), Math.max(18, X0((h - 5) * 4)), H - 3); });
        i = phase === 'run' ? s.step + clk : peek + 0.5; q.strokeStyle = '#2f7de0'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(X0(i), 0); q.lineTo(X0(i), tall); q.stroke(); q.fillStyle = '#2f7de0'; q.beginPath(); q.arc(X0(i), 5, 5, 0, 7); q.fill();
        var bad = cast.list.filter(function (o) { return o.need - o.got > 0.03; }), say = $('say'), any = s.lines.length > 0; say.className = '';
        if (!any) say.textContent = T('Đường đậm: điện cần trong ngày', 'Dark line: power needed today'); else if (!bad.length) { say.className = 'ok'; say.textContent = T('Đủ điện cho cả ngày!', 'Enough power for the whole day!'); } else { say.className = 'bad'; say.textContent = T('Còn thiếu ', 'Short of power ') + spans(bad); }
        var o = now(), h = phase !== 'plan' ? o.h : C.hourOf(peek), sun = o.sun > 0.6 ? T('nắng', 'sunny') : o.sun > 0.12 ? T('nắng yếu', 'weak sun') : T('không nắng', 'no sun'); legend(); $('clock').textContent = clock(h); $('air').textContent = sun + ' · ' + T('gió ', 'wind ') + Math.round(o.wind) + ' m/s';
        var m = mode === 'town' ? s.calm / 100 : C.steady(phase === 'run' ? s.sum : cast.sum); if (phase === 'run' && mode !== 'town' && !s.sum.all) m = 1; $('meter').classList.toggle('low', m < (mode === 'town' ? 0.4 : 0.93)); $('meter').firstChild.style.width = m * 100 + '%';
    }
    function legend() { var l = $('legend'), used = C.ORDER.filter(function (k) { return Object.keys(s.put).some(function (id) { return s.put[id] === k; }); }).concat('need'), key = used.join(); if (l.key === key) return; l.key = key; l.textContent = ''; used.forEach(function (k) { var i = el('span', k === 'need' ? 'need' : '', k === 'need' ? T('Cần dùng', 'Needed') : tx(X.KIT[k])); i.style.setProperty('--c', HUE[k] || '#26244f'); l.appendChild(i); }); }
    function spans(bad) { var out = [], a = bad[0].h, b = a; bad.slice(1).concat([{ h: 99 }]).forEach(function (o) { if (o.h - b > 1.1) { out.push(clock(a) + '–' + clock(b + C.DT)); a = o.h; } b = o.h; }); return out.slice(0, 2).join(', ') + (out.length > 2 ? '…' : ''); }

    // ─── Khay đồ ─────────────────────────────────────────────────────────────
    function pic(name, w, h) { var c = el('canvas'), d = Math.min(2, window.devicePixelRatio || 1), q = c.getContext('2d'), z, u; c.width = w * d; c.height = h * d; q.scale(d, d); if (name === 'line' || name === 'pylon') { A.pylon(q, w / 2, h * 0.93, h / 8.4); return c; } if (name === 'mix') { A.draw(q, 'sun', w * 0.32, h * 0.72, h / 24, false); A.draw(q, 'wind', w * 0.74, h * 0.86, h / 27, false); A.blades(q, w * 0.74, h * 0.86, h / 27, 0.5); return c; } z = A.SIZE[name]; u = Math.min(w / (z[0] * 1.72), h / (z[1] + z[2] * 0.86)); if (name === 'wind') u = h / 25; A.draw(q, name, w / 2, name === 'wind' ? h * 0.9 : z[1] * u, u, false); if (name === 'wind') A.blades(q, w / 2, h * 0.9, u, 0.5); return c; }
    function tray() {
        var t = $('tray'), big = $('field').classList.contains('roomy'); t.textContent = '';
        C.ORDER.concat('line').forEach(function (k) {
            var has = s.inv[k] > 0, used = Object.keys(s.put).some(function (id) { return s.put[id] === k; }); if (!has && !used && k !== 'line') return;
            var b = el(k === 'line' ? 'div' : 'button', 'item' + (has ? '' : ' none') + (asked && asked.card === k ? ' call' : '')); b.appendChild(pic(k, big ? 80 : 46, big ? 70 : 42)); b.appendChild(el('span', '', tx(X.KIT[k]))); b.appendChild(el('em', '', s.inv[k])); b.dataset.kind = k; t.appendChild(b); if (k === 'line') return;
            b.setAttribute('aria-pressed', pick === k); b.setAttribute('aria-label', tx(X.KIT[k]) + ', ' + s.inv[k] + '. ' + tx(X.ABOUT[k]));
            b.onpointerdown = function (e) { b.setPointerCapture(e.pointerId); b.sx = e.clientX; b.sy = e.clientY; b.far = false; };
            b.onpointermove = function (e) { if (b.sx === undefined || !has) return; if (!b.far && Math.hypot(e.clientX - b.sx, e.clientY - b.sy) > 12) { b.far = true; pick = k; carry(k); mark(); } if (b.far) carryTo(e.clientX, e.clientY); };
            b.onpointerup = b.onpointercancel = function (e) { if (b.sx === undefined) return; b.sx = undefined; carry(null); if (!b.far) return; var p = e.type === 'pointerup' && at(e.clientX - V.ox, e.clientY - V.oy); if (p) place(p); else { pick = ''; mark(); } b.skip = true; };
            b.onclick = function () { if (b.skip) { b.skip = false; return; } closeAbout(); if (!has) { say(T('Món này đã đặt hết', 'All of these are placed')); return; } pick = pick === k ? '' : k; FX.sound('tap'); mark(); if (pick) say(tx(X.KIT[k]) + ' ' + C.KIT[k].mw + ' MW: ' + tx(X.ABOUT[k])); };
        });
    }
    function mark() { [].forEach.call($('tray').querySelectorAll('button.item'), function (b) { b.setAttribute('aria-pressed', b.dataset.kind === pick); }); }
    var dragged = null;
    function carry(k) { if (dragged) dragged.remove(); dragged = null; if (!k) return; dragged = pic(k, 96, 88); dragged.style.cssText = 'position:fixed;z-index:9;width:96px;height:88px;pointer-events:none;left:0;top:0'; document.body.appendChild(dragged); }
    function carryTo(x, y) { if (dragged) dragged.style.transform = 'translate(' + (x - 48) + 'px,' + (y - 74) + 'px)'; }

    // ─── Thao tác trên bản đồ ────────────────────────────────────────────────
    /** Công trình ở gần điểm chạm nhất; vùng chạm rộng ít nhất 26 điểm ảnh. */
    function at(x, y) { var best = null, r = Math.max(26, 10.5 * V.u); s.places.forEach(function (p) { var q = P(p), tall = C.isUse(p) || s.put[p.id] ? 3 * V.u : 0, d = Math.hypot(q.x - x, q.y - tall - y); if (d < r && (!best || d < best.d)) best = { p: p, d: d }; }); return best && best.p; }
    function wireAt(x, y) { var best = null; s.lines.forEach(function (l) { var pts = wire(l); for (var t = 0.08; t < 0.93; t += 0.03) { var q = along(pts, t), d = Math.hypot(q.x - x, q.y - y); if (d < 17 && (!best || d < best.d)) best = { l: l, d: d, x: q.x, y: q.y }; } }); return best; }
    view.addEventListener('pointerdown', function (e) { if (mode === 'demo' || !inRound || drag) return; view.setPointerCapture(e.pointerId); closeAbout(); var x = e.clientX - V.ox, y = e.clientY - V.oy; drag = { id: e.pointerId, p: at(x, y), sx: x, sy: y, x: x, y: y, moved: false }; });
    view.addEventListener('pointermove', function (e) { if (!drag || drag.id !== e.pointerId) return; drag.x = e.clientX - V.ox; drag.y = e.clientY - V.oy; if (!drag.moved && drag.p && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 12) { if (!C.isUse(drag.p) && !s.put[drag.p.id]) { say(tx(X.WHY.empty)); drag.p = null; return; } drag.moved = true; pick = ''; mark(); } });
    view.addEventListener('pointercancel', function () { drag = null; });
    view.addEventListener('pointerup', function (e) {
        if (!drag || drag.id !== e.pointerId) return; var d = drag; drag = null;
        if (d.moved) { var q = at(d.x, d.y); if (q && q !== d.p) join(d.p, q); return; }
        if (!d.p) { var w = wireAt(d.x, d.y); if (w) { aboutLine(w); return; } if (pick) { pick = ''; mark(); } return; }
        if (!C.isUse(d.p) && !s.put[d.p.id]) {
            if (pick) { place(d.p); return; } var fits = C.ORDER.filter(function (k) { return C.canPut(s, k, d.p.id); });
            if (fits.length === 1) { pick = fits[0]; place(d.p); } else say(tx(X.PAD[d.p.is])); return;
        }
        aboutPlace(d.p);
    });
    function place(p) {
        if (C.isUse(p) || s.put[p.id]) { pick = ''; mark(); return; }
        if (!C.put(s, pick, p.id)) { say(tx(X.PAD[p.is])); miss('place', 'tip-place', T('Nhìn dấu trên bãi: nắng, gió hay nước? Món nào hợp nhỉ?', 'Look at the sign on the ground: sun, wind or water? What fits?')); FX.shake($('tray')); return; }
        var q = P(p); meet({ sun: 'power-sun', wind: 'power-wind', hydro: 'power-hydro', bat: 'power-battery', gas: 'power-gas' }[pick]); grown[p.id] = 0; spark(q.x, q.y); FX.sound('drop'); pick = ''; changed(true);
    }
    function join(p, q) {
        var why = C.whyNot(s, p.id, q.id); if (why) { if (why === 'have') { aboutLine({ l: C.lineOf(s, p.id, q.id), x: (P(p).x + P(q).x) / 2, y: (P(p).y + P(q).y) / 2 }); return; } say(tx(X.WHY[why])); FX.sound('bad'); if (why === 'far') miss('far', 'tip-reach', T('Có khu nào nằm giữa hai chỗ này không nhỉ?', 'Is there a district between these two?')); if (why === 'none') miss('none', 'tip-lines', T('Có dây nào chở rất ít điện không? Gỡ thử xem.', 'Is there a line carrying very little? Try taking it back.')); return; }
        C.link(s, p.id, q.id); meet('power-line'); var b = P(q); spark(b.x, b.y); if (LightArt.night(hue) > 0.5) LightSound.lights(); FX.sound('good'); changed(true); if (coach) coach.good();
    }
    function spark(x, y) { sparks.push({ x: x, y: y, t: 0 }); }
    function changed(mine) { refresh(); if (inRound && mode !== 'demo') { if (mine || back.did) act(); back.did = false; keep(); } if (!cast.list.some(function (o) { return o.need - o.got > 0.03; }) && mine && s.lines.length) { FX.sound('win'); } tray(); step2(); $('bUndo').disabled = !s.log.length; $('bRun').classList.toggle('call', phase === 'plan' && ready()); watch(); }
    function ready() { return s.lines.length > 0 && !cast.list.some(function (o) { return o.need - o.got > 0.03; }); }
    function say(text) { var t = $('toast'); t.hidden = true; t.textContent = text; void t.offsetWidth; t.hidden = false; t.left = 2.6; }

    // ─── Ô thông tin ─────────────────────────────────────────────────────────
    function closeAbout() { bubble = null; $('about').hidden = true; }
    function about(x, y, fill, tag) { var a = $('about'); a.textContent = ''; fill(a); a.hidden = false; bubble = tag; var w = a.offsetWidth, h = a.offsetHeight, side = $('field').classList.contains('wide') ? $('panel').offsetWidth : 0, foot = side ? V.H : V.H - $('panel').offsetHeight; a.style.left = Math.max(side + 8, Math.min(V.W - w - 8, x - w / 2)) + 'px'; a.style.top = Math.max(60, y + h + 12 > foot ? y - h - 13 * V.u : y + 6) + 'px'; }
    function aboutPlace(p) {
        var q = P(p), o = now(), kind = s.put[p.id]; about(q.x, q.y + 6 * V.u, function (a) {
            if (!kind) { a.appendChild(el('b', '', tx(X.USE[p.is]))); a.appendChild(el('p', '', tx(X.WHEN[p.is]))); var n = C.need(p, o.h, s.grow); a.appendChild(el('p', 'num', T('Lúc này: nhận ', 'Right now: gets ') + mw(n * o.ratio[p.id]) + T(' / cần ', ' / needs ') + mw(n))); if (p.is === 'clinic' || p.is === 'home') meet('evening-peak'); return; }
            a.appendChild(el('b', '', tx(X.KIT[kind]) + ' · ' + C.KIT[kind].mw + ' MW')); a.appendChild(el('p', '', tx(X.ABOUT[kind]))); var m = o.make[p.id] || 0;
            a.appendChild(el('p', 'num', kind === 'bat' ? T('Đang trữ: ', 'Stored: ') + (o.store[p.id] || 0).toFixed(0) + ' / ' + C.KIT.bat.mwh + ' MWh' : (kind === 'wind' && o.wind * (p.k || 1) >= 25) ? T('Gió quá mạnh, tua-bin tạm dừng', 'Too windy, the turbine has stopped') : T('Lúc này: ', 'Right now: ') + mw(Math.max(0, m)) + (kind === 'hydro' ? T(', hồ còn ', ', lake ') + Math.round((o.store[p.id] || 0) / C.KIT.hydro.mwh * 100) + '%' : '')));
            a.appendChild(button('', T('Cất đi', 'Take back'), function () { C.take(s, p.id); closeAbout(); FX.sound('tap'); back.did = true; changed(); }));
        }, { id: p.id });
    }
    function aboutLine(w) { var f = Math.abs(now().flow[s.lines.indexOf(w.l)] || 0); about(w.x, w.y, function (a) { a.appendChild(el('b', '', T('Đường dây', 'Power line'))); a.appendChild(el('p', 'num', T('Đang chở ', 'Carrying ') + mw(f) + ' / ' + C.LINE_MW + ' MW')); if (f > C.LINE_MW - 0.02) a.appendChild(el('p', '', T('Dây đã đầy, không chở thêm được.', 'This line is full.'))); a.appendChild(button('', T('Gỡ dây', 'Take the line back'), function () { C.cut(s, w.l.a, w.l.b); closeAbout(); FX.sound('tap'); back.did = true; changed(); })); }, { line: w.l }); }

    // ─── Chỉ dẫn mấy màn đầu, và Chip gợi ý khi kẹt ──────────────────────────
    function tip(text) { var t = $('tip'); if (!text || (coach && coach.showing())) { t.hidden = true; return; } if (t.lastChild.textContent === text && !t.hidden) return; t.hidden = true; t.lastChild.textContent = text; void t.offsetWidth; t.hidden = false; }
    /** Bước tiếp theo ở màn dạy: đặt nguồn, kéo dây, xem biểu đồ, chạy ngày. */
    function step2() {
        asked = null; if (!teach || mode !== 'city') { tip(''); return; } if (phase === 'run') { tip(''); return; }
        var w = C.hint(s); if (w && w.put) { asked = { card: w.kind, at: w.put }; tip(tx(X.TEACH.put)); } else if (w && w.link) { asked = { from: w.link[0], to: w.link[1] }; tip(tx(C.isUse(C.find(s, w.link[0])) && C.isUse(C.find(s, w.link[1])) ? X.TEACH.chain : X.TEACH.link)); } else if (ready()) tip(tx(X.TEACH.run)); else tip('');
        [].forEach.call($('tray').querySelectorAll('.item'), function (b) { b.classList.toggle('call', !!asked && asked.card === b.dataset.kind); });
    }
    var coach = window.ChipCoach ? ChipCoach({ game: 'light-city', notes: N.tips, slot: $('slot'), quiet: function () { return paused || !inRound || !$('veil').hidden || !!teach; }, onShow: function () { $('tip').hidden = true; }, onBook: function () { pause(); book(pause2, 'tips'); } }) : null;
    function miss(kind, note, text) { if (coach && !teach && coach.miss(kind, { note: note, say: function () { return text; } })) $('toast').hidden = true; }
    /** Đứng yên lâu mà vẫn thiếu điện: Chip gợi theo đúng chỗ đang thiếu. */
    function watch() {
        if (!coach || teach || phase === 'run' || !inRound) return; coach.still(); if (ready()) return; var bad = cast.list.filter(function (o) { return o.need - o.got > 0.03; }), dusk = bad.filter(function (o) { return o.h >= 17.5; }).length, full = cast.list.some(function (o) { return o.need - o.got > 0.03 && o.flow.some(function (f) { return Math.abs(f) > C.LINE_MW - 0.02; }); });
        coach.wait('gap', s.lines.length ? 25 : 45, full ? { note: 'tip-full-line', say: function () { return T('Có dây màu cam kìa. Điện còn lối nào khác để đi không?', 'I see an orange line. Is there another way for the power to go?'); } } : dusk > bad.length / 2 ? { note: 'tip-evening', say: function (n) { return n % 2 ? T('Điện thừa buổi trưa có cất được ở đâu không nhỉ?', 'Could the spare power at noon be kept somewhere?') : T('Hết nắng rồi thì buổi tối trông vào nguồn nào nhỉ?', 'After sunset, what can the evening run on?'); } } : { note: 'tip-reach', say: function () { return T('Khu nào chưa nhận đủ điện? Thử vuốt biểu đồ tới giờ màu đỏ.', 'Which district is short? Slide the chart to a red hour.'); } });
    }
    function hint() {
        if (!inRound || phase === 'run') return; var w = C.hint(s); FX.sound('tap'); hints++; closeAbout(); if (mode === 'town' || !w) { say(ready() ? tx(X.TEACH.run) : tx(X.TEACH.peek)); return; }
        asked = w.put ? { card: w.kind, at: w.put } : w.link ? { from: w.link[0], to: w.link[1] } : null; asked && (asked.left = 6); tray();
        if (w.put) say(tx(X.TEACH.put)); else if (w.link) say(tx(X.TEACH.link)); else if (w.take) { say(T('Thử cất nguồn này đi rồi đặt cách khác.', 'Try taking this source back.')); aboutPlace(C.find(s, w.take)); } else say(T('Có một dây chưa cần tới. Gỡ nó để dùng chỗ khác.', 'One line is not needed. Take it back.'));
    }

    // ─── Lượt chơi ───────────────────────────────────────────────────────────
    function open(state, kind) { s = state; mode = kind; phase = 'plan'; past = []; peek = NOON; pick = ''; clk = 0; speed = 1; drag = null; asked = null; lit = {}; grown = {}; hints = 0; fresh = []; paused = false; closeAbout(); $('toast').hidden = true; $('tip').hidden = true; refresh(); }
    function bars(on) { $('top').hidden = $('panel').hidden = !on; }
    /** Mở mới thì vào lượt ngay; mở lại việc đang dở thì lượt bắt đầu ở thao tác đầu tiên. */
    function begin(again) { leave(); inRound = true; waiting = true; if (!again) act(); }
    function act() { if (!waiting) return; waiting = false; kept.plays++; G9K.roundStart(); }
    function leave() { if (inRound && !waiting) G9K.roundEnd(); inRound = waiting = false; }
    function city(n, stay, back) {
        var was = stay && s && mode === 'city' && s.level.n === n ? s : null; begin(!!back); open(back || C.create(C.LEVELS[n]), 'city');
        if (was) { Object.keys(was.put).forEach(function (id) { C.put(s, was.put[id], id); }); was.lines.forEach(function (l) { C.link(s, l.a, l.b); }); refresh(); }
        teach = n < 3 && !kept.stars[n] ? { n: n } : null; closeVeil(); bars(true); $('name').textContent = (n + 1) + '. ' + tx(X.LEVELS[n]); tray(); layout(); buttons(); changed();
        var w = s.level.weather; if (!teach) say(tx(X.SKY[w.sky]) + ', ' + tx(X.WIND[w.wind])); if (n === 1) meet('evening-peak');
    }
    function town(back) { back = back && back.gifts ? back : null; begin(!!back); open(back || C.startTown(C.dayOf(Date.now())), 'town'); teach = null; closeVeil(); bars(true); tray(); layout(); morning(); }
    /** Trở lại việc đang dở. */
    function carryOn(which) { var was = C.resume(which === 'town' ? kept.run : kept.city); if (!was) { if (which === 'town') town(); else city(next()); return; } if (which === 'town') town(was); else city(was.level.n, false, was); }
    function morning() { phase = 'plan'; past = []; peek = NOON; clk = 0; refresh(); $('name').textContent = T('Ngày ', 'Day ') + (s.day + 1) + ' · ' + num(s.score) + T(' điểm', ' pts'); buttons(); changed(); var w = s.level.weather; say(tx(X.SKY[w.sky]) + ', ' + tx(X.WIND[w.wind])); }
    function buttons() { var r = $('bRun'); r.textContent = ''; var w = s.level.weather; $('brief').textContent = tx(X.SKY[w.sky]) + ', ' + tx(X.WIND[w.wind]) + '. ' + (mode === 'town' ? T('Thiếu điện thì độ vững của lưới giảm. Lưới còn vững thì thành phố còn lớn.', 'Shortages wear down the grid. While it holds, the city keeps growing.') : T('Ba sao: đủ điện cả ngày, không quá 100 g CO₂ mỗi kWh.', 'Three stars: power all day, at most 100 g CO₂ per kWh.')); if (phase === 'plan') { r.appendChild(icon(ICON.play)); r.lastChild.style.fill = 'currentColor'; r.appendChild(document.createTextNode(T('Chạy ngày', 'Run the day'))); } else r.textContent = speed === 1 ? T('Nhanh hơn', 'Faster') : T('Tốc độ thường', 'Normal speed'); $('bHint').disabled = phase === 'run'; }
    function run() {
        if (!inRound || paused) return; closeAbout(); if (phase === 'run') { speed = speed === 1 ? 3.5 : 1; buttons(); FX.sound('tap'); return; }
        if (!s.lines.length) { say(tx(X.TEACH.link)); FX.shake($('bRun')); return; } act(); phase = 'run'; C.wake(s); past = []; clk = 0; pick = ''; asked = null; C.step(s); past.push(s.now); refresh(); $('tip').hidden = true; if (coach) { coach.still(); coach.hide(); } $('bRun').classList.remove('call'); buttons(); mark(); FX.sound('tap');
    }
    function move(dt) {
        if (phase !== 'run') return; clk += dt * speed * C.STEPS / DAY_SEC; while (clk >= 1 && s.step < C.STEPS) { clk -= 1; var before = s.now; C.step(s); past.push(s.now); cast.list.shift(); if (s.now.wind >= 25 && Object.keys(s.put).some(function (id) { return s.put[id] === 'wind'; })) { if (before.wind < 25) say(T('Gió trên 25 m/s: tua-bin tạm dừng cho an toàn', 'Over 25 m/s: turbines stop to stay safe')); meet('storm-stop'); } if (before && before.h < 18.5 && s.now.h >= 18.5 && s.now.got > 0.5) LightSound.lights(); if (s.now.need - s.now.got > 0.05 && before.need - before.got <= 0.05) FX.sound('bad'); }
        if (s.step >= C.STEPS) { clk = 0; finish(); }
    }
    function kinds() { return C.ORDER.filter(function (k) { return s.sum.gen[k] > 0.1; }).length; }
    function finish() {
        phase = 'done'; if (kinds() > 1) meet('power-mix'); if (mode === 'town') { var alive = C.closeDay(s); if (alive) { evening(); return; } }
        var pts = mode === 'town' ? s.score : C.points(s.sum) + C.thrift(s), stars = C.stars(s.sum), n = s.level.n, days = s.day + 1, best, prev; inRound = false; G9K.roundEnd(pts); if (mode === 'town') kept.run = null; else kept.city = null; kept.now = null;
        if (mode === 'town') { prev = kept.town.best; best = Math.max(prev, pts); kept.town = { best: best, days: Math.max(kept.town.days, days) }; } else { prev = kept.best[n] || 0; best = Math.max(prev, pts); kept.best[n] = best; kept.stars[n] = Math.max(kept.stars[n] || 0, stars); } save();
        FX.sound(mode === 'town' || stars > 1 ? 'win' : 'good'); if (stars === 3 || (mode === 'town' && pts > prev)) FX.confetti();
        var show = function () { sheet(function (b) {
            if (mode === 'town') b.appendChild(el('h1', '', T('Thành phố sáng đèn ', 'The city shone for ') + days + T(' ngày', days > 1 ? ' days' : ' day'))); else { var st = el('div', 'big stars'); starRow(st, stars); b.appendChild(st); b.appendChild(el('h1', '', tx(X.END[stars]))); }
            var sc = el('div', 'score', num(pts)); b.appendChild(sc); var g3 = el('div', 'stats'); [[pct(C.steady(s.sum)), T('giờ có điện ổn định', 'of hours fully lit')], [Math.round(C.carbon(s.sum)) + ' g', T('CO₂ mỗi kWh', 'CO₂ per kWh')], mode === 'town' ? [num(best), T('điểm cao nhất', 'best score')] : ['+' + C.thrift(s), T('điểm đồ còn thừa', 'for spare pieces')]].forEach(function (r) { var d = el('div'); d.appendChild(el('b', '', r[0])); d.appendChild(document.createTextNode(r[1])); g3.appendChild(d); }); b.appendChild(g3);
            var next = mode === 'town' ? button('cta go', T('Xây lại từ đầu', 'Build again'), function () { town(); }) : stars && n < 11 ? button('cta go', T('Màn tiếp: ', 'Next: ') + tx(X.LEVELS[n + 1]), function () { city(n + 1); }) : stars === 3 ? button('cta go', T('Thành phố lớn dần', 'The growing city'), function () { carryOn('town'); }) : button('cta go', T('Sửa lại lưới điện', 'Improve the grid'), function () { city(n, true); }); b.appendChild(next);
            var two = el('div', 'two'); if (mode === 'city' && stars && !(stars === 3 && n === 11)) two.appendChild(button('plain', stars === 3 ? T('Chơi lại màn này', 'Play it again') : T('Sửa cho sáng hơn', 'Improve it'), function () { city(n, stars < 3); })); two.appendChild(button('plain', T('Sổ học tập', 'Notebook'), function () { book(show); })); two.appendChild(button('plain', T('Chọn thành phố', 'Choose a city'), levels)); two.appendChild(button('plain', T('Về đầu', 'Home'), home)); b.appendChild(two);
            var id = fresh[fresh.length - 1]; if (id) { b.appendChild(el('h2', '', T('Vừa ghi vào sổ', 'New in your notebook'))); b.appendChild(fact(id)); }
            Chip(function () { return b.isConnected; }, 'result', { el: b, score: pts, best: prev || null, isRecord: pts > prev, won: mode === 'town' || stars > 0, key: mode === 'town' ? 'town' : 'c' + n, say: mode === 'city' && stars < 3 ? function () { return advice(); } : undefined });
        }); };
        setTimeout(show, 650);
    }
    /** Một câu của Chip ở màn kết, nói đúng chỗ còn yếu. */
    function advice() { var d = s.sum.dark, worst = Object.keys(d).sort(function (a, b) { return d[b] - d[a]; })[0]; if (!worst) return T('Đủ điện rồi. Thử dùng ít điện khí hơn xem sao?', 'Enough power. Could you use less gas?'); return tx(X.USE[C.find(s, worst).is]) + T(' còn thiếu điện ', ' was short for ') + num(Math.ceil(d[worst])) + T(' giờ. Lúc đó còn nguồn nào giúp được nhỉ?', ' hours. What could help at that time?'); }
    function evening() {
        var o = C.offers(s), st = C.steady(s.sum); FX.sound(s.lost ? 'good' : 'win'); sheet(function (b) {
            b.appendChild(el('h1', '', T('Xong ngày ', 'Day ') + (s.day + 1) + (T('', ' is done')))); b.appendChild(el('p', 'sub', T('Có điện ổn định ', 'Fully lit ') + pct(st) + T(' số giờ. Độ vững của lưới: ', ' of the hours. Grid strength: ') + s.calm + '/100')); b.appendChild(el('p', 'sub', s.level.rest.length ? T('Ngày mai có thêm một khu mới. Chọn một món mang về:', 'A new district joins tomorrow. Choose one to take:') : T('Ngày mai các khu cần nhiều điện hơn. Chọn một món mang về:', 'Every district needs more tomorrow. Choose one to take:')));
            var row = el('div', 'gifts'); o.forEach(function (k) { var c = button('', '', function () { C.nextDay(s, k); var p = s.places[s.places.length - 1]; grown[p.id] = 0; closeVeil(); tray(); layout(); morning(); }); c.appendChild(pic(k, 82, 74)); c.appendChild(el('b', '', (k === 'line' ? '3 ' : '') + tx(X.KIT[k]))); c.appendChild(document.createTextNode(k === 'line' ? T('Nối thêm đường', 'More paths') : tx(X.ABOUT[k]))); row.appendChild(c); }); b.appendChild(row);
        });
    }

    // ─── Các trang ───────────────────────────────────────────────────────────
    function sheet(fill, cls) { var v = $('veil'), b = el('div', 'sheet'); v.textContent = ''; v.className = 'veil' + (cls ? ' ' + cls : ''); v.appendChild(b); v.hidden = false; b.tabIndex = -1; fill(b); b.focus({ preventScroll: true }); if (window.G9KChip) G9KChip.hide(); }
    function closeVeil() { $('veil').hidden = true; $('veil').textContent = ''; }
    function head(text, back) { var h = el('div', 'head'), r = button('round', '', back); h.appendChild(el('h1', '', text)); r.appendChild(icon(ICON.close)); r.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(r); return h; }
    function starRow(box, n) { for (var i = 0; i < 3; i++) { var v = icon(ICON.star); if (i < n) v.setAttribute('class', 'on'); box.appendChild(v); } box.setAttribute('role', 'img'); box.setAttribute('aria-label', n + T(' trên 3 sao', ' of 3 stars')); }
    function demo() { leave(); open(C.solve(C.LEVELS[11]), 'demo'); teach = null; phase = 'run'; C.step(s); while (s.step < 48) C.step(s); hue = s.now.h; bars(false); layout(); }
    function next() { for (var i = 0; i < 12; i++) if (!kept.stars[i]) return i; return 11; }
    function home() {
        demo(); sheet(function (b) {
            var h = el('div', 'hello'), p = el('span', 'pic'), w = el('div'), n = next(); h.appendChild(p); w.appendChild(el('h1', '', tx(X.TITLE))); w.appendChild(el('p', 'sub', T('Đặt nguồn điện, kéo dây, giữ đèn sáng đủ 24 giờ.', 'Place power sources, draw lines, keep the lights on for 24 hours.'))); h.appendChild(w); b.appendChild(h); Chip(function () { return p.isConnected; }, 'loading', p);
            var on = kept.now, c = button('cta', kept.plays ? T('Chơi tiếp', 'Continue') : T('Bắt đầu', 'Start'), function () { if (on) carryOn(on); else city(n); }); if (on === 'city') n = kept.city.n; c.appendChild(el('small', '', on === 'town' ? T('Thành phố lớn dần, ngày ', 'The growing city, day ') + (kept.run.gifts.length + 1) : (n + 1) + '. ' + tx(X.LEVELS[n]))); b.appendChild(c);
            var t = el('div', 'two'); t.appendChild(button('plain', T('Chọn thành phố', 'Choose a city'), levels)); t.appendChild(button('plain', T('Thành phố lớn dần', 'The growing city'), function () { carryOn('town'); })); b.appendChild(t); b.appendChild(button('plain wide', T('Sổ học tập', 'Notebook'), function () { book(home); }));
            if (kept.town.best) b.appendChild(el('p', 'fine', T('Thành phố lớn dần: cao nhất ', 'The growing city: best ') + num(kept.town.best) + T(' điểm, ', ' points, ') + kept.town.days + T(' ngày', ' days')));
        }, 'home');
    }
    function levels() { if (mode !== 'demo') demo(); sheet(function (b) { b.appendChild(head(T('Mười hai thành phố', 'Twelve cities'), home)); var l = el('div', 'list'), n = next(); C.LEVELS.forEach(function (lv, i) { var c = button(kept.stars[i] ? 'lit' : '', i + 1, function () { city(i); }), r = el('div', 'stars'); c.setAttribute('aria-label', (i + 1) + '. ' + tx(X.LEVELS[i]) + ', ' + (kept.stars[i] || 0) + T(' sao', ' stars')); starRow(r, kept.stars[i] || 0); c.appendChild(r); c.disabled = i > n + 1; l.appendChild(c); }); b.appendChild(l); b.appendChild(el('p', 'fine', T('Ba sao: đủ điện cả ngày và không quá 100 g CO₂ mỗi kWh. Đồ còn thừa được thêm điểm.', 'Three stars: power all day and at most 100 g CO₂ per kWh. Spare pieces give extra points.'))); }); }
    function fact(id) { var n = N.found[id], d = el('div', 'fact'), q = el('div'); d.appendChild(pic(n.art, 74, 68)); q.appendChild(el('b', '', tx(n.title))); q.appendChild(el('p', '', tx(n.text))); d.appendChild(q); return d; }
    function book(back, tab) {
        sheet(function (b) {
            b.appendChild(head(T('Sổ học tập', 'Notebook'), back)); var area = el('div'), two = el('div', 'two'), t1 = button('plain', T('Nguồn điện', 'Power'), function () { draw('found'); }), t2 = button('plain', T('Chip mách', 'Chip’s tips'), function () { draw('tips'); }); if (coach) { two.appendChild(t1); two.appendChild(t2); b.appendChild(two); } b.appendChild(area);
            function draw(w) { t1.setAttribute('aria-pressed', w === 'found'); t2.setAttribute('aria-pressed', w === 'tips'); area.textContent = ''; if (w === 'tips') { coach.list(area); if (!area.childNodes.length) area.appendChild(el('p', 'sub', T('Khi bạn kẹt, Chip mách một câu và ghi lại ở đây.', 'When you are stuck, Chip gives a hint and keeps it here.'))); return; } var left = 0; Object.keys(N.found).forEach(function (id) { if (kept.met[id]) area.appendChild(fact(id)); else left++; }); if (left) area.appendChild(el('p', 'sub', T('Còn ' + left + ' trang trống. Chơi tiếp để ghi thêm.', left + ' pages are still empty. Play on to fill them.'))); area.appendChild(el('p', 'fine', tx(X.FINE))); }
            draw(tab || 'found');
        });
    }
    function pause() { if (!inRound || paused || !$('veil').hidden) return; paused = true; pause2(); }
    function pause2() {
        sheet(function (b) {
            b.appendChild(head(T('Tạm dừng', 'Paused'), resume)); b.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), resume)); var t = el('div', 'two');
            t.appendChild(button('plain', T('Sổ học tập', 'Notebook'), function () { book(pause2); })); t.appendChild(button('plain', T('Về đầu', 'Home'), home)); b.appendChild(t); if (coach) b.appendChild(coach.toggle('plain wide'));
            b.appendChild(button('plain wide', mode === 'city' ? T('Làm lại màn này', 'Start this city over') : T('Xây lại từ ngày 1', 'Build again from day 1'), function () { if (mode === 'city') city(s.level.n); else town(); }));
            if (C.reached(kept)) b.appendChild(button('plain wide b-restart', T('Chơi lại từ đầu', 'Start over'), sure)); if (G9K.canRestore()) b.appendChild(button('plain wide b-restore', T('Mở lại bản trước đó', 'Go back to the earlier save'), goBack));
        });
    }
    function sure() { sheet(function (b) { b.appendChild(head(T('Chơi lại từ đầu?', 'Start over?'), pause2)); b.appendChild(el('p', 'sub', T('Sao và thành phố đang xây sẽ về lúc đầu. Điểm cao nhất và sổ học tập ở lại. Lần chơi này được cất, bạn mở lại được.', 'Stars and cities being built go back to the start. Best scores and the notebook stay. This run is put aside and can be opened again.'))); b.appendChild(button('cta b-yes', T('Chơi lại từ đầu', 'Start over'), function () { leave(); kept = C.again(kept); save(true); home(); })); b.appendChild(button('plain wide', T('Giữ nguyên', 'Keep it as it is'), pause2)); }); }
    function goBack() { G9K.restore().then(function (old) { if (old) { leave(); kept = C.read(old); } home(); }); }
    function resume() { paused = false; closeVeil(); last = 0; }

    // ─── Vòng lặp ────────────────────────────────────────────────────────────
    function frame(t) {
        requestAnimationFrame(frame); if (document.hidden || !V) { last = 0; return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; if (last && t - last > 34) slowFor += dt; else slowFor = Math.max(0, slowFor - dt * 2); last = t; if (paused) return;
        if (slowFor > 1.5 && sharp > 1.25) { sharp = 1.25; slowFor = 0; layout(); } // máy không theo kịp: vẽ ít điểm ảnh hơn
        time += dt; if (mode === 'demo') { clk += dt * 3.4; while (clk > 1) { clk -= 1; if (s.step >= C.STEPS) C.wake(s); C.step(s); } } else if ($('veil').hidden) move(dt);
        var to = phase === 'plan' ? C.hourOf(peek) : (phase === 'done' ? 29 : (s.now || cast.list[0]).h + (phase === 'run' ? clk * C.DT : 0)); if (mode === 'demo') { hue = to; } else { var gap = to - hue; hue += Math.abs(gap) < 0.02 ? gap : gap * Math.min(1, dt * (phase === 'run' ? 9 : 7)); }
        paint(dt); if (mode !== 'demo' && (dirty || (phase === 'run' && time - drawn > gapSec))) { dirty = false; drawn = time; chart(); if (bubble && bubble.id && phase === 'run' && !$('about').hidden && s.step % 4 === 0 && s.places.some(function (p) { return p.id === bubble.id; })) aboutPlace(C.find(s, bubble.id)); }
        var o = $('toast'); if (!o.hidden && (o.left -= dt) <= 0) o.hidden = true; if (asked && asked.left && (asked.left -= dt) <= 0) { asked = null; tray(); }
        LightSound.mood(A.night(hue), !paused); LightSound.tick();
    }
    function fit() { if (!s) return; layout(); if (mode !== 'demo') { tray(); closeAbout(); } paint(0); }
    addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dirty = true; });
    document.addEventListener('visibilitychange', function () { if (document.hidden && phase === 'run' && mode !== 'demo') pause(); });
    var ch = $('chart'); function scrub(e) { var r = ch.getBoundingClientRect(), i = Math.max(0, Math.min(C.STEPS - 1, Math.floor((e.clientX - r.left) / r.width * C.STEPS))); if (phase === 'plan' && i !== peek) { peek = i; dirty = true; closeAbout(); } }
    ch.addEventListener('pointerdown', function (e) { ch.setPointerCapture(e.pointerId); ch.held = true; scrub(e); }); ch.addEventListener('pointermove', function (e) { if (ch.held) scrub(e); }); ch.addEventListener('pointerup', function () { ch.held = false; }); ch.addEventListener('pointercancel', function () { ch.held = false; });
    [['bPause', 'pause', T('Tạm dừng', 'Pause'), pause], ['bUndo', 'undo', T('Lùi một bước', 'Undo'), back], ['bHint', 'hint', T('Gợi ý', 'Hint'), hint]].forEach(function (r) { var b = $(r[0]); b.appendChild(icon(ICON[r[1]])); b.setAttribute('aria-label', r[2]); b.title = r[2]; b.onclick = r[3]; }); $('bRun').onclick = run;
    function back() { if (!inRound) return; closeAbout(); if (C.undo(s)) { FX.sound('tap'); back.did = true; changed(); } }
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (paused) resume(); else pause(); return; } if (!$('veil').hidden || !inRound || e.ctrlKey || e.metaKey || e.altKey) return; var key = e.key.toLowerCase();
        if (key === ' ') { if (e.target.tagName === 'BUTTON') e.target.blur(); e.preventDefault(); run(); } else if (key === 'z') back(); else if (key === 'h') hint(); else if (key === 'arrowleft' || key === 'arrowright') { if (phase === 'plan') { peek = Math.max(0, Math.min(C.STEPS - 1, peek + (key === 'arrowleft' ? -2 : 2))); dirty = true; e.preventDefault(); } } else if (/^[1-5]$/.test(key)) { var b = $('tray').querySelectorAll('button.item')[key - 1]; if (b) b.click(); }
    });
    addEventListener('keyup', function (e) { if (e.key === ' ' && $('veil').hidden && inRound) e.preventDefault(); });
    document.title = tx(X.TITLE); FX.soundButton($('soundSlot')); home(); requestAnimationFrame(frame); G9K.ready();
    /** Dùng trong test và khi chụp ảnh. */
    window.LightNow = { kept: function () { return kept; }, state: function () { return s; }, phase: function () { return phase; }, city: city, town: town, change: changed, book: function () { book(home); }, peek: function (i) { peek = i; dirty = true; }, spot: function (id) { var q = P(C.find(s, id)); return { x: q.x + V.ox, y: q.y + V.oy }; }, skip: function (n) { while (n-- > 0 && s.step < C.STEPS) { C.step(s); past.push(s.now); cast.list.shift(); } dirty = true; }, box: function () { return { u: V.u, sx: V.sx, sy: V.sy }; } };
});
