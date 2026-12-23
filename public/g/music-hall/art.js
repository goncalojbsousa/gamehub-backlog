/**
 * Chip Hoà Nhạc · every picture, drawn here (docs/nghiep-vu/107-chip-hoa-nhac.md). The look follows Vietnamese lacquer painting:
 * deep red, black, eggshell and gold dust. Chip and the family are Game9K's own drawings. Nothing is loaded from elsewhere.
 */
(function (root) {
    'use strict';
    var TAU = Math.PI * 2, INK = '#1e1b4b', GOLD = '#f6c453', EGG = '#fff3d6';
    var LANE = [['#ff7a5c', '#d8362b', '#7e1017'], ['#ffd873', '#efa51f', '#8a4c05'], ['#7be0bd', '#1f9f83', '#07503f'], ['#a9c0ff', '#4f74dd', '#1b2f7c']];
    var PLACE = {
        yard: { sky: ['#260b30', '#7c1c3c', '#ee7440'], far: '#5a1534', near: '#320b22', ground: ['#6b1a2c', '#22060f'], moon: '#ffe2a0', wood: ['#a32a22', '#5b0f13'] },
        rong: { sky: ['#0a1c38', '#1f4d68', '#f0a24c'], far: '#1b3f52', near: '#0e2434', ground: ['#35402f', '#0b1512'], moon: '#ffe9b8', wood: ['#8d5a26', '#472509'] },
        field: { sky: ['#07302f', '#17705d', '#f3cf67'], far: '#135a4c', near: '#0a3a33', ground: ['#3f8a45', '#0c2f22'], moon: '#fff2c2', wood: ['#6f7d2b', '#2e3a10'] },
        river: { sky: ['#122356', '#3a68b2', '#ffb870'], far: '#2c4f8c', near: '#12264f', ground: ['#3f74ad', '#0c1c40'], moon: '#ffe7b5', wood: ['#a4562a', '#532307'] },
        town: { sky: ['#32113f', '#a23b5d', '#ffb066'], far: '#6e2750', near: '#391233', ground: ['#8a4534', '#260d1c'], moon: '#ffe3a8', wood: ['#7b2f4a', '#3a0f24'] },
        lake: { sky: ['#081836', '#1f4e8c', '#a9d7da'], far: '#1c4273', near: '#0b2347', ground: ['#1f6277', '#061a30'], moon: '#fffbe6', wood: ['#3c5a86', '#14244b'] },
        hall: { sky: ['#1d0612', '#5d0d22', '#b7222f'], far: '#7c1523', near: '#2d0713', ground: ['#7a2a18', '#1d0508'], moon: '#ffdf94', wood: ['#a32a22', '#4d0a10'] },
    };
    function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    function ring(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry === undefined ? rx : ry, 0, 0, TAU); }
    function shape(c, pts) { c.beginPath(); pts.forEach(function (p, i) { if (!i) c.moveTo(p[0], p[1]); else if (p.length === 4) c.quadraticCurveTo(p[0], p[1], p[2], p[3]); else if (p.length === 6) c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); else c.lineTo(p[0], p[1]); }); c.closePath(); }
    function round(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function fall(c, y0, y1, cols) { var g = c.createLinearGradient(0, y0, 0, y1); cols.forEach(function (k, i) { g.addColorStop(i / (cols.length - 1), k); }); return g; }
    function glow(c, x, y, r, col, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }

    // ─── Places ───
    function cloud(c, x, y, s, flip) { // the curling clouds of carved wood and old prints
        c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.lineWidth = 2.4; c.lineCap = 'round'; c.strokeStyle = GOLD; c.beginPath();
        c.moveTo(-62, 10); c.quadraticCurveTo(-30, 14, -20, 2); c.bezierCurveTo(-34, -12, -12, -24, -4, -10); c.bezierCurveTo(-2, -2, -12, 0, -12, -7); c.moveTo(-4, -10); c.bezierCurveTo(2, -34, 34, -28, 28, -6); c.bezierCurveTo(24, 6, 8, 2, 14, -8); c.moveTo(28, -6); c.bezierCurveTo(44, -16, 58, 0, 46, 8); c.quadraticCurveTo(60, 12, 84, 8); c.moveTo(-40, 18); c.lineTo(52, 18); c.stroke(); c.restore();
    }
    function palm(c, x, y, h, lean, col) { c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = h * 0.05; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(lean * 0.2, -h * 0.5, lean, -h); c.stroke(); c.translate(lean, -h); for (var i = 0; i < 8; i++) { var a = -Math.PI * (i / 7), l = h * (0.42 + 0.06 * (i % 2)); shape(c, [[0, 0], [Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.72 - h * 0.06, Math.cos(a) * l, Math.sin(a) * l * 0.42 + h * 0.13], [Math.cos(a) * l * 0.5, Math.sin(a) * l * 0.5 + h * 0.03, 0, h * 0.035]]); c.fill(); } c.restore(); }
    function hills(c, W, y, amp, seed, col) { var r = rnd(seed), x = -40; c.fillStyle = col; c.beginPath(); c.moveTo(-40, y); while (x < W + 60) { var w = 70 + r() * 110, h = amp * (0.5 + r() * 0.7); c.quadraticCurveTo(x + w / 2, y - h * 2, x + w, y - amp * 0.12 * r()); x += w; } c.lineTo(W + 60, y + 30); c.lineTo(-40, y + 30); c.closePath(); c.fill(); }
    function roof(c, x, y, w, h, col, tile) { // a village hall roof, its corners turned up
        c.save(); c.translate(x, y); shape(c, [[-w * 0.3, -h], [w * 0.3, -h], [w * 0.36, -h * 0.35, w * 0.6, -h * 0.16], [w * 0.55, h * 0.06, w * 0.44, 0], [-w * 0.44, 0], [-w * 0.55, h * 0.06, -w * 0.6, -h * 0.16], [-w * 0.36, -h * 0.35, -w * 0.3, -h]]); c.fillStyle = col; c.fill(); c.strokeStyle = tile; c.lineWidth = Math.max(1, h * 0.02); c.globalAlpha = 0.55; for (var i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-w * (0.3 + 0.03 * i), -h + h * 0.165 * i); c.lineTo(w * (0.3 + 0.03 * i), -h + h * 0.165 * i); c.stroke(); } c.globalAlpha = 1; c.lineWidth = Math.max(1.5, h * 0.045); c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * 0.31, -h); c.quadraticCurveTo(-w * 0.34, -h * 1.12, -w * 0.29, -h * 1.17); c.moveTo(w * 0.31, -h); c.quadraticCurveTo(w * 0.34, -h * 1.12, w * 0.29, -h * 1.17); c.moveTo(-w * 0.31, -h); c.lineTo(w * 0.31, -h); c.stroke(); c.restore();
    }
    function hallHouse(c, x, y, w, p) { var h = w * 0.3, i; roof(c, x, y - h * 0.72, w, h, p.near, GOLD); c.fillStyle = p.near; c.fillRect(x - w * 0.42, y - h * 0.74, w * 0.84, h * 0.76); c.fillStyle = '#ffb347'; for (i = 0; i < 5; i++) { c.globalAlpha = 0.9 - Math.abs(i - 2) * 0.12; c.fillRect(x - w * 0.36 + i * w * 0.15, y - h * 0.62, w * 0.12, h * 0.5); } c.globalAlpha = 1; c.fillStyle = p.wood[0]; for (i = 0; i < 6; i++) c.fillRect(x - w * 0.385 + i * w * 0.15, y - h * 0.72, w * 0.022, h * 0.74); }
    function crane(c, x, y, s, up, col) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; shape(c, [[-34, 2], [-10, -4, 0, -2], [12, -8, 26, -14], [31, -17, 35, -14], [45, -13], [35, -11], [22, -6, 12, 4], [0, 10, -34, 2]]); c.fill(); shape(c, [[-8, -1], [-10, -22 * up, -30, -34 * up], [-4, -30 * up, 10, -1]]); c.fill(); shape(c, [[0, -1], [8, -24 * up, 0, -42 * up], [20, -28 * up, 14, 0]]); c.globalAlpha *= 0.8; c.fill(); c.restore(); }
    var SCENE = {
        yard: function (c, W, H, hy, u, p) { hills(c, W, hy - 6 * u, 26 * u, 5, p.far); hallHouse(c, W / 2, hy, Math.min(W * 0.96, 400 * u), p); palm(c, W * 0.03, hy + 6, 130 * u, 10 * u, p.near); palm(c, W * 0.98, hy + 6, 150 * u, -14 * u, p.near); },
        rong: function (c, W, H, hy, u, p) {
            hills(c, W, hy - 4 * u, 54 * u, 11, p.far); hills(c, W, hy, 26 * u, 3, p.near); [[W * 0.5 + 118 * u, 1], [W * 0.5 - 150 * u, 0.72]].forEach(function (q) { var x = q[0], k = u * q[1]; c.fillStyle = '#5b3312'; [-34, -12, 12, 34].forEach(function (d) { c.fillRect(x + d * k - 2 * k, hy - 26 * k, 4 * k, 28 * k); }); c.fillStyle = '#ffb14a'; c.fillRect(x - 38 * k, hy - 42 * k, 76 * k, 18 * k); c.fillStyle = '#3a2009'; c.fillRect(x - 42 * k, hy - 26 * k, 84 * k, 5 * k); shape(c, [[x - 48 * k, hy - 38 * k], [x - 34 * k, hy - 110 * k, x - 30 * k, hy - 164 * k], [x, hy - 154 * k, x + 30 * k, hy - 164 * k], [x + 34 * k, hy - 110 * k, x + 48 * k, hy - 38 * k]]); c.fillStyle = fall(c, hy - 164 * k, hy - 38 * k, ['#8d5a26', '#4a2a0c']); c.fill(); c.strokeStyle = 'rgba(255,214,140,.35)'; c.lineWidth = 1.3 * k; for (var i = 0; i < 7; i++) { c.beginPath(); c.moveTo(x - (31 + i * 2.4) * k, hy - (150 - i * 17) * k); c.lineTo(x + (31 + i * 2.4) * k, hy - (150 - i * 17) * k); c.stroke(); } });
            glow(c, W * 0.5 - 20 * u, hy + 8 * u, 120 * u, '#ff8a2b', 0.5);
        },
        field: function (c, W, H, hy, u, p) { hills(c, W, hy - 4 * u, 34 * u, 7, p.far); c.strokeStyle = p.near; c.lineCap = 'round'; var r = rnd(21); [[0.02, 1], [0.97, 1.1]].forEach(function (q) { for (var i = 0; i < 9; i++) { var x = W * q[0] + (r() - 0.5) * 34 * u, l = (r() - 0.5) * 50 * u, h = (95 + r() * 60) * u * q[1]; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(x, hy + 4); c.quadraticCurveTo(x, hy - h * 0.6, x + l, hy - h); c.stroke(); for (var k = 0; k < 5; k++) { c.fillStyle = p.near; ring(c, x + l * (0.5 + k * 0.12) + (r() - 0.5) * 26 * u, hy - h * (0.6 + k * 0.1), 12 * u, 3 * u); c.fill(); } } }); crane(c, W * 0.3, hy - 96 * u, 0.62 * u, 1, EGG); crane(c, W * 0.4, hy - 122 * u, 0.4 * u, -0.5, EGG); },
        river: function (c, W, H, hy, u, p) { hills(c, W, hy, 16 * u, 9, p.far); palm(c, W * 0.06, hy + 3, 150 * u, 26 * u, p.near); palm(c, W * 0.16, hy + 3, 112 * u, 12 * u, p.near); palm(c, W * 0.95, hy + 3, 165 * u, -30 * u, p.near); var x = W * 0.79; c.fillStyle = p.near; [-22, 0, 22].forEach(function (d) { c.fillRect(x + d * u, hy - 14 * u, 3 * u, 24 * u); }); c.fillRect(x - 28 * u, hy - 34 * u, 58 * u, 22 * u); c.fillStyle = '#ffc562'; c.fillRect(x - 12 * u, hy - 29 * u, 11 * u, 13 * u); shape(c, [[x - 36 * u, hy - 32 * u], [x + 1 * u, hy - 62 * u], [x + 38 * u, hy - 32 * u]]); c.fillStyle = '#6d3b22'; c.fill(); shape(c, [[W * 0.24, hy + 12 * u], [W * 0.24 + 30 * u, hy + 26 * u, W * 0.24 + 76 * u, hy + 10 * u], [W * 0.24 + 40 * u, hy + 16 * u, W * 0.24, hy + 12 * u]]); c.fillStyle = '#0a1838'; c.fill(); },
        town: function (c, W, H, hy, u, p) { hills(c, W, hy - 4 * u, 22 * u, 15, p.far); [[0.1, 120], [0.92, 140], [0.72, 84]].forEach(function (q) { roof(c, W * q[0], hy - 26 * u, q[1] * u, 34 * u, p.near, GOLD); c.fillStyle = p.near; c.fillRect(W * q[0] - q[1] * u * 0.38, hy - 28 * u, q[1] * u * 0.76, 30 * u); c.fillStyle = '#ffbe5c'; c.fillRect(W * q[0] - 8 * u, hy - 20 * u, 15 * u, 20 * u); }); palm(c, W * 0.3, hy + 4, 140 * u, 6 * u, p.near); palm(c, W * 0.37, hy + 4, 116 * u, -4 * u, p.near); horse(c, W * 0.55, hy + 2 * u, 0.62 * u); },
        lake: function (c, W, H, hy, u, p) { hills(c, W, hy - 2 * u, 40 * u, 13, p.far); hills(c, W, hy, 16 * u, 4, p.near); var x = W * 0.8; roof(c, x, hy - 30 * u, 92 * u, 28 * u, p.near, GOLD); roof(c, x, hy - 56 * u, 58 * u, 22 * u, p.near, GOLD); c.fillStyle = '#ffcf78'; c.fillRect(x - 28 * u, hy - 30 * u, 56 * u, 28 * u); c.fillStyle = p.near; [-32, -11, 9, 29].forEach(function (d) { c.fillRect(x + d * u, hy - 32 * u, 4 * u, 34 * u); }); crane(c, W * 0.2, hy - 92 * u, 0.55 * u, 1, EGG); crane(c, W * 0.1, hy - 68 * u, 0.4 * u, 0.4, EGG); },
        hall: function (c, W, H, hy, u, p) {
            glow(c, W / 2, hy - 60 * u, W * 0.6, '#ffb347', 0.4); hills(c, W, hy - 10 * u, 46 * u, 19, '#8d1c28'); c.strokeStyle = 'rgba(246,196,83,.5)'; c.lineWidth = 1.4 * u; for (var i = 0; i < 6; i++) { c.beginPath(); c.ellipse(W / 2, hy + 18 * u, W * (0.5 - i * 0.055), (62 - i * 8) * u, 0, Math.PI, 0); c.stroke(); }
            [0, 1].forEach(function (s) { c.save(); if (s) { c.translate(W, 0); c.scale(-1, 1); } var w = Math.min(W * 0.16, 130 * u); shape(c, [[0, 0], [w * 1.5, 0], [w * 1.2, hy * 0.5, w * 0.62, hy * 0.72], [w * 0.7, hy * 0.9, w * 0.86, hy + 20 * u], [0, hy + 20 * u]]); c.fillStyle = fall(c, 0, hy, ['#d12c35', '#7a0e1c']); c.fill(); c.strokeStyle = 'rgba(60,0,12,.5)'; c.lineWidth = 3 * u; for (var k = 1; k < 5; k++) { c.beginPath(); c.moveTo(w * 0.3 * k, 0); c.quadraticCurveTo(w * 0.24 * k, hy * 0.5, w * 0.12 * k, hy * 0.72); c.lineTo(w * 0.17 * k, hy + 18 * u); c.stroke(); } c.fillStyle = GOLD; round(c, -4, hy * 0.7, w * 0.7, 7 * u, 3); c.fill(); c.restore(); });
        },
    };
    function horse(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#17070f'; shape(c, [[-60, -74], [-30, -86, 6, -76], [26, -80, 38, -108], [40, -120, 50, -126], [54, -134], [58, -124], [74, -112, 80, -100], [78, -92, 68, -94], [58, -98, 54, -88], [50, -64, 34, -54], [36, -30, 34, 0], [26, 0], [24, -32, 18, -50], [-8, -42, -34, -50], [-40, -30, -36, 0], [-45, 0], [-50, -30, -54, -48], [-70, -60, -60, -74]]); c.fill(); shape(c, [[-60, -74], [-86, -66, -84, -26], [-72, -44, -56, -56]]); c.fill(); shape(c, [[14, -78], [24, -110, 48, -128], [34, -100, 34, -84]]); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 3.4; c.beginPath(); c.moveTo(60, -120); c.lineTo(56, -96); c.lineTo(76, -104); c.moveTo(56, -98); c.quadraticCurveTo(20, -70, -4, -80); c.stroke(); shape(c, [[-26, -84], [-6, -76, 12, -82], [14, -58], [-6, -52, -26, -60]]); c.fillStyle = '#c9302c'; c.fill(); c.lineWidth = 2.4; c.stroke(); c.restore(); }
    /** The whole picture behind a stage. hy: where the ground begins. */
    function backdrop(c, W, H, hy, place) {
        var p = PLACE[place], u = Math.max(0.55, Math.min(Math.max(W / 560, 0.7), hy / 250)), r = rnd(77), i; c.fillStyle = fall(c, 0, hy, p.sky); c.fillRect(0, 0, W, hy + 2);
        if (place !== 'hall') { var mx = W * (place === 'river' ? 0.5 : 0.7), my = hy * 0.4, mr = 34 * u; glow(c, mx, my, mr * 4.6, p.moon, 0.42); ring(c, mx, my, mr); c.fillStyle = p.moon; c.fill(); c.fillStyle = 'rgba(200,140,60,.2)'; ring(c, mx - mr * 0.3, my - mr * 0.2, mr * 0.22); c.fill(); ring(c, mx + mr * 0.3, my + mr * 0.3, mr * 0.3); c.fill(); c.globalAlpha = 0.5; cloud(c, W * 0.2, hy * 0.42, 0.8 * u); cloud(c, W * 0.86, hy * 0.58, 0.62 * u, true); c.globalAlpha = 1; }
        SCENE[place](c, W, H, hy, u, p);
        c.fillStyle = fall(c, hy, H, p.ground); c.fillRect(0, hy, W, H - hy); var water = place === 'river' || place === 'lake', row; 
        if (water) { c.fillStyle = p.moon; for (i = 0; i < 46; i++) { var y = hy + 4 + Math.pow(r(), 1.7) * (H - hy), k = (y - hy) / (H - hy); c.globalAlpha = 0.28 * (1 - k * 0.6); ring(c, W * (place === 'river' ? 0.5 : 0.7) + (r() - 0.5) * W * (0.12 + k * 0.8), y, (12 + r() * 40) * u * (0.6 + k), 1.5 * u * (0.7 + k)); c.fill(); } c.globalAlpha = 1; }
        else if (place !== 'field') { // scales, row over row, as on old tiles and robes
            c.strokeStyle = GOLD; c.lineWidth = 1.1; for (row = 0; row < 12; row++) { var yy = hy + (H - hy) * Math.pow((row + 1) / 12, 1.5), sw = (16 + row * 9) * u, sh = sw * (0.16 + row * 0.018); for (i = -Math.ceil(W / sw / 2) - 1; i <= W / sw / 2 + 1; i++) { var sx = W / 2 + (i + (row % 2) / 2) * sw; [1, 0.6].forEach(function (q) { c.globalAlpha = 0.15 * q; c.beginPath(); c.ellipse(sx, yy, sw * 0.5 * q, sh * q, 0, Math.PI, 0); c.stroke(); }); } } c.globalAlpha = 1;
        }
        if (place === 'lake') for (i = 0; i < 16; i++) { var lx = (i % 2 ? r() * 0.26 : 0.74 + r() * 0.26) * W, ly = hy + (0.1 + r() * 0.86) * (H - hy), q = (0.7 + (ly - hy) / (H - hy)) * u; ring(c, lx, ly, 30 * q, 10 * q); c.fillStyle = '#1b7a5f'; c.fill(); c.strokeStyle = 'rgba(190,240,190,.4)'; c.stroke(); if (i % 3 === 0) lotus(c, lx, ly - 8 * q, 13 * q); }
        if (place === 'field') for (i = 0; i < 260; i++) { var gy = hy + Math.pow(r(), 1.3) * (H - hy), gk = 0.5 + (gy - hy) / (H - hy), gx = r() * W; c.strokeStyle = r() > 0.4 ? '#8fcf5a' : '#e6d25c'; c.globalAlpha = 0.45; c.lineWidth = 1.6 * gk; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + 2, gy - 10 * gk * u, gx + 8 * gk, gy - 16 * gk * u); c.stroke(); } c.globalAlpha = 1;
        // gold dust, as in lacquer
        for (i = 0; i < 150; i++) { c.globalAlpha = 0.12 + r() * 0.4; c.fillStyle = r() > 0.25 ? '#ffdf8e' : EGG; var d = 0.5 + r() * r() * 1.8; c.fillRect(r() * W, r() * (r() > 0.4 ? hy : H), d, d); } c.globalAlpha = 1;
        var v = c.createRadialGradient(W / 2, H * 0.4, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(10,2,12,0)'); v.addColorStop(1, 'rgba(10,2,12,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    }
    function lotus(c, x, y, s) { [[-0.9, '#e86a93'], [0.9, '#e86a93'], [-0.45, '#f58fb0'], [0.45, '#f58fb0'], [0, '#ffc0d2']].forEach(function (q) { c.save(); c.translate(x, y); c.rotate(q[0]); shape(c, [[0, s * 0.4], [-s * 0.5, -s * 0.4, 0, -s * 1.2], [s * 0.5, -s * 0.4, 0, s * 0.4]]); c.fillStyle = q[1]; c.fill(); c.restore(); }); }

    // ─── Instruments, about 150 wide, their middle at 0,0. hit: 0–1 for each string just played. ───
    function line(c, w, col) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    function body(c, w) { c.lineWidth = w || 3.2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
    var INSTRUMENT = {
        drum: function (c, hit) {
            shape(c, [[-62, -22], [-30, -34, 0, -34], [30, -34, 62, -22], [62, 22], [30, 34, 0, 34], [-30, 34, -62, 22]]); c.fillStyle = fall(c, -34, 34, ['#e8483a', '#c22a26', '#7d1015']); c.fill(); body(c);
            c.save(); c.clip(); c.strokeStyle = GOLD; c.lineWidth = 2.6; for (var i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-62 + i * 15.5, -40); c.lineTo(-54 + i * 15.5, 40); c.moveTo(-54 + i * 15.5, -40); c.lineTo(-62 + i * 15.5, 40); c.stroke(); } c.fillStyle = '#8d161b'; c.fillRect(-12, -40, 24, 80); c.strokeStyle = GOLD; c.strokeRect(-12, -40, 24, 80); star(c, 0, 0, 8, GOLD); c.restore();
            [-1, 1].forEach(function (s, k) { var q = hit[k] || 0; ring(c, s * 62, 0, 9 + q * 3, 24 + q * 2); c.fillStyle = '#f7e2b5'; c.fill(); body(c); ring(c, s * 62, 0, 3.6, 10); c.fillStyle = '#e8bf7c'; c.fill(); });
        },
        trung: function (c, hit) {
            c.strokeStyle = '#6b3d14'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-70, 44); c.lineTo(-46, -40); c.moveTo(70, 44); c.lineTo(46, -40); c.stroke();
            for (var i = 0; i < 9; i++) { var w = 60 - i * 4.4, y = 34 - i * 8.8, q = hit[Math.min(3, Math.floor(i / 2.25))] || 0; c.save(); c.translate(q * 1.5 * Math.sin(i * 3), y); round(c, -w, -3.8, w * 2, 7.6, 3.8); c.fillStyle = q > 0.1 ? '#ffe39a' : i % 2 ? '#e2b45c' : '#d19d45'; c.fill(); body(c, 2); c.fillStyle = 'rgba(94,52,12,.65)'; c.fillRect(-w * 0.36, -3, 2, 6); c.fillRect(w * 0.4, -3, 2, 6); ring(c, w - 3, 0, 2.4, 3); c.fillStyle = '#5e340c'; c.fill(); c.restore(); }
            c.strokeStyle = '#b8322c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-40, 42); c.lineTo(-18, -42); c.moveTo(40, 42); c.lineTo(18, -42); c.stroke();
        },
        flute: function (c, hit) { round(c, -72, -6, 144, 12, 6); c.fillStyle = fall(c, -6, 6, ['#f0cf77', '#d5a03e', '#93611a']); c.fill(); body(c, 2.8); c.fillStyle = '#8e2420'; [-60, -8, 58].forEach(function (x) { c.fillRect(x, -6, 5, 12); }); ring(c, -44, -1, 4.4, 3); c.fillStyle = '#3a1c06'; c.fill(); for (var i = 0; i < 6; i++) { ring(c, 4 + i * 9, -1, 2.6); c.fillStyle = (hit[i >> 1] || 0) > 0.1 ? '#fff3c2' : '#3a1c06'; c.fill(); } c.strokeStyle = '#c9302c'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(66, 5); c.quadraticCurveTo(74, 18, 68, 26); c.stroke(); shape(c, [[63, 25], [73, 25], [75, 42], [61, 42]]); c.fillStyle = '#c9302c'; c.fill(); },
        zither: function (c, hit) {
            shape(c, [[-78, -8], [-20, -26, 58, -20], [78, -16], [80, 12], [40, 14, 0, 14], [-50, 14, -78, 10]]); c.fillStyle = fall(c, -24, 14, ['#c9773a', '#9a4c1d', '#5c270a']); c.fill(); body(c); c.save(); c.clip(); c.globalAlpha = 0.35; c.strokeStyle = '#ffd9a0'; c.lineWidth = 1.2; for (var g = 0; g < 4; g++) { c.beginPath(); c.moveTo(-80, 6 - g * 6); c.quadraticCurveTo(0, -12 - g * 6, 80, 8 - g * 6); c.stroke(); } c.restore();
            for (var i = 0; i < 6; i++) { var q = hit[Math.min(3, i * 0.7 | 0)] || 0, y0 = -3 + i * 2.6, y1 = -14 + i * 4.4; c.beginPath(); c.moveTo(-72, y0); c.quadraticCurveTo(0, y0 - 12 + q * 5, 72, y1); line(c, 1 + q, q > 0.1 ? '#fffbe0' : '#ffe9b0'); var x = -34 + i * 13; c.beginPath(); c.moveTo(x - 4, y0 + 2); c.lineTo(x, y0 - 9); c.lineTo(x + 4, y0 + 2); line(c, 2.6, EGG); } ring(c, 66, -2, 5); c.fillStyle = GOLD; c.fill();
            c.strokeStyle = '#5c270a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-58, 14); c.lineTo(-64, 40); c.moveTo(58, 14); c.lineTo(64, 40); c.stroke();
        },
        moon: function (c, hit) { // body in front, neck up to the left
            c.save(); c.rotate(0.62); round(c, -108, -5, 92, 10, 4); c.fillStyle = '#6b2a16'; c.fill(); body(c, 2.8); shape(c, [[-106, -5], [-122, -10, -128, -2], [-124, 8, -106, 5]]); c.fillStyle = '#8d3a1e'; c.fill(); body(c, 2.6); c.strokeStyle = EGG; c.lineWidth = 2.6; [-90, -76, -63, -51, -40].forEach(function (x) { c.beginPath(); c.moveTo(x, -8); c.lineTo(x, 8); c.stroke(); }); c.strokeStyle = '#e9d6a5'; c.lineWidth = 2; [-116, -110].forEach(function (x) { c.beginPath(); c.moveTo(x, -14); c.lineTo(x, 13); c.stroke(); }); c.restore();
            ring(c, 0, 0, 36); c.fillStyle = '#7a3418'; c.fill(); body(c); ring(c, 0, 0, 30); var g = c.createRadialGradient(-10, -12, 4, 0, 0, 32); g.addColorStop(0, '#ffe2a8'); g.addColorStop(1, '#e0a24e'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(122,52,24,.35)'; c.lineWidth = 1.2; ring(c, 0, 0, 23); c.stroke();
            c.save(); c.rotate(0.62); round(c, 12, -9, 6, 18, 2); c.fillStyle = '#5c200d'; c.fill(); [-2.6, 2.6].forEach(function (y, k) { var q = Math.max(hit[k * 2] || 0, hit[k * 2 + 1] || 0); c.beginPath(); c.moveTo(-106, y); c.quadraticCurveTo(-40, y + q * 5, 14, y); line(c, 1.3 + q, '#fffdf0'); }); c.restore();
        },
        gourd: function (c, hit) {
            var q = Math.max.apply(null, hit.concat(0)), sway = q * 4; round(c, -74, 0, 150, 17, 5); c.fillStyle = fall(c, 0, 17, ['#b5652c', '#7d3a14', '#4c1d07']); c.fill(); body(c); c.fillStyle = GOLD; [-30, 6, 42].forEach(function (x) { star(c, x, 9, 4, GOLD); });
            c.beginPath(); c.moveTo(-56, 2); c.quadraticCurveTo(-60, -40, -82 + sway, -62); c.lineCap = 'round'; line(c, 7, INK); line(c, 3.4, '#e9c983'); ring(c, -57, -14, 11, 9); c.fillStyle = fall(c, -26, 0, ['#f7bf5a', '#cc7a1f']); c.fill(); body(c, 2.6); ring(c, -57, -25, 6, 5); c.fill(); body(c, 2.4);
            c.beginPath(); c.moveTo(-61, -28); c.quadraticCurveTo(0, -12 + q * 7, 68, -2); line(c, 1.6 + q, '#fffbe0'); c.fillStyle = INK; c.fillRect(65, -7, 5, 9);
            c.strokeStyle = '#4c1d07'; c.lineWidth = 6; c.beginPath(); c.moveTo(-54, 17); c.lineTo(-60, 42); c.moveTo(56, 17); c.lineTo(62, 42); c.stroke();
        },
    };
    function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, k = i % 2 ? r * 0.36 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); c.fill(); }
    function instrument(c, id, x, y, s, hit) { c.save(); c.translate(x, y); c.scale(s, s); INSTRUMENT[id](c, hit || []); c.restore(); }

    /**
     * Pictures drawn once and then only copied: on a phone, copying is many times cheaper than drawing lines again in every frame.
     * box: [left, top, width, height] around 0,0. fresh() forgets them when the size of things changes.
     */
    var kept = {}, px = 1;
    function fresh(dpr) { kept = {}; px = dpr; }
    function copy(c, key, box, s, paint) {
        var k = key + '|' + s.toFixed(3), q = kept[k];
        if (!q) { q = kept[k] = document.createElement('canvas'); q.width = Math.max(1, Math.ceil(box[2] * s * px)); q.height = Math.max(1, Math.ceil(box[3] * s * px)); var x = q.getContext('2d'); x.scale(s * px, s * px); x.translate(-box[0], -box[1]); paint(x); }
        c.drawImage(q, box[0], box[1], box[2], box[3]);
    }
    /** An instrument at rest, and over it the same one ringing, as strong as the last touch. s: how large it ends up. */
    function ringing(c, id, s, q) { var box = [-132, -100, 264, 160]; copy(c, id, box, s, function (x) { INSTRUMENT[id](x, []); }); if (q > 0.06) { var a = c.globalAlpha; c.globalAlpha = a * Math.min(1, q); copy(c, id + '!', box, s, function (x) { INSTRUMENT[id](x, [0.9, 0.9, 0.9, 0.9]); }); c.globalAlpha = a; } }

    // ─── Chip playing. Feet at x,y; s: size of one unit of Chip's own drawing (206 high). ───
    /** Where the instrument sits, how big, and where the paws rest and strike, in Chip's own numbers. */
    var POSE = {
        drum: { at: [100, 158, 0.86], l: [44, 156], r: [156, 156], hl: [-13, -9], hr: [13, -9] }, trung: { at: [100, 176, 0.9], l: [74, 152], r: [126, 152], hl: [-4, 12], hr: [4, 12], sticks: true },
        flute: { at: [126, 112, 0.72, 0.1], l: [112, 122], r: [150, 126], hl: [0, -3], hr: [0, -3] }, zither: { at: [100, 174, 0.92], l: [70, 160], r: [134, 158], hl: [0, 6], hr: [5, 7] },
        moon: { at: [106, 158, 0.72], l: [48, 126], r: [124, 160], hl: [4, 3], hr: [3, 9] }, gourd: { at: [100, 170, 0.92], l: [30, 118], r: [128, 160], hl: [-6, 4], hr: [4, 7] },
    };
    function arm(c, x0, y0, x1, y1, bow) { c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + bow, (y0 + y1) / 2 + 9, x1, y1); line(c, 21, INK); line(c, 14.6, '#F97316'); ring(c, x1, y1, 8.6); c.fillStyle = '#7C2D12'; c.fill(); body(c, 3.2); }
    /** img: chip.svg, which has no arms. o: { t: seconds, beat: 0–1 through the beat, hit: [per string], glad: 0–1 } */
    function player(c, img, id, x, y, s, o) {
        var p = POSE[id] || POSE.trung, hit = o.hit || [], l = Math.max(hit[0] || 0, hit[1] || 0), r = Math.max(hit[2] || 0, hit[3] || 0), one = id === 'drum'; if (one) { l = hit[0] || 0; r = hit[1] || 0; }
        var bob = Math.sin(o.beat * Math.PI) * 5 * (o.calm ? 0.3 : 1), tilt = Math.sin(o.t * 1.7) * 0.02 + (r - l) * 0.035; c.save(); c.translate(x, y); c.scale(s, s); ring(c, 0, 0, 62, 9); c.fillStyle = 'rgba(8,2,12,.4)'; c.fill();
        c.translate(0, -bob * 0.5); c.rotate(tilt); c.translate(-100, -196); c.save(); c.translate(100, 196); c.scale(1 + bob * 0.004, 1 - bob * 0.006); c.translate(-100, -196); if (img && img.complete && img.naturalWidth) copy(c, 'chip', [6, 0, 196, 206], s, function (x) { x.drawImage(img, 6, 0, 196, 206); }); c.restore();
        c.save(); c.translate(p.at[0], p.at[1]); c.rotate(p.at[3] || 0); c.scale(p.at[2], p.at[2]); ringing(c, id, s * p.at[2], Math.max(l, r)); c.restore();
        var lx = p.l[0] + p.hl[0] * l, ly = p.l[1] + p.hl[1] * l, rx = p.r[0] + p.hr[0] * r, ry = p.r[1] + p.hr[1] * r;
        if (p.sticks) { c.lineCap = 'round'; [[lx, ly, lx - 6, ly + 17], [rx, ry, rx + 6, ry + 17]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], q[1] - 6); c.lineTo(q[2], q[3]); line(c, 6, INK); line(c, 2.8, '#f0cf8a'); ring(c, q[2], q[3], 4.6); c.fillStyle = '#c9302c'; c.fill(); body(c, 2); }); }
        arm(c, 72, 140, lx, ly, -9); arm(c, 128, 140, rx, ry, 9); c.restore();
    }
    /** One of the family behind an instrument: only a head and the instrument are seen. */
    function friend(c, img, id, x, y, s, o) {
        var bob = Math.sin(o.beat * Math.PI) * 3, q = Math.max.apply(null, (o.hit || []).concat(0)), here = img && img.complete && img.naturalWidth; c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, -bob);
        copy(c, 'pal' + id + o.coat + !!here, [-84, -132, 168, 146], s, function (k) { ring(k, 0, 4, 58, 8); k.fillStyle = 'rgba(8,2,12,.4)'; k.fill(); shape(k, [[-34, 0], [-36, -50, 0, -52], [36, -50, 34, 0]]); k.fillStyle = o.coat; k.fill(); body(k); if (here) k.drawImage(img, -44, -128, 88, 88); });
        c.translate(0, id === 'flute' ? -52 : -24); c.rotate(id === 'flute' ? 0.08 : 0); c.scale(0.62, 0.62); ringing(c, id, s * 0.62, q); c.restore();
    }

    // ─── The board: strings that run from the stage to the player ───
    /** g: { x, w, top, hit, bottom, k } — k: width at the top compared with the width at the rings. */
    function board(c, g, stage, lanes, place) {
        var p = PLACE[place], a = g.w * g.k / 2, b = g.w / 2, slope = (b - a) / (g.hit - g.top), e = b + slope * (g.bottom - g.hit), i;
        c.save(); shape(c, [[g.x - a - 7, g.top], [g.x + a + 7, g.top], [g.x + e + 12, g.bottom], [g.x - e - 12, g.bottom]]); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26; c.fillStyle = '#d99a34'; c.fill(); c.shadowBlur = 0; shape(c, [[g.x - a - 3, g.top], [g.x + a + 3, g.top], [g.x + e + 5, g.bottom], [g.x - e - 5, g.bottom]]); c.fillStyle = '#5b0f13'; c.fill();
        shape(c, [[g.x - a, g.top], [g.x + a, g.top], [g.x + e, g.bottom], [g.x - e, g.bottom]]); c.clip(); c.fillStyle = fall(c, g.top, g.bottom, ['#3a0d16', '#240913', '#12060f']); c.fillRect(0, g.top, g.x * 2, g.bottom - g.top + 2);
        for (i = 0; i < lanes; i++) { var f0 = i / lanes * 2 - 1, f1 = (i + 1) / lanes * 2 - 1, col = LANE[lanes === 2 ? i * 1 : i]; shape(c, [[g.x + a * f0, g.top], [g.x + a * f1, g.top], [g.x + e * f1, g.bottom], [g.x + e * f0, g.bottom]]); var gr = c.createLinearGradient(0, g.top, 0, g.hit); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, col[1]); c.globalAlpha = 0.34; c.fillStyle = gr; c.fill(); }
        c.globalAlpha = 1; var r = rnd(31); for (i = 0; i < 190; i++) { c.globalAlpha = 0.08 + r() * 0.3; c.fillStyle = '#ffdf8e'; var d = 0.6 + r() * 1.6; c.fillRect(g.x - e + r() * e * 2, g.top + r() * (g.bottom - g.top), d, d); } c.globalAlpha = 1;
        for (i = 1; i < lanes; i++) { var f = i / lanes * 2 - 1; c.beginPath(); c.moveTo(g.x + a * f, g.top); c.lineTo(g.x + e * f, g.bottom); line(c, 1.4, 'rgba(246,196,83,.34)'); }
        c.restore();
        sill(c, g, stage, lanes, e, p);
    }
    /** What lies under the rings: a close look at the instrument itself. */
    function sill(c, g, stage, lanes, e, p) {
        var y = g.hit, h = Math.min(64, (g.bottom - g.hit) * 0.8), id = stage.id === 'band' ? 'trung' : stage.inst, i, b = g.w / 2; c.save(); c.beginPath(); c.rect(g.x - e - 6, g.top, e * 2 + 12, g.bottom - g.top); c.clip();
        if (id === 'trung') for (i = 0; i < lanes; i++) { var x = g.x + b * ((i + 0.5) / lanes * 2 - 1), w = g.w / lanes * 0.62, l = h * (1.5 - i * 0.18); round(c, x - w / 2, y - h * 0.5, w, l, w * 0.4); var gg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gg.addColorStop(0, '#8f5f1e'); gg.addColorStop(0.35, '#f0cd7a'); gg.addColorStop(1, '#a16f24'); c.fillStyle = gg; c.fill(); body(c, 2); c.fillStyle = 'rgba(80,42,6,.6)'; c.fillRect(x - w / 2 + 1, y + h * 0.5, w - 2, 2.4); }
        else if (id !== 'drum') {
            var wood = { flute: ['#f0cf77', '#b98630', '#7a4d12'], zither: ['#c9773a', '#93471a', '#4f2007'], moon: ['#f5c983', '#d3923f', '#8c5117'], gourd: ['#b5652c', '#7d3a14', '#431804'] }[id], top = id === 'flute' ? y - h * 0.62 : y - h * 0.55; round(c, g.x - e - 20, top, e * 2 + 40, h * (id === 'flute' ? 1.24 : 1.3), id === 'flute' ? h * 0.6 : 6); c.fillStyle = fall(c, top, top + h * 1.3, wood); c.fill(); body(c, 2.4);
            for (i = 0; i < lanes; i++) { x = g.x + b * ((i + 0.5) / lanes * 2 - 1); if (id === 'zither') { c.beginPath(); c.moveTo(x - 15, y + h * 0.66); c.lineTo(x, y + h * 0.3); c.lineTo(x + 15, y + h * 0.66); line(c, 6, INK); line(c, 3.4, EGG); } if (id === 'moon') { c.fillStyle = EGG; c.fillRect(x - g.w / lanes * 0.42, y + h * 0.5, g.w / lanes * 0.84, 5); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(x - g.w / lanes * 0.42, y + h * 0.5, g.w / lanes * 0.84, 5); } if (id === 'gourd') star(c, x, y + h * 0.55, 8, GOLD); }
        }
        c.restore();
    }
    /** The place to tap: the part that never moves. */
    function seat(c, x, y, r, lane, kind) {
        var ry = r * 0.6;
        if (kind === 'drum') { ring(c, x, y + r * 0.12, r * 1.08, ry * 1.12); c.fillStyle = '#5b0f13'; c.fill(); body(c, 2.4); ring(c, x, y, r, ry); var g = c.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, '#f0c98a'); g.addColorStop(0.32, '#e8b976'); g.addColorStop(0.34, '#fbeac4'); g.addColorStop(1, '#e6c48b'); c.fillStyle = g; c.fill(); body(c, 2); }
        else { ring(c, x, y, r * 0.9, ry * 0.9); c.fillStyle = kind === 'trung' ? 'rgba(14,4,14,.34)' : 'rgba(14,4,14,.72)'; c.fill(); }
        ring(c, x, y, r, ry); line(c, 7, INK); line(c, 4.4, LANE[lane][0]);
    }
    /** What moves on it. q: 0–1 just struck, beat: 0–1 through the beat, held: the string is being held. */
    function pad(c, x, y, r, lane, q, beat, held, strong) {
        var ry = r * 0.6, col = LANE[lane][0]; if (held || q > 0.05) { ring(c, x, y, r, ry); line(c, 4.4, '#fff6cf'); } else if (strong && beat < 0.4) { c.globalAlpha = 1 - beat * 2.5; ring(c, x, y, r * (1.02 + beat * 0.3), ry * (1.02 + beat * 0.3)); line(c, 2.4, col); c.globalAlpha = 1; }
        if (q > 0.01) { c.globalAlpha = q; ring(c, x, y, r * (1.05 + (1 - q) * 0.75), ry * (1.05 + (1 - q) * 0.75)); line(c, 5 * q + 1, col); c.globalAlpha = 1; }
    }
    /** A note, drawn once at each size: a lacquer disc with a gold rim. kind changes the pattern on it. */
    function disc(r, lane, kind, dpr, word) {
        var k = document.createElement('canvas'), w = Math.ceil(r * 2.4), h = Math.ceil(r * 2), c, col = LANE[lane], ry = r * 0.66, x = w / 2, y = h * 0.44, i; k.width = w * dpr; k.height = h * dpr; c = k.getContext('2d'); c.scale(dpr, dpr);
        ring(c, x, y + r * 0.26, r, ry); c.fillStyle = col[2]; c.fill(); body(c, Math.max(1, r * 0.06)); ring(c, x, y, r, ry); c.fillStyle = fall(c, y - ry, y + ry, ['#fff0b8', '#f6c453', '#c78618']); c.fill(); body(c, Math.max(1, r * 0.06)); ring(c, x, y, r * 0.84, ry * 0.82); var g = c.createRadialGradient(x - r * 0.25, y - ry * 0.4, 1, x, y, r); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.fill();
        c.save(); ring(c, x, y, r * 0.84, ry * 0.82); c.clip(); c.strokeStyle = 'rgba(255,240,190,.5)'; c.fillStyle = 'rgba(255,240,190,.3)'; c.lineWidth = Math.max(1, r * 0.05);
        if (kind === 'trung') for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * r * 0.42, y - ry); c.lineTo(x + i * r * 0.42, y + ry); c.stroke(); }
        else if (kind === 'flute') for (i = 0; i < 6; i++) { c.save(); c.translate(x, y); c.scale(1, 0.66); c.rotate(i * TAU / 6); ring(c, r * 0.52, 0, r * 0.3, r * 0.12); c.fill(); c.restore(); }
        else for (i = 0; i < 12; i++) { c.save(); c.translate(x, y); c.scale(1, 0.66); c.rotate(i * TAU / 12); shape(c, [[r * 0.6, -r * 0.09], [r * 0.8, 0], [r * 0.6, r * 0.09]]); c.fill(); c.restore(); }
        c.restore(); ring(c, x - r * 0.3, y - ry * 0.46, r * 0.3, ry * 0.14); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); if (word) { c.font = '800 ' + r * 0.52 + "px 'Baloo 2', Jakarta, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, r * 0.12); c.strokeStyle = 'rgba(36,4,14,.88)'; c.strokeText(word, x, y + 1); c.fillStyle = '#fffbe8'; c.fillText(word, x, y + 1); } return { k: k, w: w, h: h, x: x, y: y };
    }
    function lantern(c, x, y, r, lit, sway) { c.save(); c.translate(x, y); c.rotate(sway); var box = [-r * 3.5, -r * 2.4, r * 7, r * 7]; copy(c, 'lamp', box, 1, function (k) { lamp(k, r, 0); }); if (lit > 0.03) { c.globalAlpha = lit; copy(c, 'lamp!', box, 1, function (k) { lamp(k, r, 1); }); c.globalAlpha = 1; } c.restore(); }
    function lamp(c, r, lit) { c.save(); if (lit > 0.02) glow(c, 0, r * 1.2, r * 3.4, '#ff9a3c', 0.55 * lit); c.beginPath(); c.moveTo(0, -r * 0.5); c.lineTo(0, r * 0.3); line(c, 1.6, GOLD); ring(c, 0, r * 1.2, r, r * 0.86); c.fillStyle = lit > 0.02 ? mix('#5b1218', '#ff5a36', lit) : '#5b1218'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = lit > 0.4 ? '#ffd98a' : '#8c4a2a'; c.stroke(); ring(c, 0, r * 1.2, r * 0.5, r * 0.86); c.stroke(); c.fillStyle = GOLD; c.fillRect(-r * 0.45, r * 0.24, r * 0.9, r * 0.2); c.fillRect(-r * 0.45, r * 1.98, r * 0.9, r * 0.2); c.beginPath(); c.moveTo(0, r * 2.1); c.lineTo(0, r * 3); line(c, 2, '#d8362b'); c.restore(); }
    function mix(a, b, t) { function n(h, i) { return parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); } return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(n(a, i) + (n(b, i) - n(a, i)) * t); }).join() + ')'; }

    root.HallArt = { LANE: LANE, PLACE: PLACE, INK: INK, GOLD: GOLD, EGG: EGG, KINDS: Object.keys(INSTRUMENT), backdrop: backdrop, instrument: instrument, player: player, friend: friend, board: board, pad: pad, disc: disc, lantern: lantern, glow: glow, copy: copy, fresh: fresh, seat: seat, star: star, ring: ring, crane: crane, lotus: lotus };
})(typeof self !== 'undefined' ? self : this);
