/**
 * Mười mô hình loài vật và cây nấm có thật, kiểu low-poly của Pocket World. Game9K tự vẽ bằng code, không dùng mô hình,
 * ảnh hay dữ liệu của ai khác. Cách dùng lại (ví dụ cho Wiki): docs/nghiep-vu/121-chip-soi-cho-sai.md.
 *
 *   SpotModels.build('spider')               mô hình đúng
 *   SpotModels.build('spider', ['antennae']) mô hình có cài chỗ sai
 *   → { theme, parts: [{ name, pos: Float32Array, col: Float32Array }] }
 *
 * pos: tam giác rời, 9 số mỗi tam giác, đỉnh ngược chiều kim đồng hồ khi nhìn từ ngoài. col: màu sRGB 0..1, 3 số mỗi tam giác.
 * Không cần thư viện nào: three.js, canvas 2D hay công cụ khác đều đọc được. Phần có tên trùng mã chỗ sai là phần để chạm;
 * phần tên 'ground' chỉ là nền. Con vật quay mặt về +x, y hướng lên, mặt đất ở y = 0.
 */
(function (root) {
    'use strict';
    var PI = Math.PI, sin = Math.sin, cos = Math.cos;
    function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function unit(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function lerp(a, b, t) { return add(mul(a, 1 - t), mul(b, t)); }
    function rgb(hex) { return [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255]; }

    // Khối hai mươi mặt chia nhỏ, dựng một lần cho mỗi độ mịn.
    var ICO = {};
    function ico(n) {
        if (ICO[n]) return ICO[n];
        var t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit);
        var f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(function (q) { return [v[q[0]], v[q[1]], v[q[2]]]; });
        for (var i = 0; i < n; i++) { var g = []; f.forEach(function (q) { var a = unit(add(q[0], q[1])), b = unit(add(q[1], q[2])), c = unit(add(q[2], q[0])); g.push([q[0], a, c], [q[1], b, a], [q[2], c, b], [a, b, c]); }); f = g; }
        return (ICO[n] = f);
    }

    /** Cây bút: mọi hình đều thành tam giác một màu, gom theo tên phần. */
    function Pen() {
        var parts = {}, order = [], now = null, seed = 7;
        var me = {
            part: function (name) { if (!parts[name]) { parts[name] = { name: name, p: [], c: [] }; order.push(name); } now = parts[name]; return me; },
            tri: function (a, b, c, color) {
                seed = (seed * 16807) % 2147483647; var k = 0.95 + (seed % 1000) / 1000 * 0.1, r = rgb(color);
                now.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); now.c.push(Math.min(1, r[0] * k), Math.min(1, r[1] * k), Math.min(1, r[2] * k));
            },
            /** Quả cầu méo. color có thể là hàm nhận hướng của mặt (véctơ đơn vị). */
            ball: function (c, r, color, n) {
                if (typeof r === 'number') r = [r, r, r];
                ico(n === undefined ? 1 : n).forEach(function (f) { var q = f.map(function (v) { return [c[0] + v[0] * r[0], c[1] + v[1] * r[1], c[2] + v[2] * r[2]]; }), m = unit(add(add(f[0], f[1]), f[2])); me.tri(q[0], q[1], q[2], typeof color === 'function' ? color(m) : color); });
            },
            /** Ống theo các điểm [x, y, z, rộng, cao]. color: màu, hoặc hàm (đoạn, góc 0..1, 0,25 là đỉnh lưng). */
            tube: function (pts, color, sides) {
                var n = sides || 6, rings = pts.map(function (p, i) {
                    var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = unit(sub(b, a)), ref = Math.abs(t[1]) > 0.94 ? [1, 0, 0] : [0, 1, 0], s = unit(cross(t, ref)), u = cross(s, t), ra = p[3], rb = p[4] === undefined ? ra : p[4], out = [];
                    for (var k = 0; k < n; k++) { var w = (k + 0.5) / n * 2 * PI; out.push(add(p, add(mul(s, cos(w) * ra), mul(u, sin(w) * rb)))); } return out;
                }), paint = function (i, k) { return typeof color === 'function' ? color(i, (k + 1) / n % 1) : color; }, i, k, j;
                for (i = 0; i < rings.length - 1; i++) for (k = 0; k < n; k++) { j = (k + 1) % n; me.tri(rings[i][k], rings[i + 1][j], rings[i][j], paint(i, k)); me.tri(rings[i][k], rings[i + 1][k], rings[i + 1][j], paint(i, k)); }
                for (k = 0; k < n; k++) { j = (k + 1) % n; me.tri(pts[0], rings[0][k], rings[0][j], paint(0, k)); i = rings.length - 1; me.tri(pts[i], rings[i][j], rings[i][k], paint(i - 1, k)); }
            },
            cone: function (a, b, r, color, sides) { me.tube([[a[0], a[1], a[2], r], [b[0], b[1], b[2], r * 0.06]], color, sides || 5); },
            /** Tấm mỏng nhìn được cả hai mặt: đa giác hình sao quanh tâm. */
            sheet: function (pts, color, thick) {
                var c = mul(pts.reduce(add, [0, 0, 0]), 1 / pts.length), n = [0, 0, 0], i, j, h = (thick || 0.02) / 2;
                for (i = 0; i < pts.length; i++) n = add(n, cross(sub(pts[i], c), sub(pts[(i + 1) % pts.length], c))); n = mul(unit(n), h);
                for (i = 0; i < pts.length; i++) { j = (i + 1) % pts.length; var a = pts[i], b = pts[j]; me.tri(add(c, n), add(a, n), add(b, n), color); me.tri(sub(c, n), sub(b, n), sub(a, n), color); me.tri(sub(a, n), sub(b, n), add(b, n), color); me.tri(sub(a, n), add(b, n), add(a, n), color); }
            },
            /** Hình tròn xoay quanh trục đứng: [bán kính, cao]. */
            lathe: function (c, prof, color, sides) {
                var n = sides || 12, at = function (i, k) { var w = k / n * 2 * PI; return [c[0] + cos(w) * prof[i][0], c[1] + prof[i][1], c[2] + sin(w) * prof[i][0]]; };
                for (var i = 0; i < prof.length - 1; i++) for (var k = 0; k < n; k++) { var q = typeof color === 'function' ? color(i, k) : color; if (prof[i][0] > 0.001) me.tri(at(i, k), at(i + 1, k), at(i, k + 1), q); if (prof[i + 1][0] > 0.001) me.tri(at(i, k + 1), at(i + 1, k), at(i + 1, k + 1), q); }
            },
            done: function (theme) { return { theme: theme, parts: order.map(function (n) { return { name: n, pos: new Float32Array(parts[n].p), col: new Float32Array(parts[n].c) }; }) }; },
        };
        return me;
    }
    function both(fn) { fn(1); fn(-1); }
    function eye(m, c, r, z, dark) { m.ball(c, r, '#fffdf4'); m.ball([c[0] + r * 0.34, c[1] + r * 0.08, c[2] + z * r * 0.5], r * 0.68, dark || '#20242e'); m.ball([c[0] + r * 0.72, c[1] + r * 0.45, c[2] + z * r * 0.86], r * 0.2, '#ffffff', 0); }
    /** Tai tròn của thú: vành ngoài và lòng tai. */
    function ear(m, c, r, z, out, inn) { m.ball(c, [r * 0.42, r, r * 0.8], out); m.ball([c[0] + r * 0.2, c[1], c[2] + z * r * 0.12], [r * 0.32, r * 0.72, r * 0.55], inn); }

    // ─── Nền ─────────────────────────────────────────────────────────────────
    function tuft(m, x, z, s) { for (var i = 0; i < 4; i++) { var w = i * 1.7 + x * 3; m.cone([x + cos(w) * 0.05, 0, z + sin(w) * 0.05], [x + cos(w) * 0.13 * s, 0.24 * s, z + sin(w) * 0.13 * s], 0.035 * s, i % 2 ? '#86bb52' : '#6ba544', 3); } }
    function pebble(m, x, z, r, c) { m.ball([x, r * 0.3, z], [r, r * 0.62, r * 0.85], c || '#b9b2a3', 0); }
    function island(m, r, soil) {
        m.part('ground'); var W = [1, 0.95, 1.05, 0.98, 1.04, 0.94, 1.02, 1], n = 16, at = function (k, q, y) { var w = k / n * 2 * PI, s = r * W[(k % n) % 8] * q; return [cos(w) * s, y, sin(w) * s]; };
        var rows = [[1, 0], [1.02, -0.16], [0.82, -0.5], [0.45, soil || -0.82]], col = ['#7cb350', '#9a6b45', '#835838'];
        for (var k = 0; k < n; k++) { m.tri([0, 0, 0], at(k + 1, 1, 0), at(k, 1, 0), k % 2 ? '#93c55f' : '#8bbd58'); for (var i = 0; i < 3; i++) { var a = at(k, rows[i][0], rows[i][1]), b = at(k + 1, rows[i][0], rows[i][1]), c = at(k, rows[i + 1][0], rows[i + 1][1]), d = at(k + 1, rows[i + 1][0], rows[i + 1][1]); m.tri(a, b, c, col[i]); m.tri(b, d, c, col[i]); } m.tri([0, rows[3][1] - 0.1, 0], at(k, rows[3][0], rows[3][1]), at(k + 1, rows[3][0], rows[3][1]), col[2]); }
    }
    function seabed(m, r) {
        m.part('ground'); m.lathe([0, 0, 0], [[0, -0.42], [r * 0.6, -0.36], [r, -0.12], [r * 0.96, 0], [0, 0.03]], function (i, k) { return i > 2 ? (k % 2 ? '#f0d9a2' : '#ead094') : '#cfae74'; }, 16);
        [[-0.78, 0.55, '#ff8f78'], [0.82, -0.5, '#c58be0'], [-0.4, -0.82, '#ffb45e']].forEach(function (q) { for (var i = 0; i < 5; i++) { var w = i * 1.26 + q[0]; m.tube([[q[0] * r, 0, q[1] * r, 0.05], [q[0] * r + cos(w) * 0.1, 0.18, q[1] * r + sin(w) * 0.1, 0.04], [q[0] * r + cos(w) * 0.16, 0.3 + i * 0.03, q[1] * r + sin(w) * 0.16, 0.05]], q[2], 5); } });
        [[0.62, 0.62], [-0.86, -0.12]].forEach(function (q) { for (var i = 0; i < 3; i++) { var x = q[0] * r + i * 0.08, z = q[1] * r + (i % 2) * 0.09; m.tube([[x, 0, z, 0.03, 0.05], [x + 0.06, 0.2, z, 0.03, 0.05], [x - 0.04, 0.42 + i * 0.08, z, 0.01, 0.02]], '#4fa574', 4); } });
        pebble(m, 0.35 * r, 0.8 * r, 0.1, '#a8a59b'); pebble(m, -0.55 * r, 0.15 * r, 0.08);
    }

    // ─── Loài ────────────────────────────────────────────────────────────────
    // has(mã) cho biết chỗ sai đó có được cài không. Mỗi loài ba chỗ sai, cài cùng lúc vẫn không che nhau.
    var MAKE = {
        spider: function (m, has) {
            island(m, 1.75); tuft(m, 1.2, 0.95, 1); tuft(m, -1.25, -0.8, 1.1); pebble(m, -1.2, 0.85, 0.14); m.part('body');
            m.ball([0.42, 0.62, 0], [0.42, 0.28, 0.35], function (n) { return n[1] > 0.55 ? '#b98350' : '#9c6a3e'; }); m.tube([[0.1, 0.66, 0, 0.1], [-0.05, 0.72, 0, 0.1]], '#6f482b');
            m.ball([-0.62, 0.92, 0], [0.7, 0.58, 0.6], function (n) { return n[1] > 0.45 && Math.abs(n[2]) < 0.5 ? '#c98a4a' : n[1] < -0.3 ? '#e0b77f' : '#a9693a'; }, 2);
            [[-0.62, 1.5, 0], [-0.38, 1.45, 0], [-0.86, 1.46, 0], [-0.62, 1.44, 0.2], [-0.62, 1.44, -0.2], [-0.15, 1.33, 0], [-1.08, 1.33, 0]].forEach(function (p) { m.ball(p, [0.09, 0.045, 0.07], '#fff3d6', 0); });
            m.cone([-1.22, 0.8, 0], [-1.42, 0.72, 0], 0.09, '#6f482b');
            both(function (z) { m.ball([0.82, 0.73, z * 0.09], 0.062, '#1f1a1c'); m.ball([0.77, 0.79, z * 0.2], 0.045, '#1f1a1c'); m.ball([0.84, 0.63, z * 0.18], 0.04, '#1f1a1c', 0); m.ball([0.68, 0.86, z * 0.08], 0.04, '#1f1a1c', 0); m.tube([[0.78, 0.55, z * 0.09, 0.075], [0.92, 0.42, z * 0.08, 0.06], [0.9, 0.3, z * 0.05, 0.02]], '#5a3823', 5); m.tube([[0.72, 0.52, z * 0.24, 0.045], [0.95, 0.56, z * 0.3, 0.04], [1.05, 0.4, z * 0.26, 0.05]], '#8d5c35', 5); });
            m.part(has('legs6') ? 'legs6' : 'legs'); var L = has('legs6') ? [0.75, 0.05, -0.75] : [0.9, 0.32, -0.32, -0.95], col = function (i) { return ['#8d5c35', '#d29a5e', '#5f3d26', '#c08a52', '#5f3d26'][i % 5]; };
            L.forEach(function (w, i) { both(function (z) { var x = 0.42 + w * 0.26, dx = sin(w), dz = cos(w) * z, far = i === 0 ? 1.5 : 1.25; m.tube([[x, 0.58, z * 0.26, 0.075], [x + dx * 0.4, 1.02, z * 0.26 + dz * 0.4, 0.075], [x + dx * 0.72, 0.98, z * 0.26 + dz * 0.72, 0.06], [x + dx * far * 0.86, 0.4, z * 0.26 + dz * far * 0.86, 0.045], [x + dx * far, 0.03, z * 0.26 + dz * far, 0.03]], col, 5); }); });
            if (has('antennae')) { m.part('antennae'); both(function (z) { m.tube([[0.72, 0.86, z * 0.12, 0.04], [0.98, 1.3, z * 0.22, 0.032], [1.35, 1.48, z * 0.36, 0.028]], '#6f482b', 5); m.ball([1.38, 1.5, z * 0.37], 0.075, '#e0a35c'); }); }
            if (has('wings')) { m.part('wings'); both(function (z) { m.sheet([[0.36, 0.9, z * 0.1], [0.1, 1.35, z * 0.42], [-0.35, 1.68, z * 0.95], [-0.85, 1.66, z * 1.12], [-0.82, 1.36, z * 0.82], [-0.3, 1.05, z * 0.36]], '#cfe8f5', 0.03); }); }
            return 'land';
        },
        bee: function (m, has) {
            island(m, 1.6); tuft(m, 1.15, 0.8, 1); tuft(m, -1.1, 0.85, 1); [[-0.95, -0.85], [1.0, -0.8]].forEach(function (p) { m.cone([p[0], 0, p[1]], [p[0], 0.34, p[1]], 0.03, '#6ba544', 4); for (var i = 0; i < 5; i++) m.ball([p[0] + cos(i * 1.257) * 0.09, 0.37, p[1] + sin(i * 1.257) * 0.09], [0.07, 0.03, 0.07], '#fff6f0', 0); m.ball([p[0], 0.4, p[1]], 0.05, '#f6c343', 0); });
            m.part('body'); m.ball([0.12, 0.86, 0], [0.4, 0.38, 0.38], function (n) { return n[1] > 0 ? '#d9973a' : '#b8772c'; }, 2);
            m.tube([[-0.2, 0.86, 0, 0.22], [-0.36, 0.84, 0, 0.35], [-0.58, 0.8, 0, 0.39], [-0.8, 0.74, 0, 0.37], [-1.0, 0.67, 0, 0.29], [-1.18, 0.59, 0, 0.17], [-1.3, 0.53, 0, 0.05]], function (i) { return i % 2 ? '#3a2a22' : '#f0b13c'; }, 10); m.cone([-1.28, 0.54, 0], [-1.42, 0.47, 0], 0.03, '#3a2a22');
            m.ball([0.66, 0.84, 0], [0.24, 0.29, 0.29], '#4a352a'); both(function (z) { m.ball([0.7, 0.88, z * 0.22], [0.13, 0.2, 0.1], '#1f1a1c'); m.ball([0.78, 0.96, z * 0.3], 0.03, '#ffffff', 0); m.tube([[0.84, 1.0, z * 0.08, 0.03], [0.96, 1.2, z * 0.14, 0.028], [1.22, 1.16, z * 0.22, 0.03]], '#2e211b', 5); });
            m.part(has('beak') ? 'beak' : 'tongue'); if (has('beak')) { m.tube([[0.8, 0.78, 0, 0.13, 0.13], [1.02, 0.74, 0, 0.1, 0.1], [1.16, 0.6, 0, 0.02]], '#f28c28', 6); m.tube([[0.8, 0.66, 0, 0.1, 0.06], [1.0, 0.62, 0, 0.02]], '#d9741a', 5); } else m.tube([[0.8, 0.66, 0, 0.055], [0.9, 0.44, 0, 0.04], [0.98, 0.22, 0, 0.025]], '#b5602c', 5);
            m.part(has('legs8') ? 'legs8' : 'legs'); (has('legs8') ? [0.36, 0.17, -0.02, -0.22] : [0.32, 0.12, -0.1]).forEach(function (x, i, all) { both(function (z) { var d = (i - (all.length - 1) / 2) * -0.3; m.tube([[x, 0.62, z * 0.2, 0.05], [x + d * 0.6, 0.6, z * 0.5, 0.05], [x + d * 1.1, 0.3, z * 0.66, i === all.length - 1 ? 0.075 : 0.045], [x + d * 1.5, 0.03, z * 0.78, 0.025]], i === all.length - 1 ? function (k) { return k === 1 ? '#f0b13c' : '#3a2a22'; } : '#3a2a22', 5); }); });
            var wing = function (z, x, y, l, w, t) { var P = [[0, 0], [0.3, 0.42], [0.7, 0.5], [1, 0.24], [0.96, -0.1], [0.55, -0.32]]; m.sheet(P.map(function (p) { var a = p[0] * l, b = p[1] * w; return [x - a * sin(t) + b * cos(t) * 0.9, y + a * 0.55, z * (0.14 + a * cos(t) * 0.82 + b * sin(t) * 0.5)]; }), '#d6ecf6', 0.02); };
            m.part(has('wings2') ? 'wings2' : 'wings'); both(function (z) { wing(z, 0.16, 1.14, 1.25, 0.62, 0.35); if (!has('wings2')) wing(z, -0.12, 1.08, 0.92, 0.52, 0.95); });
            return 'land';
        },
        junglefowl: function (m, has) {
            island(m, 1.6); tuft(m, 1.1, 0.9, 1.1); tuft(m, -0.5, 1.2, 0.9); tuft(m, -1.1, -0.9, 1.2); pebble(m, 1.2, -0.7, 0.13); pebble(m, 0.9, 0.1, 0.05, '#e8c25a'); pebble(m, 0.98, 0.25, 0.045, '#e8c25a');
            m.part('body'); m.tube([[-0.72, 1.12, 0, 0.12], [-0.5, 1.06, 0, 0.3, 0.3], [-0.12, 0.98, 0, 0.42, 0.42], [0.25, 1.02, 0, 0.4, 0.42], [0.5, 1.18, 0, 0.26, 0.3]], function (i, a) { return a > 0.55 && a < 0.95 ? '#2c3f38' : i < 1 ? '#8c2f1c' : '#a83e1f'; }, 10);
            m.tube([[0.34, 1.12, 0, 0.36], [0.5, 1.4, 0, 0.24], [0.62, 1.68, 0, 0.16], [0.66, 1.84, 0, 0.14]], function (i) { return ['#e08a2a', '#eda63a', '#e67f26'][i]; }, 9); m.ball([0.7, 1.92, 0], [0.19, 0.18, 0.16], '#cf3a2c');
            both(function (z) { m.ball([0.77, 1.98, z * 0.125], 0.055, '#f6b73c'); m.ball([0.8, 1.985, z * 0.155], 0.03, '#1f1a1c', 0); m.sheet([[0.3, 1.2, z * 0.4], [-0.1, 1.24, z * 0.46], [-0.62, 1.1, z * 0.4], [-0.5, 0.92, z * 0.42], [0.0, 0.82, z * 0.46], [0.28, 0.96, z * 0.43]], '#7d2716', 0.1); m.sheet([[-0.05, 1.0, z * 0.5], [-0.62, 1.06, z * 0.46], [-0.52, 0.9, z * 0.47], [-0.02, 0.84, z * 0.5]], '#2f6b58', 0.05); m.ball([0.78, 1.7, z * 0.06], [0.06, 0.12, 0.035], '#d8342b'); });
            m.sheet([[0.88, 1.98, 0], [0.92, 2.14, 0], [0.82, 2.1, 0], [0.8, 2.3, 0], [0.69, 2.15, 0], [0.62, 2.32, 0], [0.55, 2.12, 0], [0.44, 2.18, 0], [0.5, 1.94, 0]], '#e23b30', 0.07);
            [[0.95, 0.75, 0], [1.1, 0.55, 0.12], [1.1, 0.55, -0.12], [0.8, 0.95, 0.08], [0.8, 0.95, -0.08], [1.15, 0.3, 0.05]].forEach(function (q, i) { var l = q[0], h = q[1], z = q[2]; m.tube([[-0.6, 1.12, z * 0.5, 0.05, 0.12], [-0.6 - l * 0.4, 1.2 + h * 0.75, z, 0.05, 0.15], [-0.6 - l * 0.82, 1.18 + h * 0.6, z * 1.6, 0.04, 0.13], [-0.6 - l, 1.0 + h * 0.1, z * 2, 0.015, 0.03]], i % 2 ? '#1f4d45' : '#2c6e5b', 5); });
            m.part('beak'); m.tube([[0.84, 1.94, 0, 0.085, 0.07], [0.98, 1.95, 0, 0.055, 0.05], [1.12, 1.88, 0, 0.012]], '#e9c46a', 6); m.tube([[0.84, 1.84, 0, 0.07, 0.035], [1.04, 1.77, 0, 0.012]], '#d4a94c', 5);
            m.part('legs'); both(function (z) { m.ball([0.05, 0.7, z * 0.2], [0.17, 0.24, 0.13], '#7d2716'); m.tube([[0.05, 0.55, z * 0.2, 0.055], [0.0, 0.3, z * 0.2, 0.045], [0.06, 0.06, z * 0.2, 0.045]], '#8f9aa0', 6); m.cone([0.0, 0.24, z * 0.2], [-0.14, 0.28, z * 0.2], 0.03, '#6f7a80'); [-0.55, 0, 0.55].forEach(function (w) { m.tube([[0.06, 0.05, z * 0.2, 0.04], [0.06 + cos(w) * 0.22, 0.05, z * 0.2 + sin(w) * 0.22, 0.034], [0.06 + cos(w) * 0.38, 0.02, z * 0.2 + sin(w) * 0.38, 0.012]], '#8f9aa0', 5); }); m.tube([[0.05, 0.06, z * 0.2, 0.035], [-0.14, 0.02, z * 0.2, 0.012]], '#8f9aa0', 5); });
            if (has('teeth')) { m.part('teeth'); both(function (z) { for (var i = 0; i < 4; i++) { var x = 0.88 + i * 0.05; m.cone([x, 1.915, z * (0.075 - i * 0.012)], [x + 0.005, 1.825, z * (0.082 - i * 0.012)], 0.03, '#ffffff', 4); } }); }
            if (has('ears')) { m.part('ears'); both(function (z) { ear(m, [0.62, 2.12, z * 0.24], 0.19, z, '#8c5a3c', '#f2a7a0'); }); }
            if (has('webbed')) { m.part('webbed'); both(function (z) { m.sheet([-0.7, -0.35, 0, 0.35, 0.7].map(function (w, i) { var l = i % 2 ? 0.34 : 0.4; return [0.06 + cos(w) * l, 0.055, z * 0.2 + sin(w) * l]; }).concat([[-0.02, 0.07, z * 0.2]]), '#ff9a3d', 0.045); }); }
            return 'land';
        },
        whale: function (m, has) {
            seabed(m, 1.8); m.part('body'); var dark = '#3d566e', pale = '#e6edf0';
            m.tube([[1.62, 1.18, 0, 0.12, 0.08], [1.42, 1.2, 0, 0.3, 0.2], [1.0, 1.2, 0, 0.44, 0.36], [0.45, 1.2, 0, 0.5, 0.48], [-0.1, 1.22, 0, 0.44, 0.44], [-0.65, 1.28, 0, 0.3, 0.32], [-1.15, 1.38, 0, 0.16, 0.18], [-1.5, 1.46, 0, 0.09, 0.09]], function (i, a) { return a > 0.58 && a < 0.92 && i < 5 ? pale : a > 0.12 && a < 0.4 ? '#48647e' : dark; }, 12);
            for (var i = -2; i <= 2; i++) m.tube([[1.2, 0.93 + Math.abs(i) * 0.015, i * 0.09, 0.015], [0.7, 0.75 + Math.abs(i) * 0.025, i * 0.13, 0.018], [0.1, 0.78 + Math.abs(i) * 0.03, i * 0.13, 0.012]], '#9fb4c0', 4);
            m.sheet([[-0.35, 1.6, 0], [-0.55, 1.82, 0], [-0.68, 1.76, 0], [-0.75, 1.56, 0]], dark, 0.09); both(function (z) { m.ball([0.98, 1.2, z * 0.41], 0.055, '#fdfdfb'); m.ball([1.0, 1.2, z * 0.445], 0.04, '#1b222b'); [[1.5, 1.3], [1.35, 1.37], [1.2, 1.45]].forEach(function (p) { m.ball([p[0], p[1], z * 0.12], 0.035, '#5c7a94', 0); }); });
            m.part('flippers'); both(function (z) { m.sheet([[0.72, 0.98, z * 0.42], [0.62, 0.72, z * 0.85], [0.3, 0.5, z * 1.35], [0.0, 0.44, z * 1.5], [0.02, 0.54, z * 1.3], [0.3, 0.76, z * 0.8], [0.4, 1.0, z * 0.42]], '#4f6d87', 0.08); });
            m.part('blowhole'); both(function (z) { m.ball([0.98, 1.56, z * 0.045], [0.08, 0.035, 0.028], '#1b2733'); }); m.ball([0.88, 1.55, 0], [0.12, 0.05, 0.1], '#5c7a94');
            m.part(has('teeth') ? 'teeth' : 'baleen'); both(function (z) { var J = [[1.67, 0.012], [1.6, 0.15], [1.44, 0.31], [1.26, 0.4], [1.08, 0.455], [0.96, 0.475]], at = function (t) { var i = Math.min(4, Math.floor(t)), f = t - i; return [J[i][0] * (1 - f) + J[i + 1][0] * f, J[i][1] * (1 - f) + J[i + 1][1] * f]; }, i, a, b;
                if (has('teeth')) for (i = 0; i < 7; i++) { a = at(0.55 + i * 0.62); m.cone([a[0], 1.17, z * a[1]], [a[0], 0.99, z * (a[1] + 0.015)], 0.06, '#ffffff', 4); }
                else for (i = 0; i < 38; i++) { a = at(i * 0.13); b = at(i * 0.13 + 0.122); m.sheet([[a[0], 1.18, z * a[1]], [b[0], 1.18, z * b[1]], [b[0], 1.03, z * (b[1] + 0.012)], [a[0], 1.03, z * (a[1] + 0.012)]], i % 2 ? '#8d7647' : '#b59c63', 0.03); }
                m.tube(J.map(function (p) { return [p[0], 1.19, z * p[1], 0.03]; }), '#26394a', 4); m.tube(J.map(function (p) { return [p[0], 1.01, z * p[1], 0.025]; }), '#aebdc6', 4); });
            if (has('gills')) { m.part('gills'); both(function (z) { for (var i = 0; i < 4; i++) { var x = 0.62 - i * 0.12; m.tube([[x + 0.03, 1.42, z * 0.46, 0.025], [x - 0.03, 1.25, z * 0.52, 0.035], [x + 0.03, 1.08, z * 0.505, 0.025]], '#d8584f', 5); } }); }
            m.part(has('tailup') ? 'tailup' : 'tail'); if (has('tailup')) m.sheet([[-1.42, 1.46, 0], [-1.7, 1.9, 0], [-1.98, 2.12, 0], [-1.84, 1.62, 0], [-1.8, 1.47, 0], [-1.86, 1.3, 0], [-1.98, 0.84, 0], [-1.68, 1.06, 0]], '#48647e', 0.09); else both(function (z) { m.sheet([[-1.4, 1.46, 0], [-1.6, 1.5, z * 0.36], [-1.92, 1.56, z * 0.74], [-1.86, 1.52, z * 0.36], [-1.72, 1.48, 0]], '#48647e', 0.08); });
            return 'sea';
        },
        saola: function (m, has) {
            island(m, 1.75); tuft(m, 1.3, 0.75, 1.2); tuft(m, -1.2, 0.95, 1); tuft(m, 0.2, -1.35, 1.2); pebble(m, -1.35, -0.45, 0.15); m.part('body'); var B = '#7b5038', D = '#5a3829';
            m.tube([[-0.95, 1.26, 0, 0.16], [-0.8, 1.24, 0, 0.3, 0.32], [-0.35, 1.2, 0, 0.35, 0.38], [0.2, 1.2, 0, 0.35, 0.38], [0.62, 1.26, 0, 0.29, 0.34], [0.8, 1.32, 0, 0.16, 0.2]], function (i, a) { return a > 0.2 && a < 0.35 ? D : a > 0.62 && a < 0.9 ? '#a87a58' : B; }, 10);
            m.tube([[0.56, 1.34, 0, 0.24, 0.27], [0.82, 1.62, 0, 0.17, 0.2], [1.0, 1.86, 0, 0.14, 0.16]], B, 8); m.tube([[0.86, 1.96, 0, 0.1, 0.12], [1.02, 1.95, 0, 0.17, 0.18], [1.25, 1.87, 0, 0.13, 0.14], [1.48, 1.77, 0, 0.09, 0.09], [1.54, 1.74, 0, 0.05]], function (i, a) { return i > 1 && a > 0.55 && a < 0.95 ? '#e9d8c2' : i === 3 ? '#35251f' : D; }, 8);
            both(function (z) { m.ball([1.14, 1.95, z * 0.135], 0.05, '#1f1a1c'); m.tube([[1.0, 2.06, z * 0.12, 0.02], [1.18, 2.03, z * 0.13, 0.024], [1.3, 1.95, z * 0.12, 0.012]], '#fff4e4', 4); m.tube([[1.22, 1.83, z * 0.135, 0.025], [1.36, 1.8, z * 0.115, 0.02]], '#fff4e4', 4); m.ball([0.84, 1.98, z * 0.24], [0.07, 0.07, 0.15], B); m.ball([0.875, 1.98, z * 0.25], [0.045, 0.05, 0.11], '#e2b79c', 0); });
            m.tube([[-0.94, 1.34, 0, 0.06], [-1.08, 1.16, 0, 0.05], [-1.12, 0.9, 0, 0.06], [-1.12, 0.74, 0, 0.02]], function (i) { return ['#7b5038', '#e9d8c2', '#2a1d19'][i]; }, 6);
            var foot = [[0.52, 0.2], [-0.72, 0.2]]; foot.forEach(function (p, i) { both(function (z) { m.tube([[p[0], 1.12, z * p[1], 0.15, 0.17], [p[0] + (i ? -0.08 : 0.0), 0.66, z * p[1], 0.075], [p[0], 0.2, z * p[1], 0.055], [p[0] + 0.01, 0.12, z * p[1], 0.065]], function (k) { return k === 2 ? '#f2e4d0' : k ? D : B; }, 7); }); });
            m.part(has('paws') ? 'paws' : 'hooves'); foot.forEach(function (p) { both(function (z) { if (has('paws')) { m.ball([p[0] + 0.06, 0.09, z * p[1]], [0.17, 0.09, 0.13], '#c98f63'); [-1, 0, 1].forEach(function (k) { m.ball([p[0] + 0.18, 0.07, z * p[1] + k * 0.075], [0.075, 0.06, 0.045], '#d9a577', 0); m.cone([p[0] + 0.22, 0.07, z * p[1] + k * 0.075], [p[0] + 0.34, 0.02, z * p[1] + k * 0.085], 0.026, '#fff8ea', 4); }); } else [-1, 1].forEach(function (k) { m.tube([[p[0] + 0.0, 0.14, z * p[1] + k * 0.036, 0.034, 0.06], [p[0] + 0.05, 0.03, z * p[1] + k * 0.042, 0.04, 0.07], [p[0] + 0.12, 0.012, z * p[1] + k * 0.036, 0.016]], '#2a2224', 5); }); }); });
            m.part(has('antlers') ? 'antlers' : 'horns'); both(function (z) { if (has('antlers')) { var c = '#c9a878'; m.tube([[1.0, 2.1, z * 0.09, 0.05], [0.86, 2.42, z * 0.3, 0.045], [0.78, 2.78, z * 0.44, 0.02]], c, 5); m.cone([0.95, 2.22, z * 0.17], [1.25, 2.45, z * 0.26], 0.038, c); m.cone([0.86, 2.42, z * 0.3], [1.12, 2.72, z * 0.46], 0.036, c); m.cone([0.84, 2.5, z * 0.33], [0.55, 2.74, z * 0.42], 0.034, c); } else m.tube([[0.98, 2.1, z * 0.075, 0.052], [0.78, 2.4, z * 0.095, 0.042], [0.52, 2.68, z * 0.12, 0.028], [0.36, 2.8, z * 0.13, 0.008]], function (k) { return k ? '#3a2c28' : '#54403a'; }, 6); });
            if (has('hump')) { m.part('hump'); m.ball([-0.2, 1.62, 0], [0.42, 0.36, 0.25], '#94664a', 2); }
            return 'land';
        },
        turtle: function (m, has) {
            seabed(m, 1.75); m.part('body'); var skin = '#7f9a5c';
            m.ball([-0.12, 0.98, 0], [1.02, 0.44, 0.84], function (n) { return n[1] < -0.12 ? '#efe0ae' : n[1] < 0.18 ? '#4f6a3c' : Math.abs(n[2]) < 0.28 ? '#7d8f45' : '#66813f'; }, 2);
            [-0.72, -0.28, 0.16, 0.58].forEach(function (x, i) { var y = 0.98 + 0.44 * Math.sqrt(1 - Math.pow((x + 0.12) / 1.02, 2)); m.ball([x, y - 0.02, 0], [0.19, 0.045, 0.2], i % 2 ? '#a59a4e' : '#94903f'); if (i) both(function (z) { m.ball([x - 0.2, y - 0.09, z * 0.45], [0.18, 0.05, 0.16], '#8b9a4c'); }); });
            m.tube([[0.72, 0.92, 0, 0.2, 0.2], [1.02, 1.0, 0, 0.19, 0.19], [1.18, 1.05, 0, 0.2, 0.2]], skin, 8); m.ball([1.34, 1.1, 0], [0.31, 0.26, 0.25], function (n) { return n[1] > 0.3 ? '#8a6f45' : n[1] < -0.45 ? '#ecdca9' : skin; }, 2); both(function (z) { eye(m, [1.44, 1.17, z * 0.2], 0.075, z); });
            m.tube([[1.5, 1.04, 0, 0.17, 0.13], [1.66, 1.02, 0, 0.1, 0.1], [1.72, 0.92, 0, 0.02]], '#d8c27c', 7); m.tube([[1.38, 0.9, 0, 0.15, 0.05], [1.58, 0.86, 0, 0.09, 0.04], [1.64, 0.86, 0, 0.02]], '#c9b06a', 6); m.cone([-1.05, 0.88, 0], [-1.36, 0.82, 0], 0.1, skin); both(function (z) { m.sheet([[-0.72, 0.86, z * 0.5], [-0.98, 0.8, z * 0.86], [-1.3, 0.76, z * 0.98], [-1.28, 0.78, z * 0.74], [-0.98, 0.86, z * 0.4]], '#6f8a4e', 0.09); });
            m.part(has('toes') ? 'toes' : 'flippers'); both(function (z) { if (has('toes')) { m.tube([[0.5, 0.84, z * 0.55, 0.2], [0.72, 0.62, z * 0.92, 0.15], [0.78, 0.34, z * 1.05, 0.13]], '#a9b872', 7); m.ball([0.84, 0.28, z * 1.07], [0.2, 0.1, 0.18], '#a9b872'); for (var k = -2; k <= 2; k++) { m.ball([1.0, 0.26, z * 1.07 + k * 0.08], [0.09, 0.06, 0.045], '#bccb84', 0); m.cone([1.06, 0.26, z * 1.07 + k * 0.08], [1.18, 0.2, z * 1.07 + k * 0.095], 0.03, '#3d3a2e', 4); } } else m.sheet([[0.66, 0.92, z * 0.52], [0.86, 0.86, z * 0.86], [0.7, 0.72, z * 1.32], [0.22, 0.56, z * 1.74], [0.12, 0.6, z * 1.62], [0.36, 0.78, z * 1.1], [0.36, 0.88, z * 0.66]], '#6f8a4e', 0.1); });
            if (has('teeth')) { m.part('teeth'); both(function (z) { for (var i = 0; i < 4; i++) { var x = 1.48 + i * 0.055, w = 0.165 - i * 0.024; m.cone([x, 1.0, z * w], [x, 0.865, z * (w + 0.012)], 0.036, '#ffffff', 4); } }); }
            if (has('gills')) { m.part('gills'); both(function (z) { for (var i = 0; i < 3; i++) { var x = 1.08 - i * 0.1; m.tube([[x + 0.02, 1.14, z * 0.15, 0.022], [x - 0.02, 1.02, z * 0.205, 0.032], [x + 0.02, 0.9, z * 0.17, 0.022]], '#d8584f', 5); } }); }
            return 'sea';
        },
        frog: function (m, has) {
            island(m, 1.55); tuft(m, 1.15, 0.8, 1.2); tuft(m, -1.05, -0.95, 1.3); pebble(m, 1.1, -0.75, 0.14); m.part('body'); var G = '#7a8a3f', L = '#93a352', P = '#efe5bf';
            m.tube([[-0.82, 0.42, 0, 0.2, 0.16], [-0.55, 0.55, 0, 0.42, 0.32], [-0.1, 0.7, 0, 0.5, 0.4], [0.35, 0.88, 0, 0.44, 0.34], [0.72, 1.0, 0, 0.4, 0.24], [0.98, 1.0, 0, 0.24, 0.13], [1.06, 0.99, 0, 0.1, 0.06]], function (i, a) { return a > 0.56 && a < 0.94 ? P : a > 0.18 && a < 0.32 ? L : G; }, 12);
            both(function (z) { m.ball([0.6, 1.22, z * 0.27], [0.18, 0.18, 0.16], G); m.ball([0.65, 1.25, z * 0.34], 0.125, '#e9b949'); m.ball([0.7, 1.26, z * 0.41], [0.07, 0.05, 0.055], '#1b1a1c'); m.tube([[1.05, 0.95, z * 0.06, 0.018], [0.92, 0.93, z * 0.29, 0.018], [0.58, 0.88, z * 0.42, 0.018]], '#4b5527', 4); [[-0.3, 1.06, 0.18], [0.1, 1.13, 0.2], [-0.6, 0.86, 0.12]].forEach(function (p) { m.ball([p[0], p[1] - 0.03, z * p[2]], [0.09, 0.04, 0.06], '#57652b', 0); }); });
            m.part('eardrum'); both(function (z) { m.ball([0.38, 1.0, z * 0.415], [0.1, 0.1, 0.035], '#b3a061'); m.ball([0.38, 1.0, z * 0.435], [0.05, 0.05, 0.03], '#8d7b45', 0); });
            m.part('legs'); both(function (z) { m.tube([[0.42, 0.72, z * 0.36, 0.14], [0.5, 0.42, z * 0.58, 0.1], [0.62, 0.08, z * 0.52, 0.065]], G, 7); [-0.75, -0.25, 0.25, 0.75].forEach(function (w) { m.tube([[0.62, 0.06, z * 0.52, 0.045], [0.62 + cos(w) * 0.26, 0.03, z * 0.52 + sin(w) * 0.26, 0.026]], L, 5); });
                m.tube([[-0.5, 0.52, z * 0.32, 0.22], [-0.1, 0.52, z * 0.66, 0.2], [0.12, 0.4, z * 0.82, 0.13]], G, 7); m.tube([[0.12, 0.4, z * 0.82, 0.12], [-0.35, 0.22, z * 0.82, 0.11], [-0.68, 0.12, z * 0.74, 0.07]], L, 7); m.tube([[-0.68, 0.12, z * 0.74, 0.07], [-0.2, 0.06, z * 0.92, 0.06]], G, 6); m.sheet([[-0.24, 0.06, z * 0.88], [0.12, 0.03, z * 0.72], [0.2, 0.03, z * 0.88], [0.24, 0.03, z * 1.02], [0.16, 0.03, z * 1.16], [-0.24, 0.06, z * 0.98]], L, 0.05); });
            if (has('tail')) { m.part('tail'); m.tube([[-0.76, 0.44, 0, 0.17, 0.17], [-1.05, 0.34, 0.06, 0.13, 0.15], [-1.35, 0.34, 0.2, 0.08, 0.12], [-1.62, 0.5, 0.3, 0.02, 0.04]], '#a8b562', 7); }
            if (has('ears')) { m.part('ears'); both(function (z) { m.tube([[0.34, 1.16, z * 0.27, 0.15, 0.1], [0.24, 1.42, z * 0.4, 0.11, 0.07], [0.16, 1.7, z * 0.5, 0.02]], '#7a8a3f', 6); m.tube([[0.4, 1.2, z * 0.3, 0.08, 0.06], [0.3, 1.4, z * 0.42, 0.06, 0.05], [0.22, 1.58, z * 0.48, 0.01]], '#f0a99e', 5); }); }
            if (has('whiskers')) { m.part('whiskers'); both(function (z) { [0.16, 0, -0.16].forEach(function (d) { m.tube([[0.93, 1.0 + d * 0.2, z * 0.25, 0.024], [1.0, 1.02 + d * 0.9, z * 0.6, 0.02], [0.98, 0.98 + d * 1.5, z * 0.9, 0.012]], '#fffdf6', 4); }); }); }
            return 'land';
        },
        clownfish: function (m, has) {
            seabed(m, 1.6); m.part('body'); var O = '#f47a22', W = '#fffaf0', K = '#2a2226';
            m.tube([[1.22, 1.2, 0, 0.06, 0.08], [1.05, 1.22, 0, 0.18, 0.26], [0.78, 1.24, 0, 0.27, 0.46], [0.66, 1.25, 0, 0.29, 0.52], [0.46, 1.26, 0, 0.31, 0.58], [0.36, 1.26, 0, 0.32, 0.6], [0.0, 1.26, 0, 0.31, 0.62], [-0.08, 1.26, 0, 0.3, 0.61], [-0.32, 1.25, 0, 0.27, 0.54], [-0.4, 1.25, 0, 0.25, 0.5], [-0.72, 1.23, 0, 0.16, 0.32], [-0.78, 1.23, 0, 0.14, 0.28], [-0.94, 1.22, 0, 0.1, 0.2], [-1.02, 1.22, 0, 0.09, 0.2]], function (i) { return i === 3 || i === 7 || i === 11 ? W : i === 2 || i === 4 || i === 6 || i === 8 || i === 10 || i === 12 ? (i === 2 || i === 6 || i === 10 ? O : O) : O; }, 12);
            both(function (z) { eye(m, [0.94, 1.34, z * 0.2], 0.09, z); }); m.tube([[1.24, 1.16, 0.05, 0.02], [1.24, 1.16, -0.05, 0.02]], '#a9471a', 4);
            var fin = function (pts, c, edge) { m.sheet(pts, c, 0.05); for (var i = 0; i < edge.length - 1; i++) { var a = edge[i], b = edge[i + 1]; m.tube([[a[0], a[1], a[2], 0.03], [b[0], b[1], b[2], 0.03]], K, 4); } };
            fin([[0.42, 1.78, 0], [0.3, 2.06, 0], [0.02, 2.1, 0], [-0.12, 1.98, 0], [-0.38, 2.08, 0], [-0.62, 1.92, 0], [-0.66, 1.52, 0], [-0.1, 1.8, 0]], O, [[0.42, 1.8, 0], [0.3, 2.06, 0], [0.02, 2.1, 0], [-0.12, 1.98, 0], [-0.38, 2.08, 0], [-0.62, 1.92, 0]]);
            fin([[-0.18, 0.76, 0], [-0.32, 0.5, 0], [-0.6, 0.56, 0], [-0.68, 0.94, 0]], O, [[-0.2, 0.74, 0], [-0.32, 0.5, 0], [-0.6, 0.56, 0], [-0.68, 0.92, 0]]); both(function (z) { fin([[0.42, 0.74, z * 0.1], [0.36, 0.46, z * 0.22], [0.14, 0.4, z * 0.24], [0.1, 0.72, z * 0.1]], O, [[0.36, 0.46, z * 0.22], [0.14, 0.4, z * 0.24]]); });
            m.part('gillcover'); both(function (z) { m.tube([[0.56, 1.56, z * 0.25, 0.022], [0.46, 1.36, z * 0.315, 0.03], [0.47, 1.12, z * 0.31, 0.03], [0.58, 0.94, z * 0.24, 0.022]], '#c9551a', 5); });
            m.part(has('tailflat') ? 'tailflat' : 'tail'); if (has('tailflat')) both(function (z) { fin([[-0.98, 1.22, 0], [-1.18, 1.23, z * 0.42], [-1.5, 1.25, z * 0.62], [-1.52, 1.23, z * 0.3], [-1.4, 1.22, 0]], O, [[-1.18, 1.23, z * 0.42], [-1.5, 1.25, z * 0.62], [-1.52, 1.23, z * 0.3], [-1.4, 1.22, 0]]); }); else fin([[-0.98, 1.38, 0], [-1.24, 1.66, 0], [-1.46, 1.58, 0], [-1.56, 1.22, 0], [-1.46, 0.86, 0], [-1.24, 0.78, 0], [-0.98, 1.06, 0]], O, [[-1.24, 1.66, 0], [-1.46, 1.58, 0], [-1.56, 1.22, 0], [-1.46, 0.86, 0], [-1.24, 0.78, 0]]);
            m.part(has('feathers') ? 'feathers' : 'sidefins'); both(function (z) { if (has('feathers')) { [0, 1, 2, 3, 4].forEach(function (i) { var w = 0.75 - i * 0.36, l = 0.78 - i * 0.05, dx = -cos(w) * l, dy = sin(w) * l, c = i % 2 ? '#8fb9dd' : '#b9d6ee', b = [0.22, 1.16, z * 0.32], t = [0.22 + dx, 1.16 + dy, z * 0.72], h = lerp(b, t, 0.55), nx = sin(w) * 0.1, ny = cos(w) * 0.1; m.sheet([b, [h[0] - nx, h[1] - ny, h[2]], t, [h[0] + nx, h[1] + ny, h[2]]], c, 0.035); }); m.ball([0.24, 1.16, z * 0.33], [0.14, 0.16, 0.06], '#6f9cc4'); } else fin([[0.24, 1.28, z * 0.31], [0.0, 1.34, z * 0.52], [-0.18, 1.16, z * 0.62], [-0.06, 0.96, z * 0.54], [0.22, 1.02, z * 0.31]], '#ff9440', [[0.0, 1.34, z * 0.52], [-0.18, 1.16, z * 0.62], [-0.06, 0.96, z * 0.54]]); });
            if (has('spout')) { m.part('spout'); m.ball([0.78, 1.72, 0], [0.13, 0.06, 0.1], '#7a3a18'); m.tube([[0.78, 1.72, 0, 0.05], [0.78, 2.12, 0, 0.07]], '#9fd8f2', 6); [0, 1, 2, 3, 4].forEach(function (i) { var w = i * 1.257; m.tube([[0.78, 2.1, 0, 0.05], [0.78 + cos(w) * 0.2, 2.3, sin(w) * 0.2, 0.045], [0.78 + cos(w) * 0.34, 2.16, sin(w) * 0.34, 0.02]], '#bfe7f8', 5); }); }
            return 'sea';
        },
        sunflower: function (m, has) {
            island(m, 1.25, -0.7); tuft(m, 0.85, 0.55, 1.1); tuft(m, -0.8, -0.6, 1); pebble(m, 0.75, -0.6, 0.12); m.part('stem'); var S = '#6f9f43';
            m.tube([[0, -0.05, 0, 0.1], [0.02, 0.7, 0, 0.085], [-0.03, 1.4, 0, 0.075], [0.02, 1.95, 0, 0.07], [0.14, 2.2, 0, 0.07], [0.3, 2.28, 0, 0.09]], S, 7);
            var leaf = function (x, y, z, w, l, c) { var dx = cos(w), dz = sin(w), t = function (a, b, h) { return [x + dx * a * l - dz * b * l, y + h, z + dz * a * l + dx * b * l]; }; m.tube([[x, y, z, 0.03], t(0.3, 0, 0.12).concat([0.025])], S, 5); m.sheet([t(0.25, 0, 0.11), t(0.42, 0.3, 0.16), t(0.72, 0.26, 0.12), t(1.08, 0, -0.06), t(0.72, -0.26, 0.12), t(0.42, -0.3, 0.16)], c, 0.03); };
            m.part('leaves'); leaf(0.02, 0.62, 0, 2.3, 0.85, '#5f9a3c'); leaf(-0.01, 0.95, 0, -0.5, 0.85, '#6cab45'); leaf(-0.03, 1.3, 0, 3.7, 0.75, '#5f9a3c'); leaf(-0.01, 1.62, 0, 0.9, 0.62, '#6cab45');
            m.part('flower'); var c = [0.42, 2.3, 0], ax = unit([1, 0.12, 0]), up = unit([-0.12, 1, 0]), sd = [0, 0, 1], at = function (r, w, d) { return add(add(c, mul(ax, d)), add(mul(up, r * cos(w)), mul(sd, r * sin(w)))); };
            for (var i = 0; i < 32; i++) { var w = i / 32 * 2 * PI, out = i % 2, l = out ? 0.74 : 0.68, d = out ? -0.02 : 0.03; m.sheet([at(0.3, w, d), at(0.46, w + 0.12, d + 0.03), at(l, w, d - 0.03), at(0.46, w - 0.12, d + 0.03)], out ? '#f6b41e' : '#ffcf3a', 0.022); }
            for (i = 0; i < 12; i++) { w = i / 12 * 2 * PI; m.sheet([at(0.2, w, -0.06), at(0.34, w + 0.16, -0.08), at(0.52, w, -0.1), at(0.34, w - 0.16, -0.08)], S, 0.02); }
            var disk = function (r, d) { var a = []; for (var k = 0; k < 14; k++) a.push(at(r, k / 14 * 2 * PI, d)); return a; }; m.sheet(disk(0.36, 0.02), '#7a4a22', 0.14); m.sheet(disk(0.25, 0.1), '#5f3718', 0.05); m.sheet(disk(0.13, 0.13), '#8f5f2c', 0.05); m.sheet(disk(0.22, -0.08), S, 0.1);
            for (i = 0; i < 14; i++) m.ball(at(0.305, i / 14 * 2 * PI, 0.1), 0.035, '#d99a2b', 0);
            m.part('roots'); [[0.62, 0.3, -1.0], [-0.55, 0.5, -1.02], [0.1, -0.68, -1.0], [-0.42, -0.4, -1.1], [0.35, 0.62, -0.95]].forEach(function (p) { m.tube([[p[0] * 0.55, -0.66, p[1] * 0.55, 0.055], [p[0] * 0.8, p[2] + 0.05, p[1] * 0.8, 0.045], [p[0], p[2] - 0.22, p[1], 0.012]], '#efdcb4', 5); }); m.tube([[0, -0.6, 0, 0.12], [0.02, -1.05, 0, 0.08], [-0.02, -1.5, 0.02, 0.015]], '#e6cf9f', 6);
            if (has('rootleaf')) { m.part('rootleaf'); [[0.04, -1.2, 0, 0.2], [-0.03, -1.32, 0, 2.3], [0.02, -1.08, 0, 4.3], [0.5, -1.0, 0.24, 0.6], [-0.44, -1.02, 0.4, 2.5]].forEach(function (q) { leaf(q[0], q[1], q[2], q[3], 0.46, '#7cc04e'); }); }
            if (has('cones')) { m.part('cones'); [[-0.42, 0.78, 0.46], [0.5, 1.02, -0.36]].forEach(function (p) { m.tube([[p[0] * 0.05, p[1] + 0.32, p[2] * 0.05, 0.03], [p[0], p[1] + 0.22, p[2], 0.03]], '#8a6038', 5); m.lathe([p[0], p[1] - 0.26, p[2]], [[0, 0], [0.09, 0.05], [0.18, 0.12], [0.13, 0.15], [0.2, 0.24], [0.14, 0.27], [0.18, 0.36], [0.11, 0.39], [0.12, 0.46], [0, 0.52]], function (i) { return i % 2 ? '#a8713d' : '#7f5128'; }, 9); }); }
            if (has('thorns')) { m.part('thorns'); for (i = 0; i < 9; i++) { var y = 0.22 + i * 0.19, v = i * 2.4; m.cone([cos(v) * 0.05, y, sin(v) * 0.05], [cos(v) * 0.25, y + 0.07, sin(v) * 0.25], 0.055, '#b5482f', 5); } }
            return 'plant';
        },
        mushroom: function (m, has) {
            island(m, 1.45, -0.7); tuft(m, 1.05, 0.55, 1); tuft(m, -0.95, -0.8, 1.1); for (var i = 0; i < 9; i++) { var w = i * 2.4, r = 0.75 + (i % 3) * 0.16; m.tube([[cos(w) * r - 0.2, 0.03, sin(w) * r, 0.022], [cos(w) * r + 0.2, 0.05, sin(w) * r + 0.12, 0.022]], '#ecd27a', 4); }
            m.part('body'); m.tube([[0, 0.12, 0, 0.2], [0.02, 0.6, 0, 0.165], [0, 1.25, 0, 0.15]], '#f7f1e6', 10); m.lathe([0, 0, 0], [[0.12, 0.62], [0.32, 0.66], [0.38, 0.44], [0.36, 0.14], [0.2, 0]].reverse(), function (i) { return i > 2 ? '#8a7a6a' : '#6f6054'; }, 9);
            var cap = function (k) { return function (i) { return ['#8d8278', '#7a6e64', '#665a51', '#584c45'][Math.min(3, i)]; }; }; m.lathe([0, 1.18, 0], [[0.84, 0], [0.86, 0.06], [0.74, 0.32], [0.46, 0.54], [0, 0.64]], cap(), 14); m.lathe([0, 1.18, 0], [[0.12, 0.12], [0.84, 0]], '#d99c92', 14);
            m.part('gills'); for (i = 0; i < 26; i++) { w = i / 26 * 2 * PI; m.sheet([[cos(w) * 0.16, 1.27, sin(w) * 0.16], [cos(w) * 0.82, 1.185, sin(w) * 0.82], [cos(w) * 0.74, 1.13, sin(w) * 0.74], [cos(w) * 0.18, 1.12, sin(w) * 0.18]], '#eab3a8', 0.02); }
            m.part('body'); m.ball([-0.72, 0.2, 0.62], [0.2, 0.26, 0.2], '#6f6054', 1); m.ball([-0.72, 0.33, 0.62], [0.13, 0.16, 0.13], '#584c45', 1);
            m.part('threads'); [[0.5, 0.3], [-0.5, 0.42], [0.05, -0.6], [-0.35, -0.35], [0.4, 0.62], [0.62, -0.25]].forEach(function (p, i) { m.tube([[p[0] * 0.6, -0.62, p[1] * 0.6, 0.03], [p[0] * 0.95, -0.92, p[1] * 0.8, 0.025], [p[0] * 0.7, -1.18, p[1] * 1.1, 0.01]], '#f3ecdc', 4); m.tube([[p[0] * 0.95, -0.92, p[1] * 0.8, 0.02], [p[0] * 1.25, -1.08, p[1] * 0.7, 0.008]], '#f3ecdc', 4); });
            if (has('leaves')) { m.part('leaves'); [0.4, 2.5, 4.6].forEach(function (w, i) { var y = 0.78 + i * 0.09, t = function (a, b, h) { return [cos(w) * (0.14 + a) - sin(w) * b, y + h, sin(w) * (0.14 + a) + cos(w) * b]; }; m.sheet([t(0, 0, 0), t(0.2, 0.17, 0.1), t(0.45, 0.15, 0.1), t(0.72, 0, -0.02), t(0.45, -0.15, 0.1), t(0.2, -0.17, 0.1)], i % 2 ? '#5f9a3c' : '#73b048', 0.035); }); }
            if (has('bloom')) { m.part('bloom'); m.tube([[0, 1.78, 0, 0.04], [0, 2.06, 0, 0.035]], '#6f9f43', 5); for (i = 0; i < 6; i++) { w = i / 6 * 2 * PI; m.ball([cos(w) * 0.17, 2.12, sin(w) * 0.17], [0.13, 0.05, 0.13], i % 2 ? '#ff8fb0' : '#ffa9c2'); } m.ball([0, 2.15, 0], 0.09, '#ffd34d'); }
            if (has('gillstop')) { m.part('gillstop'); for (i = 0; i < 16; i++) { w = i / 16 * 2 * PI; m.sheet([[0.2, 0.62], [0.46, 0.52], [0.74, 0.3], [0.87, 0.08], [0.93, 0.16], [0.82, 0.42], [0.52, 0.66], [0.22, 0.75]].map(function (q) { return [cos(w) * q[0], 1.18 + q[1], sin(w) * q[0]]; }), '#f0b3a7', 0.035); } }
            return 'plant';
        },
    };
    var api = {
        IDS: Object.keys(MAKE), Pen: Pen,
        build: function (id, wrong) { var list = wrong || [], m = Pen(), theme = MAKE[id](m, function (k) { return list.indexOf(k) >= 0; }); return m.done(theme); },
    };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.SpotModels = api;
})(this);
