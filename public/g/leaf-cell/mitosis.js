/** Chip Thăm Tế Bào Lá · dividing by hand: four short steps, no clock, no way to fail (docs/nghiep-vu/82-leaf-cell.md). */
(function () {
    'use strict';
    var ORDER = ['pro', 'meta', 'ana', 'telo', 'done'];
    // Five pairs, each pair with its own length and colour.
    var PAIRS = [['#e2574c', 1.15], ['#3f7fe0', 1], ['#2fa36b', 0.92], ['#e29a1c', 0.82], ['#8b5bd6', 0.72]];
    window.CellMitosis = function (canvas, still, onStep) {
        var c = canvas.getContext('2d'), W = 0, H = 0, dpr = 1, t = 0, step = 0, taps = 0, wait = 0, auto = false, sinceAuto = 0, part = 0, plate = 0, coil = 0, skin = 1, over = 0;
        var chr = [], bags = [];
        for (var i = 0; i < 10; i++) chr.push({ pair: PAIRS[i >> 1], u: 0, on: false, slot: i });
        function size() { var b = canvas.getBoundingClientRect(); if (!b.width) return; dpr = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; canvas.width = W * dpr; canvas.height = H * dpr; }
        function R() { return Math.min(W * 0.42, H * 0.4); }
        /** Where a chromosome waits, and its place in the middle row. */
        function home(o) { var i = o.slot, cols = 4, col = i % cols, row = i / cols | 0, gx = Math.max(50, R() * 0.44), gy = Math.max(50, R() * 0.5); return { x: W / 2 + (col - 1.5 + (row === 2 ? 1 : 0)) * gx, y: H / 2 + (row - 1) * gy, a: (i * 1.7) % 1.2 - 0.6 }; }
        function row(o) { var gap = gapY(); return { x: W / 2, y: H / 2 + (o.slot - 4.5) * gap }; }
        function gapY() { return Math.min(H * 0.078, 44); }
        function next() { step++; taps = 0; wait = 0; onStep(ORDER[step]); }
        function tap(x, y) {
            if (wait > 0 || step > 3) return false;
            var id = ORDER[step];
            if (id === 'pro') { taps++; if (taps >= 3) wait = 0.9; return true; }
            if (id === 'meta') {
                var best = null, near = 1e9; chr.forEach(function (o) { if (o.on) return; var h = home(o), d = x === undefined ? o.slot : Math.hypot(h.x - x, h.y - y); if (d < near) { near = d; best = o; } });
                if (!best || x !== undefined && near > 46) return false; best.on = true; if (chr.every(function (o) { return o.on; })) wait = 0.9; return true;
            }
            if (id === 'ana') { if (part === 0) { part = 0.001; wait = 1.7; return true; } return false; }
            taps++; for (var s = -1; s <= 1; s += 2) for (var k = 0; k < 3; k++) bags.push({ x: W / 2 + s * R() * 0.55, y: H / 2 + s * (taps - 0.5) / 5 * H * 0.4 + (k - 1) * 9, to: H / 2 + s * (taps - 0.6 + k * 0.2) / 5 * H * 0.42, u: -k * 0.12 });
            if (taps >= 5) wait = 1; return true;
        }
        function chromosome(o, x, y, a, half) {
            var L = Math.min(gapY() * 0.4, 17) * o.pair[1] + 3, w = Math.max(5.5, Math.min(9, L * 0.42)); c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round';
            var sides = half ? [half] : [-1, 1];
            [[w + 4, '#2c2350'], [w, o.pair[0]]].forEach(function (p) { c.lineWidth = p[0]; c.strokeStyle = p[1]; sides.forEach(function (s) { c.beginPath(); if (half) { c.moveTo(-s * L * 0.55, -L * 0.8); c.quadraticCurveTo(s * L * 0.25, 0, -s * L * 0.55, L * 0.8); } else { c.moveTo(s * w * 0.9, -L); c.quadraticCurveTo(s * w * 0.35, 0, s * w * 0.9, L); } c.stroke(); }); });
            if (o.slot % 2) { c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = w * 0.5; sides.forEach(function (s) { c.beginPath(); if (half) { c.moveTo(-s * L * 0.55, -L * 0.8); c.quadraticCurveTo(s * L * 0.25, 0, -s * L * 0.55, L * 0.8); } else { c.moveTo(s * w * 0.9, -L); c.quadraticCurveTo(s * w * 0.35, 0, s * w * 0.9, L); } c.stroke(); }); c.globalAlpha = 1; }
            c.beginPath(); c.arc(half ? half * L * 0.02 : 0, 0, w * 0.55, 0, 7); c.fillStyle = '#fff3c4'; c.fill(); c.restore();
        }
        function frame(dt) {
            if (!W) size(); if (!W) return; dt = Math.min(dt, 0.1); t += dt; var id = ORDER[step], quick = still ? 6 : 1;
            if (auto && step < 4 && !(wait > 0)) { sinceAuto += dt; if (sinceAuto > 0.3) { sinceAuto = 0; tap(); } }
            coil += ((step ? 1 : taps / 3) - coil) * Math.min(1, dt * 5); skin += ((step ? 0 : 1 - Math.max(0, taps - 1) / 2) - skin) * Math.min(1, dt * 4);
            chr.forEach(function (o) { if (o.on) o.u = Math.min(1, o.u + dt * 2.4 * quick); }); if (part > 0) part = Math.min(1, part + dt * 0.75 * quick);
            var aim = step > 3 ? 1 : taps / 5 * (id === 'telo' ? 1 : 0); plate += (aim - plate) * Math.min(1, dt * 4); if (step > 3) over = Math.min(1, over + dt * 1.3);
            if (wait > 0) { wait -= dt * quick; if (wait <= 0) { wait = 0; next(); id = ORDER[step]; } }
            c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
            var bw = W * 0.94, bh = H * 0.92, bx = (W - bw) / 2, by = (H - bh) / 2, br = Math.min(bw, bh) * 0.2, g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#c4e86f'); g.addColorStop(1, '#6fb045');
            c.beginPath(); c.roundRect(bx, by, bw, bh, br); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#3f7f31'; c.stroke();
            c.beginPath(); c.roundRect(bx + 8, by + 8, bw - 16, bh - 16, br - 6); g = c.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H / 2, Math.max(W, H) * 0.6); g.addColorStop(0, '#fffde8'); g.addColorStop(1, '#d5ea9f'); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = '#f1a93a'; c.stroke();
            [[0.1, 0.17], [0.9, 0.17], [0.1, 0.84], [0.9, 0.84]].forEach(function (p, i) { CellArt.put(c, 'chloroplast', W * p[0] + (i % 2 ? -8 : 8), H * p[1], Math.min(54, W * 0.14), i % 3 ? 0.5 : -0.5, dpr, { starch: 0.5 }); });
            // spindle
            var px = Math.min(W * 0.36, R() * 1.05), spin = step === 1 || step === 2 ? 1 : step === 0 ? Math.max(0, coil - 0.5) : Math.max(0, 1 - plate * 2);
            if (spin > 0.02) { c.globalAlpha = 0.65 * spin; c.strokeStyle = '#6f93b8'; c.lineWidth = 1.7; chr.forEach(function (o) { var q = row(o); [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(W / 2 + s * px, H / 2 + (o.slot - 4.5) * 5); c.quadraticCurveTo(W / 2 + s * px * 0.5, q.y, W / 2, q.y); c.stroke(); }); }); c.globalAlpha = 1; }
            if (skin > 0.02) { c.globalAlpha = skin; c.beginPath(); c.arc(W / 2, H / 2, R(), 0, 7); c.fillStyle = 'rgba(180,155,240,.45)'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#4b3499'; if (skin < 0.9) c.setLineDash([R() * 0.25, R() * 0.35 * (1 - skin)]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
            if (coil < 0.97) { c.globalAlpha = 1 - coil; c.lineCap = 'round'; c.lineWidth = 4; chr.forEach(function (o, i) { var h = home(o), s = R() * 0.2; c.strokeStyle = o.pair[0]; c.beginPath(); c.moveTo(h.x - s, h.y); c.bezierCurveTo(h.x - s * 0.4, h.y - s * 1.8, h.x, h.y + s * 1.8, h.x + s * 0.4, h.y); c.bezierCurveTo(h.x + s * 0.6, h.y - s * 1.3, h.x + s, h.y + s, h.x + s * 1.3, h.y + Math.sin(t + i) * 4); c.stroke(); }); c.globalAlpha = 1; }
            var pole = part * part * (3 - 2 * part), pack = step >= 3 ? Math.max(plate, over) : 0;
            c.globalAlpha = Math.max(0, coil * (1 - over));
            chr.forEach(function (o) {
                var h = home(o), q = row(o), u = o.u * o.u * (3 - 2 * o.u), x = h.x + (q.x - h.x) * u, y = h.y + (q.y - h.y) * u, a = h.a + (Math.PI / 2 - h.a) * u * 0; a = h.a * (1 - u);
                if (part > 0) { [-1, 1].forEach(function (s) { chromosome(o, W / 2 + s * pole * px * 0.78, H / 2 + (y - H / 2) * (1 - 0.45 * pole - 0.2 * pack), 0, s); }); return; }
                if (id === 'meta' && !o.on) { c.beginPath(); c.arc(x, y, 22 + (still ? 0 : 2 * Math.sin(t * 4 + o.slot)), 0, 7); c.fillStyle = 'rgba(255,214,80,.55)'; c.fill(); }
                chromosome(o, x, y, a, 0);
            }); c.globalAlpha = 1;
            if (step >= 3) {
                var len = plate * (bh - 14) / 2; if (len > 2) { c.lineCap = 'butt'; c.beginPath(); c.moveTo(W / 2, H / 2 - len); c.lineTo(W / 2, H / 2 + len); c.lineWidth = 15; c.strokeStyle = '#4f9a3a'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#b9e272'; c.stroke(); }
                bags = bags.filter(function (b) { b.u += dt * 2 * quick; if (b.u >= 1) return false; if (b.u > 0) CellArt.put(c, 'vesicle', b.x + (W / 2 - b.x) * b.u, b.y + (b.to - b.y) * b.u, 18, 0, dpr); return true; });
                var ne = Math.max(plate * 0.5, over); [-1, 1].forEach(function (s) { c.globalAlpha = over; CellArt.put(c, 'nucleus', W / 2 + s * px * 0.78, H / 2, Math.round(Math.min(R() * 1.05, W * 0.29)), 0, dpr); c.globalAlpha = ne * (1 - over); c.beginPath(); c.ellipse(W / 2 + s * px * 0.78, H / 2, R() * 0.4, R() * 0.56, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = '#4b3499'; c.stroke(); c.globalAlpha = 1; });
            }
        }
        size(); if (window.ResizeObserver) new ResizeObserver(size).observe(canvas);
        return { frame: frame, tap: tap, auto: function () { auto = true; sinceAuto = 1; }, step: function () { return ORDER[step]; }, left: function () { return ORDER[step] === 'meta' ? chr.filter(function (o) { return !o.on; }).length : 0; }, spots: function () { return chr.filter(function (o) { return !o.on; }).map(home); } };
    };
})();
