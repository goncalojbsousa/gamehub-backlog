/** Chip Chia Phần · the table and every food, painted by code on a canvas (docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md). Game9K's own drawings. */
(function (root) {
    'use strict';
    var INK = '#3a1f2b', TAU = Math.PI * 2;
    function noise(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
    function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    function oval(c, x, y, rx, ry, a, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); }
    function trace(c, p) { c.beginPath(); p.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); }
    function line(c, w, col, pts) { c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.stroke(); }
    /** Fills the outline again, a little smaller: a glaze, a crust, a rim. */
    function inner(c, p, k, col, dy) { c.save(); c.translate(0, dy || 0); c.scale(k, k); trace(c, p); c.restore(); c.fillStyle = col; c.fill(); }
    function sprinkle(c, n, seed, w, h, fn) { for (var i = 0; i < n; i++) fn((noise(seed + i * 3.1) * 2 - 1) * w, (noise(seed + i * 7.7 + 50) * 2 - 1) * h, noise(seed + i * 5.3 + 90), i); }

    /** side: colour of the thickness; top(c, outline): the picture, drawn around (0, 0), about 2 units across. */
    var FOOD = {
        pizza: { side: '#b8692c', top: function (c, p) {
            inner(c, p, 1, '#e8a04c'); inner(c, p, 0.97, '#f2b866'); inner(c, p, 0.86, '#d9482f'); inner(c, p, 0.84, '#ffd667');
            sprinkle(c, 46, 3, 0.72, 0.72, function (x, y, r) { if (Math.hypot(x, y) < 0.74) oval(c, x, y, 0.07 + r * 0.07, 0.04 + r * 0.05, r * 6, r > 0.5 ? '#ffe594' : '#fbc64a'); });
            [[0.36, 0.3], [-0.42, 0.22], [0.02, -0.46], [-0.18, 0.58], [0.58, -0.2], [-0.52, -0.32], [0.05, 0.05]].forEach(function (q) { dot(c, q[0], q[1], 0.145, '#b3281e'); dot(c, q[0] - 0.01, q[1] - 0.015, 0.125, '#ef5a43'); for (var k = 0; k < 5; k++) oval(c, q[0] + Math.cos(k * 1.257) * 0.066, q[1] + Math.sin(k * 1.257) * 0.066, 0.026, 0.017, k * 1.257, '#ffd58a'); });
            [[0.3, -0.12, 0.5], [-0.2, -0.16, 2.2], [0.3, 0.6, 1.2], [-0.62, -0.02, 0.2], [0.32, -0.62, 2.6], [-0.18, 0.3, 0.9]].forEach(function (q) { oval(c, q[0], q[1], 0.12, 0.055, q[2], '#2f8a45'); oval(c, q[0], q[1], 0.095, 0.036, q[2], '#5dbb5e'); });
        } },
        chung: { side: '#2f6b35', top: function (c, p) {
            inner(c, p, 1, '#4b9447'); inner(c, p, 0.96, '#67b055'); for (var i = -9; i < 10; i++) line(c, 0.012, i % 2 ? '#549e49' : '#86c872', [[-1, i * 0.105 - 0.18], [1, i * 0.105 + 0.12]]);
            c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(-0.9, -0.9); c.lineTo(0.1, -0.9); c.lineTo(-0.9, 0.2); c.fill();
            [-0.42, 0.42].forEach(function (v) { [[[v, -1], [v, 1]], [[-1, v], [1, v]]].forEach(function (q) { line(c, 0.075, '#8d6a2c', q); line(c, 0.052, '#eccb7b', q); line(c, 0.014, '#fff0bf', q.map(function (z) { return [z[0] - (z[0] === v ? 0.012 : 0), z[1] - (z[1] === v ? 0.012 : 0)]; })); }); });
            [[-0.42, -0.42], [0.42, 0.42], [-0.42, 0.42], [0.42, -0.42]].forEach(function (q) { dot(c, q[0], q[1], 0.062, '#8d6a2c'); dot(c, q[0], q[1], 0.045, '#f6dc97'); });
        } },
        choco: { side: '#3d1f17', top: function (c, p) {
            inner(c, p, 1, '#5b2f22'); for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) { var x = -1.08 + i * 0.36, y = -0.6 + j * 0.4; c.fillStyle = '#4a251b'; c.fillRect(x + 0.02, y + 0.02, 0.32, 0.36); c.fillStyle = '#7d4632'; c.fillRect(x + 0.045, y + 0.045, 0.27, 0.31); c.fillStyle = '#96583f'; c.fillRect(x + 0.045, y + 0.045, 0.27, 0.05); c.fillStyle = '#6b3a29'; c.fillRect(x + 0.09, y + 0.13, 0.18, 0.17); }
        } },
        loaf: { side: '#8f4f1f', top: function (c, p) {
            inner(c, p, 1, '#c97b33'); inner(c, p, 0.93, '#dd9a4a', -0.02); inner(c, p, 0.72, '#ebb468', -0.05);
            [-0.74, -0.37, 0, 0.37, 0.74].forEach(function (x) { c.save(); c.translate(x, -0.02); c.rotate(-0.5); oval(c, 0, 0, 0.075, 0.33, 0, '#a85f25'); oval(c, 0.012, 0, 0.055, 0.29, 0, '#fbe3b4'); c.restore(); });
            sprinkle(c, 34, 8, 1, 0.42, function (x, y, r) { oval(c, x, y, 0.022, 0.011, r * 6, '#fff1cd'); });
        } },
        cake: { side: '#d79a4a', top: function (c, p) {
            inner(c, p, 1, '#f3c877'); inner(c, p, 0.95, '#fff3dc'); inner(c, p, 0.88, '#fffaf0');
            for (var i = 0; i < 16; i++) { var t = i / 16 * TAU, x = Math.cos(t) * 0.93, y = Math.sin(t) * 0.6; dot(c, x, y, 0.085, '#f7b7c5'); dot(c, x - 0.012, y - 0.018, 0.058, '#ffdbe3'); }
            [[-0.45, -0.1], [0.42, 0.14], [0.05, -0.24], [-0.08, 0.26]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.fillStyle = '#d7263d'; c.beginPath(); c.moveTo(0, 0.15); c.bezierCurveTo(-0.2, 0, -0.13, -0.13, 0, -0.1); c.bezierCurveTo(0.13, -0.13, 0.2, 0, 0, 0.15); c.fill(); for (var k = 0; k < 6; k++) oval(c, (k % 3 - 1) * 0.055, k < 3 ? -0.025 : 0.045, 0.009, 0.014, 0, '#ffd98a'); oval(c, -0.045, -0.105, 0.06, 0.024, 0.4, '#4ba84a'); oval(c, 0.045, -0.105, 0.06, 0.024, -0.4, '#4ba84a'); c.restore(); });
            sprinkle(c, 30, 21, 0.72, 0.42, function (x, y, r, i) { oval(c, x, y, 0.032, 0.011, r * 6, ['#7cc6f0', '#ffcf4a', '#9ddc84', '#f58fb0'][i % 4]); });
        } },
        hexa: { side: '#a8691f', top: function (c, p) {
            inner(c, p, 1, '#d1903a'); inner(c, p, 0.93, '#efb95c'); inner(c, p, 0.66, '#d99b42'); inner(c, p, 0.62, '#f5c976');
            sprinkle(c, 90, 31, 0.95, 0.85, function (x, y, r) { oval(c, x, y, 0.034, 0.018, r * 6, r > 0.72 ? '#4a3426' : '#fff6dd'); });
        } },
        cheese: { side: '#d9912a', top: function (c, p) {
            inner(c, p, 1, '#f7b733'); inner(c, p, 0.95, '#ffd257', 0.01);
            [[-0.42, 0.44, 0.15], [0.16, 0.36, 0.2], [0.55, 0.5, 0.1], [-0.12, -0.22, 0.13], [0.12, -0.02, 0.07], [-0.66, 0.56, 0.06], [-0.1, 0.58, 0.07]].forEach(function (q) { dot(c, q[0], q[1], q[2], '#d9912a'); dot(c, q[0] + q[2] * 0.1, q[1] + q[2] * 0.16, q[2] * 0.82, '#eea834'); });
        } },
        melon: { side: '#1f6b3d', top: function (c, p) {
            function half(k, col) { c.fillStyle = col; c.beginPath(); c.moveTo(-1.12 * k, -0.51); c.lineTo(1.12 * k, -0.51); c.arc(0, -0.5, 1.12 * k, 0, Math.PI); c.closePath(); c.fill(); }
            inner(c, p, 1, '#2c8a4d'); half(0.95, '#7fcf78'); half(0.91, '#e9f7cf'); half(0.86, '#ff8d86'); half(0.82, '#f4495a'); half(0.5, '#fb6470');
            [[-0.6, -0.3], [-0.3, -0.34], [0, -0.28], [0.32, -0.34], [0.6, -0.28], [-0.45, 0], [-0.15, 0.02], [0.17, 0], [0.45, 0.02], [-0.22, 0.26], [0.1, 0.3], [0.3, 0.2]].forEach(function (q, i) { oval(c, q[0], q[1], 0.03, 0.052, q[0] * -0.6, '#2b1720'); oval(c, q[0] - 0.008, q[1] - 0.014, 0.009, 0.016, 0, '#8a6a76'); });
        } },
        heart: { side: '#a85a2a', top: function (c, p) { inner(c, p, 1, '#d98d4a'); inner(c, p, 0.94, '#e9a866'); inner(c, p, 0.8, '#ea4c6b'); inner(c, p, 0.75, '#fb7590', -0.02); sprinkle(c, 36, 41, 0.7, 0.6, function (x, y, r, i) { oval(c, x, y - 0.1, 0.04, 0.014, r * 6, ['#fff', '#ffe08a', '#c8f0ff'][i % 3]); }); oval(c, -0.44, -0.46, 0.16, 0.08, -0.6, 'rgba(255,255,255,.5)'); } },
        star: { side: '#a8691f', top: function (c, p) { inner(c, p, 1, '#d99a45'); inner(c, p, 0.93, '#efbb68'); inner(c, p, 0.74, '#fff'); inner(c, p, 0.7, '#9fdcf5'); for (var i = 0; i < 5; i++) { var t = i * TAU / 5 - Math.PI / 2; dot(c, Math.cos(t) * 0.52, Math.sin(t) * 0.52, 0.062, '#ffcf4a'); } dot(c, 0, 0, 0.13, '#ff9a4a'); dot(c, -0.02, -0.025, 0.09, '#ffc17d'); sprinkle(c, 24, 51, 0.5, 0.5, function (x, y, r) { if (Math.hypot(x, y) > 0.17 && Math.hypot(x, y) < 0.42) dot(c, x, y, 0.016, '#fff'); }); } },
        ell: { side: '#7b3f86', top: function (c, p) {
            inner(c, p, 1, '#c78be0'); c.save(); c.translate(-0.02, -0.02); trace(c, p); c.fillStyle = '#e3bdf4'; c.fill(); c.restore();
            c.save(); c.setLineDash([0.001, 0.135]); c.lineCap = 'round'; c.lineWidth = 0.1; c.strokeStyle = '#fff6e6'; c.save(); c.scale(0.9, 0.9); trace(c, p); c.restore(); c.stroke(); c.restore();
            [[-0.5, -0.55], [-0.5, 0], [-0.45, 0.5], [0.1, 0.5], [0.6, 0.5]].forEach(function (q) { for (var k = 0; k < 5; k++) dot(c, q[0] + Math.cos(k * 1.257 - 1.57) * 0.082, q[1] + Math.sin(k * 1.257 - 1.57) * 0.082, 0.062, '#fff'); dot(c, q[0], q[1], 0.052, '#ffc52e'); });
        } },
        egg: { side: '#c9c2b4', top: function (c, p) { inner(c, p, 1, '#e8dcc6'); inner(c, p, 0.96, '#fffdf6'); oval(c, -0.38, 0.4, 0.14, 0.05, 0.6, '#f1ebdd'); oval(c, 0.5, -0.4, 0.12, 0.04, 0.8, '#f1ebdd'); dot(c, 0.2, 0.12, 0.36, '#ee9417'); dot(c, 0.19, 0.1, 0.33, '#ffb72e'); oval(c, 0.09, -0.03, 0.1, 0.06, -0.6, 'rgba(255,255,255,.75)'); sprinkle(c, 18, 61, 0.6, 0.6, function (x, y) { dot(c, x, y, 0.013, '#4a3b34'); }); } },
    };

    function turned(p, a) { var s = Math.sin(a), k = Math.cos(a); return p.map(function (q) { return [q[0] * k - q[1] * s, q[0] * s + q[1] * k]; }); }
    /**
     * One piece on the table: pts in the food's own space, turned by a, moved by (dx, dy), size pixels to a unit.
     * glow: colour of a ring around it. The context is at the middle of the plate.
     */
    function piece(c, food, outline, pts, a, size, dx, dy, lift, glow) {
        var f = FOOD[food], q = turned(pts, a), deep = 0.085; c.save(); c.scale(size, size); c.translate(dx, dy);
        c.save(); c.translate(0.02, deep + 0.035 + lift * 0.6); trace(c, q); c.fillStyle = 'rgba(70,35,30,.22)'; c.fill(); c.restore(); c.translate(0, -lift);
        c.lineJoin = 'round'; if (glow) { trace(c, q); c.lineWidth = 0.15; c.strokeStyle = glow; c.stroke(); c.save(); c.translate(0, deep); trace(c, q); c.stroke(); c.restore(); }
        for (var i = 4; i >= 0; i--) { c.save(); c.translate(0, deep * i / 4); trace(c, q); if (i === 4) { c.lineWidth = 0.05; c.strokeStyle = INK; c.stroke(); } c.fillStyle = f.side; c.fill(); c.restore(); }
        trace(c, q); c.save(); c.clip(); c.rotate(a); f.top(c, outline); c.restore(); trace(c, q); c.lineWidth = 0.034; c.strokeStyle = INK; c.stroke(); c.restore();
    }

    /** The kitchen table seen from above: boards, a cloth with checks, a round wooden plate. */
    function table(c, W, H, x, y, r) {
        var i, k = Math.max(W, H) / 900, g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, '#f6cf97'); g.addColorStop(1, '#e2a765'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        var w = Math.max(74, 118 * k); for (i = 0; i * w < W; i++) { c.fillStyle = i % 2 ? 'rgba(160,92,40,.09)' : 'rgba(255,240,205,.12)'; c.fillRect(i * w, 0, w, H); c.fillStyle = 'rgba(130,70,30,.28)'; c.fillRect(i * w - 1, 0, 2, H); for (var j = 0; j < 7; j++) { var gx = i * w + w * (0.15 + noise(i * 9 + j) * 0.7), gy = noise(i * 5 + j * 3 + 2) * H; c.strokeStyle = 'rgba(150,85,38,.2)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(gx, gy); c.bezierCurveTo(gx + 7, gy + 50 * k, gx - 7, gy + 95 * k, gx, gy + 150 * k); c.stroke(); } }
        c.save(); c.translate(x, y); c.rotate(0.785); var s = r * 1.22, n = 10, z = 2 * s / n; c.fillStyle = 'rgba(80,40,25,.2)'; c.fillRect(-s + 5, -s + 9, 2 * s, 2 * s); c.fillStyle = '#fffaf0'; c.fillRect(-s, -s, 2 * s, 2 * s); c.fillStyle = 'rgba(226,76,86,.42)'; for (i = 0; i < n; i += 2) { c.fillRect(-s + i * z, -s, z, 2 * s); c.fillRect(-s, -s + i * z, 2 * s, z); } c.strokeStyle = 'rgba(180,50,65,.5)'; c.lineWidth = 2; c.strokeRect(-s, -s, 2 * s, 2 * s); c.restore();
        dot(c, x + r * 0.02, y + r * 0.06, r * 1.01, 'rgba(70,35,25,.3)'); dot(c, x, y, r, '#8f5a30'); dot(c, x, y - r * 0.012, r * 0.985, '#c98c50'); dot(c, x, y, r * 0.9, '#b87a40'); dot(c, x, y + r * 0.01, r * 0.885, '#dba468');
        for (i = 1; i < 6; i++) { c.strokeStyle = 'rgba(150,92,45,.24)'; c.lineWidth = Math.max(1, r * 0.008); c.beginPath(); c.ellipse(x + r * 0.05, y - r * 0.03, r * 0.15 * i, r * 0.14 * i, 0.5, 0, TAU); c.stroke(); }
    }
    var api = { FOOD: FOOD, INK: INK, turned: turned, piece: piece, table: table, noise: noise };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SliceArt = api;
})(this);
