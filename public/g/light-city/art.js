/**
 * Hình của Chip Thắp Sáng Thành Phố, vẽ hết bằng code: khối nhìn chéo từ trên xuống, ánh sáng từ bên trái.
 * Mỗi công trình có hai bản: ban ngày, và "lit" chỉ gồm những chỗ phát sáng, chồng lên khi trời tối và có điện.
 * Đơn vị trong tệp này là "ô" của bản đồ 100 x 100.
 */
(function (root) {
    'use strict';
    var CX = 0.87, CY = 0.46, INK = 'rgba(38,32,74,';
    function shade(hex, k) { // k < 1 tối đi, k > 1 sáng lên
        var n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)); });
        return 'rgb(' + c + ')';
    }
    /** Bút vẽ khối. lit: chỉ giữ chỗ phát sáng, khối phía trước vẫn che khối phía sau. */
    function Pen(g, lit) {
        function P(x, y, z) { return [(x - y) * CX, (x + y) * CY - (z || 0)]; }
        function poly(pts, fill, line) {
            g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
            if (lit) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over'; return; }
            g.fillStyle = fill; g.fill(); if (line !== 0) { g.strokeStyle = line || fill; g.lineWidth = 0.07; g.lineJoin = 'round'; g.stroke(); }
        }
        function box(x, y, z, w, d, h, c, top) {
            poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, 0.94));
            poly([P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z + h), P(x + w, y + d, z + h)], shade(c, 0.72));
            poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top || shade(c, 1.35));
        }
        /** side 0: mặt trái (dọc x), 1: mặt phải (dọc y). a..b và lo..hi là vị trí trên mặt. */
        function face(side, x, y, a, b, lo, hi, day, glow) {
            var q = side ? [P(x, y - a, lo), P(x, y - b, lo), P(x, y - b, hi), P(x, y - a, hi)] : [P(x + a, y, lo), P(x + b, y, lo), P(x + b, y, hi), P(x + a, y, hi)];
            g.beginPath(); q.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
            if (lit) { if (!glow) return; g.fillStyle = glow; } else g.fillStyle = side ? shade(day, 0.86) : day; g.fill();
        }
        function windows(x, y, z, w, d, rows, high, cols, colsR, tone) {
            var i, j, warm = tone || '#ffd873';
            for (j = 0; j < rows; j++) {
                var lo = z + high * j + high * 0.3, hi = lo + high * 0.46;
                for (i = 0; i < cols; i++) face(0, x, y + d, w * (i + 0.24) / cols, w * (i + 0.76) / cols, lo, hi, '#7fb4d6', (i * 3 + j * 5) % 7 === 3 ? '#fff1c4' : warm);
                for (i = 0; i < colsR; i++) face(1, x + w, y + d, d * (i + 0.24) / colsR, d * (i + 0.76) / colsR, lo, hi, '#7fb4d6', (i * 5 + j * 2) % 6 === 2 ? '#fff1c4' : warm);
            }
        }
        /** Mái dốc hai bên, sống mái chạy dọc theo x. */
        function gable(x, y, z, w, d, h, c) {
            var e = 0.22, x0 = x - e, x1 = x + w + e, y0 = y - e, y1 = y + d + e, m = y + d / 2;
            poly([P(x0, y0, z), P(x1, y0, z), P(x1, m, z + h), P(x0, m, z + h)], shade(c, 0.8));
            poly([P(x1, y1, z), P(x1, y0, z), P(x1, m, z + h)], shade(c, 0.62));
            poly([P(x0, y1, z), P(x1, y1, z), P(x1, m, z + h), P(x0, m, z + h)], c);
            if (!lit) { g.strokeStyle = 'rgba(80,20,10,.22)'; g.lineWidth = 0.09; for (var k = 1; k < 5; k++) { var t = k / 5, a = P(x0, y1 + (m - y1) * t, z + h * t), b = P(x1, y1 + (m - y1) * t, z + h * t); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
        }
        function ball(x, y, z, r, c) { var p = P(x, y, z); if (lit) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; return; } g.fillStyle = shade(c, 0.78); g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(p[0] - r * 0.16, p[1] - r * 0.18, r * 0.82, 0, 7); g.fill(); g.fillStyle = shade(c, 1.3); g.beginPath(); g.arc(p[0] - r * 0.34, p[1] - r * 0.38, r * 0.4, 0, 7); g.fill(); }
        function shadow(x, y, rx, ry) { if (lit) return; var p = P(x, y, 0); var k = rx > 3 ? 0.9 : 1; g.fillStyle = INK + '.12)'; g.beginPath(); g.ellipse(p[0] + rx * 0.1, p[1] + ry * 0.1, rx * k, ry * k, 0, 0, 7); g.fill(); }
        function tree(x, y, s, c) { shadow(x, y, 1.1 * s, 0.5 * s); var p = P(x, y, 0); if (!lit) { g.fillStyle = '#7a5236'; g.fillRect(p[0] - 0.14 * s, p[1] - 1.3 * s, 0.28 * s, 1.3 * s); } ball(x, y, 1.9 * s, 1.05 * s, c || '#4fa65a'); ball(x + 0.5 * s, y - 0.2 * s, 2.7 * s, 0.7 * s, shadeHex(c || '#4fa65a')); }
        function shadeHex(c) { return c === '#4fa65a' ? '#6bbd62' : c; }
        function pole(x, y, h, w, c) { var p = P(x, y, 0); if (lit) return; g.fillStyle = c; g.fillRect(p[0] - w / 2, p[1] - h, w, h); }
        function lamp(x, y, z, r, c) { var p = P(x, y, z); if (!lit) return; var q = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); q.addColorStop(0, c || 'rgba(255,226,140,.95)'); q.addColorStop(1, 'rgba(255,210,110,0)'); g.fillStyle = q; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); }
        return { P: P, g: g, lit: lit, poly: poly, box: box, face: face, windows: windows, gable: gable, ball: ball, shadow: shadow, tree: tree, pole: pole, lamp: lamp };
    }
    function palm(g, x, y, s) {
        g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = INK + '.16)'; g.beginPath(); g.ellipse(0.9, 0.1, 1.7, 0.55, 0, 0, 7); g.fill();
        g.strokeStyle = '#9b7148'; g.lineWidth = 0.42; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0.1, -2.4, 0.9, -4.6); g.stroke();
        [[-2.4, 0.2, '#3f9a55'], [2.6, 0.5, '#3f9a55'], [-1.9, -1.2, '#57b25f'], [2.1, -1.2, '#57b25f'], [0.2, -1.9, '#74c66a'], [-0.7, 1.1, '#4aa659'], [1.2, 1.3, '#4aa659']].forEach(function (f) { g.fillStyle = f[2]; g.beginPath(); g.moveTo(0.9, -4.6); g.quadraticCurveTo(0.9 + f[0] * 0.5, -5.5 + f[1] * 0.3, 0.9 + f[0], -4.6 + f[1] + 0.5); g.quadraticCurveTo(0.9 + f[0] * 0.45, -4.6 + f[1] * 0.4, 0.9, -4.6); g.fill(); });
        g.fillStyle = '#a5683a'; g.beginPath(); g.arc(0.75, -4.35, 0.3, 0, 7); g.arc(1.15, -4.3, 0.28, 0, 7); g.fill(); g.restore();
    }

    // ─── Công trình ──────────────────────────────────────────────────────────
    var PAINT = ['#ffd27a', '#f7a48b', '#8fd0c4', '#fff0d2', '#b6cff2', '#f6c1cf', '#cfe3a0'];
    function house(p, x, y, w, d, floors, c, roof) { // nhà ống: mặt tiền hẹp, nhiều tầng, có ban công
        var h = floors * 1.75; p.box(x, y, 0, w, d, h, c); p.windows(x, y, 0, w, d, floors, 1.75, w > 2.4 ? 2 : 1, 2);
        for (var i = 1; i < floors; i++) { p.box(x + 0.15, y + d, i * 1.75 - 0.12, w - 0.3, 0.42, 0.2, '#ffffff'); }
        p.face(0, x, y + d, w * 0.3, w * 0.7, 0, 1.15, '#8a5a3c', '#ffcf66');
        if (roof === 'tile') p.gable(x, y, h, w, d, 1.35, '#d9583f'); else { p.box(x, y, h, w, d, 0.3, '#ffffff', shade(c, 1.1)); p.box(x + w * 0.2, y + d * 0.2, h + 0.3, w * 0.45, d * 0.3, 0.8, '#d5dbe6'); }
    }
    var MAKE = {
        home: function (p) {
            p.shadow(0.6, 0.6, 10.6, 5); p.tree(-7.4, -2.6, 1.05); p.tree(-3.8, -7.2, 1.1);
            house(p, -5.2, -5.4, 2.4, 3.4, 3, PAINT[2], 'tile'); house(p, -2.4, -5.6, 2.3, 3.4, 4, PAINT[0]); house(p, 0.3, -5.4, 2.3, 3.2, 3, PAINT[4], 'tile'); house(p, 3.1, -5.2, 2.6, 3.2, 2, PAINT[1], 'tile');
            house(p, -6, 0.2, 2.6, 3, 2, PAINT[5], 'tile'); house(p, -3, 0.4, 2.3, 3.2, 3, PAINT[3]); house(p, -0.3, 0.3, 2.4, 3.1, 2, PAINT[6], 'tile'); house(p, 2.6, 0.2, 2.5, 3.2, 3, PAINT[0], 'tile');
            p.tree(6.6, 1.8, 0.8); p.tree(0.4, 5.8, 0.75); p.lamp(-2, -0.7, 1.4, 2.6); p.lamp(2.4, -0.7, 1.4, 2.6); p.lamp(1, 4.8, 1.2, 2.2);
        },
        school: function (p) {
            p.shadow(0.4, 0.4, 10.4, 5); p.poly([p.P(-6, -5, 0), p.P(6.4, -5, 0), p.P(6.4, 5.4, 0), p.P(-6, 5.4, 0)], '#f0d9a8');
            p.box(-5.6, -4.8, 0, 3, 9, 3.6, '#ffcf5c'); p.windows(-5.6, -4.8, 0, 3, 9, 2, 1.8, 2, 6); p.gable(-5.6, -4.8, 3.6, 3, 9, 0.01, '#d9583f');
            p.poly([p.P(-5.9, -5.1, 3.6), p.P(-4.1, -5.1, 5.1), p.P(-4.1, 4.5, 5.1), p.P(-5.9, 4.5, 3.6)], '#e8705a'); p.poly([p.P(-2.3, -5.1, 3.6), p.P(-4.1, -5.1, 5.1), p.P(-4.1, 4.5, 5.1), p.P(-2.3, 4.5, 3.6)], '#c04a34'); p.poly([p.P(-5.9, 4.5, 3.6), p.P(-2.3, 4.5, 3.6), p.P(-4.1, 4.5, 5.1)], '#ffe3a0');
            p.box(-2.4, -4.8, 0, 8, 2.6, 3.6, '#ffd873'); p.windows(-2.4, -4.8, 0, 8, 2.6, 2, 1.8, 5, 2); p.gable(-2.4, -4.8, 3.6, 8, 2.6, 1.4, '#d9583f');
            p.box(1, -2.2, 0, 1.8, 0.8, 2.4, '#fff7e0'); p.face(0, 1, -1.4, 0.4, 1.4, 0, 1.6, '#7a4b2c', '#ffcf66');
            p.tree(4.6, 1.2, 0.95); p.tree(4.8, 4.4, 0.8); p.tree(-0.6, 4.6, 0.75); p.pole(1.6, 2, 5, 0.18, '#ffffff');
            if (!p.lit) { var q = p.P(1.6, 2, 5); p.g.fillStyle = '#2f7de0'; p.g.beginPath(); p.g.moveTo(q[0], q[1]); p.g.quadraticCurveTo(q[0] + 1, q[1] + 0.1, q[0] + 2, q[1] + 0.7); p.g.lineTo(q[0], q[1] + 1.4); p.g.fill(); }
            p.lamp(0, 0.6, 1.2, 2.4); p.lamp(3, -1.4, 1.2, 2);
        },
        clinic: function (p) {
            p.shadow(0.6, 0.4, 10.2, 5); p.poly([p.P(-5.6, -5, 0), p.P(6.4, -5, 0), p.P(6.4, 5.2, 0), p.P(-5.6, 5.2, 0)], '#dfe6ea'); p.tree(-6.4, 0.6, 0.9);
            p.box(-5, -4.6, 0, 9.6, 4, 5.4, '#ffffff'); p.windows(-5, -4.6, 0, 9.6, 4, 3, 1.8, 6, 3, '#e4f4ff'); p.box(-5, -4.6, 5.4, 9.6, 4, 0.35, '#3fb6a8', '#e9f3f3');
            p.box(-1.8, -3.4, 5.75, 3.2, 2.2, 2.2, '#ffffff'); p.face(0, -1.8, -1.2, 1.3, 1.9, 6.05, 7.75, '#1f9d8f', '#6ff0dc'); p.face(0, -1.8, -1.2, 0.75, 2.45, 6.6, 7.2, '#1f9d8f', '#6ff0dc');
            p.box(-2.2, -0.6, 0, 4, 1.6, 1.7, '#3fb6a8'); p.face(0, -2.2, 1, 0.5, 3.5, 0, 1.2, '#bfe6f2', '#fff1c4');
            p.box(-4.6, 2.2, 0.3, 2.7, 1.4, 1.2, '#ffffff'); p.face(0, -4.6, 3.6, 0.2, 2.5, 0.75, 1, '#1f9d8f'); p.face(1, -1.9, 3.6, 0.2, 1.2, 0.8, 1.35, '#7fb4d6');
            p.tree(4.8, 2.4, 0.9); p.tree(2.4, 4.6, 0.75); p.lamp(0, 2, 1, 2.8, 'rgba(200,240,255,.9)'); p.lamp(4, 0.6, 1, 2, 'rgba(200,240,255,.8)');
        },
        works: function (p) {
            p.shadow(0.8, 0.4, 11, 5.4); p.poly([p.P(-6.4, -5.2, 0), p.P(7, -5.2, 0), p.P(7, 5.4, 0), p.P(-6.4, 5.4, 0)], '#c9c6cf');
            p.box(-5.8, -5, 0, 1.3, 1.3, 9, '#e9e4dc', '#6d6980'); if (!p.lit) { p.box(-5.8, -5, 7, 1.3, 1.3, 0.8, '#e8604c'); }
            p.box(-4, -4.6, 0, 10, 6, 3, '#6fa3d8'); p.windows(-4, -4.6, 0.1, 10, 6, 1, 2.6, 6, 3);
            for (var i = 0; i < 4; i++) { var x = -4 + i * 2.5; p.poly([p.P(x, 1.4, 3), p.P(x + 2.5, 1.4, 3), p.P(x, 1.4, 4.9)], '#89b6e4'); p.poly([p.P(x, -4.6, 4.9), p.P(x + 2.5, -4.6, 3), p.P(x + 2.5, 1.4, 3), p.P(x, 1.4, 4.9)], '#eef3f8'); }
            p.box(3.4, 1.4, 0, 2.2, 0.5, 2.1, '#ffc52e'); p.box(-5.2, 2.8, 0.3, 3, 1.5, 1.6, '#ff9a4a'); p.box(-2.1, 2.9, 0.3, 1.1, 1.3, 1.2, '#ffffff'); p.box(0.6, 3.2, 0, 1.4, 1.2, 1.1, '#c98d55'); p.box(2.2, 3.4, 0, 1.3, 1.1, 1, '#d9a36c'); p.box(1.2, 3.4, 1.1, 1.2, 1, 0.9, '#c98d55');
            p.lamp(4.4, 2.6, 1.6, 2.6); p.lamp(-1, 2.2, 1.6, 2.4);
        },
        sun: function (p) {
            p.shadow(0, 0.6, 9.4, 4.6); p.poly([p.P(-5.6, -5, 0), p.P(5.8, -5, 0), p.P(5.8, 5.4, 0), p.P(-5.6, 5.4, 0)], '#d8d29a');
            for (var r = 0; r < 3; r++) for (var c = 0; c < 2; c++) {
                var x = -5 + c * 5.4, y = -4.6 + r * 3.3, a = [p.P(x, y, 2), p.P(x + 5, y, 2), p.P(x + 5, y + 2.5, 0.6), p.P(x, y + 2.5, 0.6)];
                p.poly([p.P(x, y + 2.5, 0.6), p.P(x + 5, y + 2.5, 0.6), p.P(x + 5, y + 2.5, 0.35), p.P(x, y + 2.5, 0.35)], '#e6ebf4');
                p.poly(a, '#1f4fa0', '#f1f5fb'); if (p.lit) continue; var g = p.g, k, q, s;
                var shine = g.createLinearGradient(a[0][0], a[0][1], a[2][0], a[2][1]); shine.addColorStop(0, 'rgba(150,205,255,.75)'); shine.addColorStop(0.45, 'rgba(70,130,220,.15)'); shine.addColorStop(1, 'rgba(10,30,90,.3)'); g.fillStyle = shine; g.fill();
                g.strokeStyle = 'rgba(214,232,255,.65)'; g.lineWidth = 0.08; for (k = 1; k < 6; k++) { q = p.P(x + 5 * k / 6, y, 2); s = p.P(x + 5 * k / 6, y + 2.5, 0.6); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(s[0], s[1]); g.stroke(); } for (k = 1; k < 3; k++) { q = p.P(x, y + 2.5 * k / 3, 2 - 1.4 * k / 3); s = p.P(x + 5, y + 2.5 * k / 3, 2 - 1.4 * k / 3); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(s[0], s[1]); g.stroke(); }
            }
            p.box(4.2, 4.2, 0, 1.4, 1, 1.4, '#ffffff'); p.lamp(4.9, 5, 1, 0.7, 'rgba(120,255,190,1)');
        },
        wind: function (p) { // cánh quạt vẽ riêng vì nó quay
            p.shadow(0.2, 0.2, 4.4, 2); p.poly([p.P(-2.4, -2.4, 0), p.P(2.4, -2.4, 0), p.P(2.4, 2.4, 0), p.P(-2.4, 2.4, 0)], '#dcdfe8'); p.box(1, 1, 0, 1.2, 1, 1.3, '#ffffff');
            if (p.lit) { p.g.fillStyle = '#ff6a5a'; p.g.beginPath(); p.g.arc(0.2, -HUB - 0.8, 0.28, 0, 7); p.g.fill(); return; }
            var g = p.g, t = g.createLinearGradient(-0.7, 0, 0.7, 0); t.addColorStop(0, '#ffffff'); t.addColorStop(1, '#b9c3d6'); g.fillStyle = t; g.beginPath(); g.moveTo(-0.62, 0.3); g.lineTo(0.62, 0.3); g.lineTo(0.3, -HUB); g.lineTo(-0.3, -HUB); g.fill();
            g.fillStyle = '#dfe5f0'; g.beginPath(); g.ellipse(0.55, -HUB - 0.05, 1.25, 0.52, 0.12, 0, 7); g.fill();
        },
        hydro: function (p) {
            p.shadow(0.4, 0.6, 9.8, 4.4); // hồ phía sau, đập, nước xả, nhà máy
            p.poly([p.P(-7.5, -6.6, 2.4), p.P(3.6, -6.6, 2.4), p.P(3.6, -2, 2.4), p.P(-7.5, -2, 2.4)], '#5bb7e6'); if (!p.lit) { p.g.strokeStyle = 'rgba(255,255,255,.6)'; p.g.lineWidth = 0.16; [[-5, -4], [-1.6, -5], [0.6, -3.6]].forEach(function (a) { var q = p.P(a[0], a[1], 2.4); p.g.beginPath(); p.g.moveTo(q[0] - 1, q[1]); p.g.lineTo(q[0] + 1, q[1] + 0.05); p.g.stroke(); }); }
            p.box(-7.8, -2, 0, 11.8, 1.5, 3.4, '#cfd3dd'); [-6.2, -3.6, -1].forEach(function (x) { p.face(0, x, -0.5, 0, 1.5, 0, 2.7, '#bfeaff', 'rgba(150,215,255,.35)'); p.face(0, x, -0.5, 0.5, 0.8, 0, 2.7, '#ffffff'); p.box(x - 0.3, -2, 3.4, 0.4, 1.5, 0.8, '#aeb4c3'); });
            p.poly([p.P(-7, -0.4, 0), p.P(1, -0.4, 0), p.P(0.4, 4.6, 0), p.P(-6, 4.6, 0)], '#8fd6f2'); if (!p.lit) { p.g.fillStyle = 'rgba(255,255,255,.85)'; [[-5.4, 0], [-2.8, 0], [-0.4, 0], [-4, 0.9], [-1.6, 1]].forEach(function (a) { var q = p.P(a[0], a[1], 0); p.g.beginPath(); p.g.ellipse(q[0], q[1], 0.8, 0.36, 0, 0, 7); p.g.fill(); }); }
            p.box(1.8, 0, 0, 4.2, 3.4, 2.4, '#fff0d2'); p.windows(1.8, 0, 0.2, 4.2, 3.4, 1, 1.9, 3, 2); p.gable(1.8, 0, 2.4, 4.2, 3.4, 1.2, '#2f7de0'); p.tree(5.4, -3.4, 0.9); p.lamp(2, 4.4, 1, 1.8);
        },
        bat: function (p) {
            p.shadow(0, 0.4, 8.2, 4); p.poly([p.P(-4.8, -4.4, 0), p.P(5, -4.4, 0), p.P(5, 4.6, 0), p.P(-4.8, 4.6, 0)], '#d3d6e0');
            [-4, -1.2, 1.6].forEach(function (y) { p.box(-4, y, 0.2, 7.8, 2, 2.5, '#ffffff'); p.face(0, -4, y + 2, 0, 7.8, 0.45, 0.85, '#1ea68d', 'rgba(90,255,200,.9)'); for (var i = 0; i < 4; i++) p.face(0, -4, y + 2, 0.5 + i * 1.9, 1.7 + i * 1.9, 1.15, 2.3, '#dbe4ee'); p.face(1, 3.8, y + 2, 0.5, 1.5, 0.6, 2.2, '#8fa0b8'); });
        },
        gas: function (p) {
            p.shadow(0.4, 0.4, 9.8, 4.8); p.poly([p.P(-5.4, -4.8, 0), p.P(6, -4.8, 0), p.P(6, 5, 0), p.P(-5.4, 5, 0)], '#c9c6cf');
            [[-4.4, -4.2], [-2.2, -4.2]].forEach(function (a) { p.box(a[0], a[1], 0, 1.2, 1.2, 8.2, '#f1efe9', '#5d5970'); if (!p.lit) p.box(a[0], a[1], 6.8, 1.2, 1.2, 0.6, '#e8604c'); });
            p.box(-0.6, -4.2, 0, 5.8, 3.6, 4, '#c9b6e6'); p.windows(-0.6, -4.2, 0.2, 5.8, 3.6, 2, 1.8, 4, 2); p.box(-4.8, -1.6, 0, 4, 2.6, 2.4, '#a99bd0'); p.windows(-4.8, -1.6, 0.1, 4, 2.6, 1, 2, 3, 2);
            p.pole(2.2, 2.6, 1.4, 0.24, '#8f94a8'); p.pole(4, 2.6, 1.2, 0.24, '#8f94a8'); p.ball(3, 2.4, 2, 1.75, '#ffffff'); p.lamp(0, 2.6, 1.2, 2.2); p.lamp(-2, -3.6, 8.2, 0.7, 'rgba(255,120,100,1)');
        },
    };
    var HUB = 13.5, SIZE = { home: [13, 14, 7], school: [13, 11, 7], clinic: [13, 13, 7], works: [13, 15, 7], sun: [12, 8, 7], wind: [6, 16, 4], hydro: [12, 10, 6], bat: [10, 8, 6], gas: [12, 14, 6] };
    /** Chỗ dây điện bắt vào, tính từ chân công trình (ô). */
    var HOOK = { home: [0, -10.4], school: [-1, -8.4], clinic: [0, -10.6], works: [1, -9], sun: [6, -4], wind: [0, -3.4], hydro: [3.4, -5.6], bat: [1, -6.4], gas: [2, -8.8] };
    var cache = {};
    /** Ảnh của một công trình ở tỉ lệ u điểm ảnh mỗi ô: { c, ax, ay } với (ax, ay) là chân công trình. */
    function sprite(name, u, lit) {
        var key = name + (lit ? '*' : '') + u.toFixed(2); if (cache[key]) return cache[key];
        var s = SIZE[name], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.ceil(s[0] * 2 * u); c.height = Math.ceil((s[1] + s[2]) * u);
        g.setTransform(u, 0, 0, u, s[0] * u, s[1] * u); MAKE[name](Pen(g, lit)); return cache[key] = { c: c, ax: s[0] * u, ay: s[1] * u };
    }
    function draw(ctx, name, x, y, u, lit, grow) { var s = sprite(name, u, lit), k = grow || 1; ctx.drawImage(s.c, x - s.ax * k, y - s.ay * k, s.c.width * k, s.c.height * k); }
    function blades(ctx, x, y, u, turn, k, light, dark) {
        ctx.save(); ctx.translate(x - 0.55 * u, y - HUB * u * (k || 1)); ctx.scale(u * (k || 1), u * (k || 1));
        for (var i = 0; i < 3; i++) { ctx.save(); ctx.rotate(turn + i * Math.PI * 2 / 3); ctx.fillStyle = dark || '#c9d2e2'; ctx.beginPath(); ctx.moveTo(-0.14, 0); ctx.quadraticCurveTo(-0.62, -2, -0.06, -7.4); ctx.lineTo(0.1, -7.4); ctx.quadraticCurveTo(0.5, -2, 0.2, 0); ctx.fill(); ctx.fillStyle = light || '#ffffff'; ctx.beginPath(); ctx.moveTo(-0.14, 0); ctx.quadraticCurveTo(-0.62, -2, -0.06, -7.4); ctx.lineTo(0.02, -7.4); ctx.quadraticCurveTo(0.05, -2, 0.06, 0); ctx.fill(); ctx.restore(); }
        ctx.fillStyle = light || '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 0.55, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(0, 0, 0.24, 0, 7); ctx.fill(); ctx.restore();
    }
    /** Bãi còn trống: vòng nét đứt và dấu cho biết chỗ này hợp nguồn nào. */
    function pad(ctx, is, x, y, u, call, strong) {
        ctx.save(); ctx.translate(x, y); ctx.scale(u, u); var c = { sun: '#ffb51f', wind: '#4aa3e8', water: '#2292d8', flat: '#8a7bd0' }[is];
        ctx.fillStyle = call ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.62)'; ctx.beginPath(); ctx.ellipse(0, 0, 7.4, 4.2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = call ? 0.8 : 0.5; ctx.setLineDash([1.5, 1.05]); ctx.stroke(); ctx.setLineDash([]); mark(ctx, is, 0, -0.1, 2.3, c, strong); ctx.restore();
    }
    function mark(ctx, is, x, y, r, c, strong) {
        ctx.save(); ctx.translate(x, y); ctx.scale(r / 2.3, r / 2.3); ctx.fillStyle = ctx.strokeStyle = c; ctx.lineWidth = 0.62; ctx.lineCap = 'round'; var i;
        if (is === 'sun') { ctx.beginPath(); ctx.arc(0, 0, 1.15, 0, 7); ctx.fill(); for (i = 0; i < 8; i++) { var a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 1.75, Math.sin(a) * 1.75); ctx.lineTo(Math.cos(a) * 2.4, Math.sin(a) * 2.4); ctx.stroke(); } }
        if (is === 'wind') [[-1.2, 1.4, 0.8], [0, 2.4, 1], [1.2, 0.8, 0.8]].forEach(function (w, k) { ctx.beginPath(); ctx.moveTo(-2.4, w[0]); ctx.lineTo(w[1] - 0.6, w[0]); if (k < 2 || strong) ctx.arc(w[1] - 0.6, w[0] - w[2] * 0.7, w[2] * 0.7, Math.PI / 2, -Math.PI * 0.8, true); ctx.stroke(); });
        if (is === 'water') { ctx.beginPath(); ctx.moveTo(0, -2.4); ctx.bezierCurveTo(1.4, -0.6, 1.9, 0.3, 1.9, 0.9); ctx.arc(0, 0.8, 1.9, 0.05, Math.PI - 0.05); ctx.bezierCurveTo(-1.9, 0.3, -1.4, -0.6, 0, -2.4); ctx.fill(); }
        if (is === 'flat') { ctx.lineWidth = 0.85; ctx.beginPath(); ctx.moveTo(-1.8, 0); ctx.lineTo(1.8, 0); ctx.moveTo(0, -1.8); ctx.lineTo(0, 1.8); ctx.stroke(); }
        ctx.restore();
    }
    var spot = null;
    function glow(ctx, x, y, r, a) { // vầng sáng ấm
        if (!spot) { spot = document.createElement('canvas'); spot.width = spot.height = 128; var g = spot.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,120,.9)'); q.addColorStop(0.35, 'rgba(255,186,90,.38)'); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
        ctx.globalAlpha = a; ctx.drawImage(spot, x - r, y - r * 0.62, r * 2, r * 1.24); ctx.globalAlpha = 1;
    }
    /** Cột điện nhỏ giữa đường. */
    function pylon(ctx, x, y, u) { ctx.fillStyle = INK + '.16)'; ctx.beginPath(); ctx.ellipse(x + 0.6 * u, y, 1.2 * u, 0.45 * u, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#6c6f8c'; ctx.lineWidth = 0.34 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 0.7 * u, y); ctx.lineTo(x, y - 7 * u); ctx.lineTo(x + 0.7 * u, y); ctx.moveTo(x - 0.45 * u, y - 2.4 * u); ctx.lineTo(x + 0.45 * u, y - 2.4 * u); ctx.moveTo(x - 1.3 * u, y - 6 * u); ctx.lineTo(x + 1.3 * u, y - 6 * u); ctx.stroke(); }

    // ─── Phong cảnh ──────────────────────────────────────────────────────────
    function rnd(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    /** Sông từ núi ra biển, lách qua các công trình (quy hoạch động theo từng nấc). */
    function river(from, spots, coast) {
        var rows = [], y, x, k, cost = {}, back = [];
        for (y = from.y + 7; y < coast + 8; y += 6) rows.push(y);
        cost[Math.round(from.x / 4)] = 0;
        rows.forEach(function (yy, i) { var next = {}; back[i] = {}; for (x = -2; x <= 27; x++) { var bad = 0; spots.forEach(function (p) { var d = Math.hypot(p.x - x * 4, (p.y - yy) * 1.15); if (d < 17) bad += (17 - d) * (17 - d); }); for (k = -3; k <= 3; k++) if (cost[x - k] !== undefined) { var c = cost[x - k] + bad + k * k * 2.2; if (next[x] === undefined || c < next[x]) { next[x] = c; back[i][x] = x - k; } } } cost = next; });
        var end = Object.keys(cost).sort(function (a, b) { return cost[a] - cost[b]; })[0], pts = []; for (k = rows.length - 1; k >= 0; k--) { pts.unshift({ x: end * 4, y: rows[k] }); end = back[k][end]; }
        return [{ x: from.x, y: from.y }, { x: from.x, y: from.y + 3 }].concat(pts);
    }
    function curve(g, pts) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2); g.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y); }
    /** Đường: mỗi khu nối với khu gần nhất đã có trước nó, nên thêm khu mới không đổi đường cũ. */
    function roads(uses) { return uses.slice(1).map(function (q, i) { var near = uses.slice(0, i + 1).sort(function (a, b) { return Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y); })[0]; return [near, q]; }); }
    function ridge(seed, base, high, W, step) { var r = rnd(seed), pts = [[-20, base]], x = -10; while (x < W + 40) { pts.push([x, base - high * (0.45 + 0.55 * r())]); x += step * (0.7 + 0.6 * r()); pts.push([x, base - high * (0.12 + 0.3 * r())]); x += step * (0.5 + 0.5 * r()); } pts.push([W + 60, base]); return pts; }
    function trace(g, pts) { g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.closePath(); }

    /**
     * Vẽ mặt đất một lần. v: { W, H, dpr, u, top, shore, X(x), Y(y) } đổi ô ra điểm ảnh, top là chân núi, shore là mép nước; spots: mọi bãi và khu.
     * Trả { canvas, clip, roads, coast }: clip là phần đất và núi, để phủ màu đêm mà không phủ lên trời.
     */
    function land(v, spots, coast, seed) {
        var c = document.createElement('canvas'), g = c.getContext('2d'), r = rnd(seed * 97 + 5), W = v.W, H = v.H, u = v.u, clip = new Path2D(); c.width = Math.round(W * v.dpr); c.height = Math.round(H * v.dpr); g.scale(v.dpr, v.dpr);
        var top = v.top, px = function (p) { return { x: v.X(p.x), y: v.Y(p.y) }; }, far = ridge(seed + 3, top + 2, 17 * u, W, 15 * u), mid = ridge(seed + 11, top + 4, 11.5 * u, W, 11 * u), low = ridge(seed + 23, top + 6, 6.5 * u, W, 8 * u);
        [[far, '#9db9dc', '#c5d6ea'], [mid, '#6f9fb0', '#a5cbb8'], [low, '#5fa277', '#94c97c']].forEach(function (m) { var q = g.createLinearGradient(0, top - 16 * u, 0, top + 4 * u); q.addColorStop(0, m[1]); q.addColorStop(1, m[2]); g.fillStyle = q; g.beginPath(); trace(g, m[0]); g.fill(); trace(clip, m[0]); });
        var q = g.createLinearGradient(0, top, 0, H); q.addColorStop(0, '#a5d483'); q.addColorStop(0.5, '#b9dc85'); q.addColorStop(1, '#cde08e'); g.fillStyle = q; g.fillRect(0, top + 1, W, H); clip.rect(0, top + 1, W, H);
        var uses = spots.filter(function (p) { return p.mw; }), ways = roads(uses), rivers = spots.filter(function (p) { return p.is === 'water'; }).map(function (p) { return river(p, spots.filter(function (o) { return o !== p; }), coast); });
        function free(x, y, d) { return spots.every(function (p) { return Math.hypot(v.X(p.x) - x, (v.Y(p.y) - y) * 1.25) > d * u; }) && rivers.every(function (w) { return w.every(function (p, i) { var n = w[i + 1] || p; return [0, 0.5].every(function (t) { return Math.hypot(v.X(p.x + (n.x - p.x) * t) - x, v.Y(p.y + (n.y - p.y) * t) - y) > (d * 0.32 + 2.6) * u; }); }); }) && ways.every(function (w) { for (var t = 0; t <= 1; t += 0.125) { var a = bend(px(w[0]), px(w[1]), t); if (Math.hypot(a.x - x, a.y - y) < (d * 0.3 + 1.2) * u) return false; } return true; }); }
        var i, x, y, tall = v.shore - top;
        for (i = 0; i < 26 * W * H / (90 * 90 * u * u); i++) { x = r() * W; y = top + r() * tall; g.fillStyle = ['rgba(255,255,220,.22)', 'rgba(110,176,90,.2)', 'rgba(226,232,140,.35)'][i % 3]; g.beginPath(); g.ellipse(x, y, (5 + r() * 9) * u, (2 + r() * 3.5) * u, 0, 0, 7); g.fill(); }
        // Ruộng lúa: những ô chéo xanh, vàng và ngập nước.
        var fields = []; for (i = 0; i < 260 && fields.length < 7 * W / (100 * u); i++) { x = r() * W; y = top + 5 * u + r() * (tall - 12 * u); if (free(x, y, 16) && fields.every(function (f) { return Math.hypot(f[0] - x, (f[1] - y) * 1.6) > 17 * u; })) fields.push([x, y]); }
        fields.forEach(function (f) { g.save(); g.translate(f[0], f[1]); g.scale(u, u); for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) { if (r() < 0.12) continue; var P = function (s, t) { return [((a + s) - (b + t)) * 2.9, ((a + s) + (b + t) - 3) * 1.5]; }, col = ['#8fce5b', '#a9d85f', '#e3d765', '#9fd9e2', '#7cc25c'][Math.floor(r() * 5)], z = [P(0.05, 0.05), P(0.95, 0.05), P(0.95, 0.95), P(0.05, 0.95)]; g.fillStyle = col; g.beginPath(); z.forEach(function (p, k) { g[k ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.13; for (var t = 0.25; t < 1; t += 0.25) { var m = P(t, 0.1), n = P(t, 0.9); g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(n[0], n[1]); g.stroke(); } } g.restore(); });
        // Biển và bãi cát
        var edge = []; for (x = -12 * u; x <= W + 24 * u; x += 6 * u) edge.push([x, v.shore + Math.sin(x / (13 * u) + seed) * 2 * u + Math.sin(x / (5.7 * u)) * 0.7 * u]);
        function shore(off) { g.beginPath(); g.moveTo(edge[0][0], edge[0][1] + off * u); for (var k = 1; k < edge.length; k++) g.quadraticCurveTo(edge[k - 1][0], edge[k - 1][1] + off * u, (edge[k - 1][0] + edge[k][0]) / 2, (edge[k - 1][1] + edge[k][1]) / 2 + off * u); g.lineTo(W + 40 * u, H + 9); g.lineTo(-14 * u, H + 9); g.closePath(); }
        function wash(list) { list.forEach(function (s) { shore(s[0]); g.fillStyle = s[1]; g.fill(); }); }
        wash([[-4, '#f0e0a4'], [-1.6, '#f9efc6']]);
        // Sông
        rivers.forEach(function (w) { var pts = w.map(px); [['#e9dfa2', 6.4], ['#4fb2e6', 4.8], ['#86d2f3', 2.2]].forEach(function (s) { g.strokeStyle = s[0]; g.lineWidth = s[1] * u; g.lineCap = g.lineJoin = 'round'; curve(g, pts); g.stroke(); }); });
        wash([[0, '#c9f1f0'], [1.3, '#7fdbe6'], [3.6, '#4cbfe0']]);
        shore(8); q = g.createLinearGradient(0, v.shore, 0, Math.max(H, v.shore + 20 * u)); q.addColorStop(0, '#39a9d8'); q.addColorStop(1, '#2684c4'); g.fillStyle = q; g.fill();
        // Đường
        var open = ways.filter(function (w) { return !w[0].later && !w[1].later; }); open.forEach(function (w) { var a = px(w[0]), b = px(w[1]), m = bend(a, b, -1); [['rgba(120,110,90,.35)', 3.3], ['#f3ead2', 2.7]].forEach(function (s) { g.strokeStyle = s[0]; g.lineWidth = s[1] * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y + 2 * u); g.quadraticCurveTo(m.x, m.y + 2 * u, b.x, b.y + 2 * u); g.stroke(); }); g.setLineDash([1.1 * u, 1.3 * u]); g.strokeStyle = '#d9c79a'; g.lineWidth = 0.28 * u; g.stroke(); g.setLineDash([]); });
        // Cây, dừa ven biển, thuyền thúng
        var trees = []; for (i = 0; i < 90 * W / (100 * u) && trees.length < 46 * W / (100 * u); i++) { x = r() * W; y = top + 2 * u + r() * r() * tall * 1.05; if (y < v.shore - 6 * u && free(x, y, 11.5) && fields.every(function (f) { return Math.hypot(f[0] - x, (f[1] - y) * 1.6) > 9.4 * u; })) trees.push([x, y, 0.7 + r() * 0.5, r()]); }
        trees.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (t) { g.save(); g.translate(t[0], t[1]); g.scale(u, u); if (t[3] < 0.3) { g.fillStyle = INK + '.15)'; g.beginPath(); g.ellipse(0.5, 0, 1.4, 0.5, 0, 0, 7); g.fill(); [[1.5, 0], [1.2, -1.3], [0.85, -2.5]].forEach(function (k, n) { g.fillStyle = ['#2f8559', '#3b9762', '#4eab6b'][n]; g.beginPath(); g.moveTo(-k[0], k[1] - 0.5); g.lineTo(k[0], k[1] - 0.5); g.lineTo(0, k[1] - 2.9); g.fill(); }); } else Pen(g, false).tree(0, 0, t[2], t[3] > 0.92 ? '#f08a9b' : t[3] > 0.7 ? '#7cc05a' : '#4fa65a'); g.restore(); });
        for (i = 0; i < 16 * W / (100 * u); i++) { x = r() * W; y = v.shore - (2.6 + r() * 2.4) * u; if (free(x, y, 11)) palm(g, x, y, u * (0.85 + r() * 0.35)); }
        for (i = 0; i < 40; i++) { x = r() * W; y = v.shore + (9 + r() * 14) * u; if (y < H - 2 * u && free(x, y, 12) && i % 3 === 0) boat(g, x, y, u, i % 2); }
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.3 * u; g.lineCap = 'round'; for (i = 0; i < 34 * W / (100 * u); i++) { x = r() * W; y = v.shore + (6 + r() * 26) * u; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1.2 * u, y - 0.6 * u, x + 2.4 * u, y); g.stroke(); }
        return { canvas: c, clip: clip, roads: open.map(function (w) { return [px(w[0]), px(w[1]), w[0].id, w[1].id]; }) };
    }
    /** Điểm trên đường cong giữa hai khu; t = -1 trả điểm uốn. */
    function bend(a, b, t) { var m = { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.16, y: (a.y + b.y) / 2 - (b.x - a.x) * 0.1 }; if (t < 0) return m; var k = 1 - t; return { x: k * k * a.x + 2 * k * t * m.x + t * t * b.x, y: k * k * a.y + 2 * k * t * m.y + t * t * b.y }; }
    function boat(g, x, y, u, round) { g.save(); g.translate(x, y); g.scale(u, u); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(0, 0.7, 2.5, 0.7, 0, 0, 7); g.fill(); if (round) { g.fillStyle = '#a5713f'; g.beginPath(); g.ellipse(0, 0, 1.6, 1, 0, 0, 7); g.fill(); g.fillStyle = '#d9a86b'; g.beginPath(); g.ellipse(0, -0.25, 1.3, 0.62, 0, 0, 7); g.fill(); } else { g.fillStyle = '#e8604c'; g.beginPath(); g.moveTo(-2.4, -0.5); g.quadraticCurveTo(0, 1.8, 2.6, -0.8); g.lineTo(-2.4, -0.5); g.fill(); g.fillStyle = '#2f7de0'; g.fillRect(-1.7, -0.75, 3.6, 0.4); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0.2, -0.8); g.lineTo(0.2, -4); g.lineTo(2.2, -0.9); g.fill(); g.fillStyle = '#ffe3a0'; g.beginPath(); g.moveTo(-0.1, -0.8); g.lineTo(-0.1, -3.2); g.lineTo(-1.5, -0.8); g.fill(); } g.restore(); }

    // ─── Trời ────────────────────────────────────────────────────────────────
    var TIMES = [ // giờ, trời trên, trời dưới, màu phủ lên đất
        [0, '#0d1440', '#27306f', '#4a569f'], [4.6, '#1a2358', '#4b4a8c', '#5561a8'], [5.6, '#5d74b8', '#ffb78a', '#c9a5bd'], [7, '#74bdf0', '#ffe9c4', '#fff3df'], [9, '#58b2f2', '#d6f1ff', '#ffffff'], [15.6, '#58b2f2', '#dcf3ff', '#ffffff'], [17, '#6aa4e0', '#ffd79a', '#ffe6c2'], [18, '#5a5aa8', '#ff9a6b', '#dc9fa0'], [19, '#252b6c', '#7a5597', '#7470b4'], [20.2, '#111a4c', '#313a7d', '#515da8'], [24, '#0d1440', '#27306f', '#4a569f'],
    ];
    function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
    function blend(h) { h = h % 24; for (var i = 1; i < TIMES.length; i++) if (h <= TIMES[i][0]) { var a = TIMES[i - 1], b = TIMES[i], t = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(function (k) { var p = rgb(a[k]), q = rgb(b[k]); return p.map(function (v, j) { return Math.round(v + (q[j] - v) * t); }); }); } }
    /** 0 ban ngày, 1 đêm hẳn. */
    function night(h) { h = h % 24; return h < 4.8 || h > 19.6 ? 1 : h < 6.4 ? 1 - (h - 4.8) / 1.6 : h > 17.2 ? (h - 17.2) / 2.4 : 0; }
    function star(ctx, W, horizon, t, a) { var r = rnd(77); ctx.fillStyle = '#fff'; for (var i = 0; i < 60; i++) { var x = r() * W, y = r() * horizon, s = 0.6 + r() * 1.1; ctx.globalAlpha = a * (0.45 + 0.55 * Math.abs(Math.sin(t * (0.4 + r()) + i))); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    function cloud(ctx, x, y, s, a, dark) { ctx.globalAlpha = a; ctx.fillStyle = dark ? '#c7d0e2' : '#ffffff'; ctx.beginPath(); [[0, 0, 1], [1.1, -0.45, 1.2], [2.4, -0.1, 1], [3.3, 0.2, 0.7], [-0.9, 0.25, 0.7]].forEach(function (c) { ctx.moveTo(x + (c[0] + c[2]) * s, y + c[1] * s); ctx.arc(x + c[0] * s, y + c[1] * s, c[2] * s, 0, 7); }); ctx.fill(); ctx.globalAlpha = 1; }
    function sky(ctx, W, horizon, h, sort, t, u, dir) {
        var c = blend(h), q = ctx.createLinearGradient(0, 0, 0, horizon + 4), n = night(h), i, hh = h % 24; q.addColorStop(0, 'rgb(' + c[0] + ')'); q.addColorStop(1, 'rgb(' + c[1] + ')'); ctx.fillStyle = q; ctx.fillRect(0, 0, W, horizon + 6 * u);
        if (n > 0.3) star(ctx, W, horizon, t, (n - 0.3) * (sort === 'cloud' ? 0.4 : 1.2));
        var up = hh > 5.2 && hh < 18.4, k = up ? (hh - 5.2) / 13.2 : ((hh + 24 - 18.4) % 24) / 10.8, x = W * (0.08 + 0.84 * k), y = horizon - Math.sin(k * Math.PI) * horizon * 0.74 - 1 * u, R = Math.min(4.6 * u, horizon * 0.17);
        if (up) { var g = ctx.createRadialGradient(x, y, 0, x, y, R * 4); g.addColorStop(0, 'rgba(255,236,150,.9)'); g.addColorStop(0.3, 'rgba(255,224,130,.35)'); g.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = g; ctx.fillRect(x - R * 4, y - R * 4, R * 8, R * 8); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); ctx.fillStyle = '#ffe98f'; ctx.beginPath(); ctx.arc(x - R * 0.15, y - R * 0.15, R * 0.72, 0, 7); ctx.fill(); }
        else { ctx.fillStyle = '#fdf3cf'; ctx.beginPath(); ctx.arc(x, y, R * 0.85, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(220,205,160,.6)'; [[-0.25, -0.2, 0.2], [0.3, 0.15, 0.15], [-0.1, 0.4, 0.12]].forEach(function (m) { ctx.beginPath(); ctx.arc(x + m[0] * R, y + m[1] * R, m[2] * R, 0, 7); ctx.fill(); }); }
        var many = { clear: 2, fair: 5, cloud: 11 }[sort], a = (1 - n * 0.72) * (sort === 'cloud' ? 0.96 : 0.86); for (i = 0; i < many; i++) { var s = (1.6 + (i * 7 % 5) * 0.45) * u * (sort === 'cloud' ? 1.35 : 1), w = W + 14 * s, cx = ((i * 0.618 % 1) * w + t * (3 + i % 3) * (dir || 1)) % w - 5 * s; cloud(ctx, cx, horizon * (0.2 + (i * 0.37 % 0.5)), s, a, sort === 'cloud'); }
    }
    root.LightArt = { sprite: sprite, draw: draw, blades: blades, pad: pad, mark: mark, glow: glow, pylon: pylon, land: land, bend: bend, sky: sky, blend: blend, night: night, HOOK: HOOK, HUB: HUB, SIZE: SIZE, forget: function () { cache = {}; } };
})(this);
