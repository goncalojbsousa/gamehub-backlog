/** Chip Ra Lệnh · the scene: four places, tiles, rocks, samples, the rover with Chip on board, all drawn by code (docs/nghiep-vu/109-chip-ra-lenh.md). Game9K's own drawing. */
(function () {
    'use strict';
    var INK = '#1e1b4b', PITCH = 0.98, SP = Math.sin(PITCH), CP = Math.cos(PITCH), FAR = 15, TAU = Math.PI * 2;
    var THEMES = [
        { sky: ['#69c3f2', '#bfe8fb', '#fff1d6'], far: '#8fc78a', mid: '#6fb07c', ground: ['#efd196', '#dcb371'], tile: '#fff0cd', side: '#c99a58', dot: '#cfa566', rock: [148, 132, 120], ring: '#0f9f98' },
        { sky: ['#0d0f2e', '#1a1d4a', '#343a73'], far: '#6d739a', mid: '#848bb0', ground: ['#a9afc9', '#878ead'], tile: '#e2e6f3', side: '#767da0', dot: '#8c93b3', rock: [128, 134, 162], ring: '#0f9f98' },
        { sky: ['#e8a878', '#f5c99c', '#fde6c8'], far: '#cf7a52', mid: '#bb613f', ground: ['#e08a58', '#c96f43'], tile: '#ffd0a0', side: '#a9532f', dot: '#b9603a', rock: [176, 84, 56], ring: '#0b8f92' },
        { sky: ['#231c4d', '#4a5599', '#a9d3f2'], far: '#5a3a5c', mid: '#6d4158', ground: ['#a05f63', '#7c4552'], tile: '#e8b3a0', side: '#6b3a48', dot: '#7a4450', rock: [122, 70, 84], ring: '#0b8f92' },
    ];
    function rng(a) { return function () { a = (a + 0x6d2b79f5) >>> 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function rgb(c, k) { return 'rgb(' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }).join(',') + ')'; }
    function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

    // ─── Camera: x to the right, y towards the viewer, z up; one unit is one tile ───
    function Camera() { this.S = 60; this.ox = 0; this.oy = 0; this.cx = 0; this.cy = 0; }
    Camera.prototype.at = function (x, y, z) {
        var yy = y - this.cy, d = yy * CP + z * SP, k = FAR / (FAR - d) * this.S;
        return [this.ox + (x - this.cx) * k, this.oy + (yy * SP - z * CP) * k, d, k];
    };
    /** The board as large as it can be inside a box of the screen. */
    Camera.prototype.fit = function (w, h, box, most) {
        this.cx = (w - 1) / 2; this.cy = (h - 1) / 2; this.ox = 0; this.oy = 0; this.S = 1;
        var l = this.at(-0.62, h - 0.5, 0)[0], r = this.at(w - 0.38, h - 0.5, 0)[0], t = Math.min(this.at(0, -0.5, 0)[1], this.at(0, 0, 0.72)[1]), b = this.at(0, h - 0.42, 0)[1];
        this.S = Math.min((box.r - box.l) / (r - l), (box.b - box.t) / (b - t), most || 104);
        this.ox = (box.l + box.r) / 2; this.oy = (box.t + box.b) / 2 - (t + b) / 2 * this.S + Math.max(0, box.b - box.t - (b - t) * this.S) * 0.14; this.top = this.oy + t * this.S;
    };
    function poly(g, pts) { g.beginPath(); for (var i = 0; i < pts.length; i++) g[i ? 'lineTo' : 'moveTo'](pts[i][0], pts[i][1]); g.closePath(); }
    /** A square with round corners lying on the ground, as screen points. */
    function pad(cam, x, y, half, round, z) {
        var o = [], c = half - round;
        [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(function (q) { for (var i = 0; i <= 4; i++) { var a = (q[2] + i / 4) * Math.PI / 2; o.push(cam.at(x + q[0] * c + Math.cos(a) * round, y + q[1] * c + Math.sin(a) * round, z)); } });
        return o;
    }
    function disc(cam, x, y, r, z) { var o = []; for (var i = 0; i < 28; i++) o.push(cam.at(x + Math.cos(i / 28 * TAU) * r, y + Math.sin(i / 28 * TAU) * r, z)); return o; }

    // ─── Backdrops ───
    function hills(g, w, y, h, color, seed, flat) {
        var r = rng(seed), x = -20; g.fillStyle = color; g.beginPath(); g.moveTo(-20, y + 4);
        while (x < w + 40) {
            var step = h * (1.1 + r() * 1.6), top = h * (0.35 + r() * 0.65);
            if (flat) { g.lineTo(x + step * 0.18, y - top); g.lineTo(x + step * 0.62, y - top * (0.94 + r() * 0.06)); g.lineTo(x + step * 0.84, y - top * 0.2); } else g.quadraticCurveTo(x + step / 2, y - top * 1.7, x + step, y - h * 0.08);
            x += step;
        }
        g.lineTo(w + 60, y + 4); g.closePath(); g.fill();
    }
    function sky(g, w, h, hz, t, n) {
        var q = g.createLinearGradient(0, 0, 0, hz), r = rng(n * 7 + 5), i, u = Math.min(w, 620); q.addColorStop(0, t.sky[0]); q.addColorStop(0.55, t.sky[1]); q.addColorStop(1, t.sky[2]); g.fillStyle = q; g.fillRect(0, 0, w, hz + 2);
        if (n === 1 || n === 3) for (i = 0; i < (n === 1 ? 90 : 34); i++) { g.globalAlpha = 0.35 + r() * 0.65; g.fillStyle = '#fff'; g.beginPath(); g.arc(r() * w, r() * hz * (n === 1 ? 0.95 : 0.5), 0.5 + r() * 1.1, 0, TAU); g.fill(); } g.globalAlpha = 1;
        if (n === 0) { // clouds and the sun
            g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(w * 0.84, hz * 0.4, u * 0.085, 0, TAU); g.fill(); g.fillStyle = '#fff7d8'; g.beginPath(); g.arc(w * 0.84, hz * 0.4, u * 0.055, 0, TAU); g.fill();
            [[0.16, 0.5, 1], [0.55, 0.36, 0.72], [0.95, 0.74, 0.8]].forEach(function (c) { var s = u * 0.05 * c[2], x = c[0] * w, y = c[1] * hz; g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.ellipse(x, y, s * 1.9, s * 0.52, 0, 0, TAU); g.arc(x - s * 0.5, y - s * 0.4, s * 0.62, 0, TAU); g.arc(x + s * 0.42, y - s * 0.62, s * 0.82, 0, TAU); g.fill(); });
        }
        if (n === 1) { // the Earth, lit from the left
            var ex = w * 0.8, ey = hz * 0.46, er = Math.min(u * 0.085, hz * 0.3), e = g.createRadialGradient(ex, ey, er * 0.9, ex, ey, er * 1.7); e.addColorStop(0, 'rgba(120,190,255,.5)'); e.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = e; g.fillRect(ex - er * 2, ey - er * 2, er * 4, er * 4);
            g.save(); g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.clip(); g.fillStyle = '#2f86e0'; g.fillRect(ex - er, ey - er, er * 2, er * 2); g.fillStyle = '#58b878';
            [[-0.35, -0.3, 0.42, 0.3], [-0.1, 0.3, 0.26, 0.4], [0.5, -0.1, 0.3, 0.42]].forEach(function (c) { g.beginPath(); g.ellipse(ex + c[0] * er, ey + c[1] * er, c[2] * er, c[3] * er, 0.5, 0, TAU); g.fill(); });
            g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = er * 0.15; g.lineCap = 'round'; [[-0.8, -0.62, 0.1], [-0.55, 0.05, 0.5], [-0.3, 0.72, 0.55]].forEach(function (c) { g.beginPath(); g.moveTo(ex + c[0] * er, ey + c[1] * er); g.quadraticCurveTo(ex, ey + (c[1] - 0.18) * er, ex + c[2] * er, ey + c[1] * er); g.stroke(); });
            g.fillStyle = 'rgba(8,10,40,.62)'; g.beginPath(); g.arc(ex + er * 0.62, ey + er * 0.2, er * 1.12, 0, TAU); g.fill(); g.restore();
        }
        if (n === 2) { g.fillStyle = 'rgba(255,250,235,.4)'; g.beginPath(); g.arc(w * 0.2, hz * 0.44, u * 0.06, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(w * 0.2, hz * 0.44, u * 0.03, 0, TAU); g.fill(); }
        if (n === 3) { // on Mars the sky glows blue around the setting sun
            var sx = w * 0.3, sy = hz * 0.8, glow = g.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w * 0.42, hz * 0.8)); glow.addColorStop(0, 'rgba(236,248,255,.98)'); glow.addColorStop(0.16, 'rgba(178,222,255,.8)'); glow.addColorStop(0.5, 'rgba(120,170,235,.3)'); glow.addColorStop(1, 'rgba(120,170,235,0)'); g.fillStyle = glow; g.fillRect(0, 0, w, hz + 2);
            g.fillStyle = '#fff'; g.beginPath(); g.arc(sx, sy, u * 0.024, 0, TAU); g.fill();
        }
        var hh = Math.min(hz * 0.36, 74); hills(g, w, hz, hh, t.far, n * 11 + 3, n > 1); hills(g, w, hz + 2, hh * 0.52, t.mid, n * 13 + 8, n > 1);
        if (n === 0) for (i = 0; i < w / 46; i++) { var tx = r() * w, th = hh * (0.24 + r() * 0.2); g.fillStyle = i % 2 ? '#3f8a63' : '#4e9c6c'; g.beginPath(); g.moveTo(tx - th * 0.36, hz + 2); g.lineTo(tx, hz - th); g.lineTo(tx + th * 0.36, hz + 2); g.fill(); }
        q = g.createLinearGradient(0, hz, 0, h); q.addColorStop(0, t.ground[0]); q.addColorStop(1, t.ground[1]); g.fillStyle = q; g.fillRect(0, hz + 1, w, h - hz);
    }
    function crater(g, cam, x, y, r, t) {
        var a = disc(cam, x, y, r, 0), b = disc(cam, x, y + r * 0.12, r * 0.8, 0); g.fillStyle = 'rgba(255,255,255,.26)'; poly(g, a); g.fill(); g.fillStyle = t.side; g.globalAlpha = 0.42; poly(g, b); g.fill(); g.globalAlpha = 1;
    }

    // ─── Solid shapes ───
    var LIGHT = (function () { var v = [-0.5, 0.42, 0.95], n = Math.hypot(v[0], v[1], v[2]); return v.map(function (q) { return q / n; }); })();
    function normal(a, b, c) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = Math.hypot(n[0], n[1], n[2]) || 1; return [-n[0] / m, -n[1] / m, -n[2] / m]; } // y runs down the screen, so the hand turns over
    /** Draws the faces of a convex solid that look at us; faces wind so that their normal points out. */
    function solid(g, cam, faces, line) {
        faces.map(function (f) { var p = f.p.map(function (q) { return cam.at(q[0], q[1], q[2]); }), s = 0; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return { f: f, p: p, s: s, d: p.reduce(function (m, q) { return m + q[2]; }, 0) / p.length }; })
            .filter(function (q) { return q.s < 0; }).sort(function (a, b) { return a.d - b.d; }).forEach(function (q) {
                var n = normal(q.f.p[0], q.f.p[1], q.f.p[2]), lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
                g.fillStyle = rgb(q.f.c, q.f.flat || 0.66 + 0.44 * lit); poly(g, q.p); g.fill(); g.strokeStyle = line ? INK : g.fillStyle; g.lineWidth = line || 0.8; g.stroke();
            });
    }
    function sphere() { // an icosahedron split once: 80 small triangles
        var p = (1 + Math.sqrt(5)) / 2, v = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].map(unit), mid = {}, out = [];
        function unit(a) { var m = Math.hypot(a[0], a[1], a[2]); return [a[0] / m, a[1] / m, a[2] / m]; }
        function half(a, b) { var k = Math.min(a, b) + '_' + Math.max(a, b); if (mid[k] === undefined) { mid[k] = v.length; v.push(unit([v[a][0] + v[b][0], v[a][1] + v[b][1], v[a][2] + v[b][2]])); } return mid[k]; }
        [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].forEach(function (f) { var a = half(f[0], f[1]), b = half(f[1], f[2]), c = half(f[2], f[0]); out.push([f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]); });
        return { v: v, f: out };
    }
    var BALL = null;
    function rockFaces(seed, color, size, x, y) {
        BALL = BALL || sphere(); var r = rng(seed * 31 + 7), wide = 0.4 + r() * 0.05, tall = 0.36 + r() * 0.2, spin = r() * TAU, cut = [], i;
        for (i = 0; i < 6; i++) { var a = r() * TAU, z = r() * 1.2 - 0.1, m = Math.hypot(1, z); cut.push([Math.cos(a) / m, Math.sin(a) / m, z / m, 0.72 + r() * 0.16]); }
        var v = BALL.v.map(function (p) { // flat cuts make a stone out of a ball
            var q = [p[0] * Math.cos(spin) - p[1] * Math.sin(spin), p[0] * Math.sin(spin) + p[1] * Math.cos(spin), p[2]], k = 1; cut.forEach(function (c) { var d = q[0] * c[0] + q[1] * c[1] + q[2] * c[2]; if (d > c[3]) k = Math.min(k, c[3] / d); });
            return [x + q[0] * k * wide * size, y + q[1] * k * wide * size, Math.max(0, (q[2] * k * 0.8 + 0.5) * tall * size)];
        });
        return BALL.f.map(function (f) { return { p: [v[f[0]], v[f[1]], v[f[2]]], c: color }; });
    }
    function rock(g, cam, seed, color, x, y, size) {
        var faces = rockFaces(seed, color, size || 1, x, y), line = Math.max(1.6, cam.S * 0.045);
        g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = line * 2; faces.forEach(function (f) { poly(g, f.p.map(function (q) { return cam.at(q[0], q[1], q[2]); })); g.stroke(); }); solid(g, cam, faces, 0);
    }

    // ─── The rover ───
    // u to its right, v forward, z up; turned by the heading and put on the ground.
    function box(u0, u1, v0, v1, z0, z1, c, inset, flat) {
        var i = inset || 0, b = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], t = [[u0 + i, v0 + i], [u1 - i, v0 + i], [u1 - i, v1 - i], [u0 + i, v1 - i]], f = [{ p: t.map(function (q) { return [q[0], q[1], z1]; }), c: c, flat: flat }];
        for (var k = 0; k < 4; k++) { var n = (k + 1) % 4; f.push({ p: [[b[k][0], b[k][1], z0], [b[n][0], b[n][1], z0], [t[n][0], t[n][1], z1], [t[k][0], t[k][1], z1]], c: c, flat: flat }); }
        return f;
    }
    function wheel(u, v, roll) {
        var f = [], r = 0.135, w = 0.075, a = [], b = [], i, n = 12;
        for (i = 0; i < n; i++) { var q = i / n * TAU; a.push([u - w, v + Math.cos(q) * r, r + Math.sin(q) * r]); b.push([u + w, v + Math.cos(q) * r, r + Math.sin(q) * r]); }
        f.push({ p: b.slice(), c: [92, 90, 130] }, { p: a.slice().reverse(), c: [92, 90, 130] });
        for (i = 0; i < n; i++) { var j = (i + 1) % n, dark = Math.floor(i + roll * 4) % 2 ? 1 : 0; f.push({ p: [a[i], a[j], b[j], b[i]], c: dark ? [48, 46, 86] : [70, 68, 112] }); }
        return f;
    }
    function hub(u, v) { var f = [], r = 0.062, a = [], s = u > 0 ? 1 : -1; for (var i = 0; i < 10; i++) { var q = i / 10 * TAU * s; a.push([u + s * 0.078, v + Math.cos(q) * r, 0.135 + Math.sin(q) * r]); } f.push({ p: a, c: [255, 190, 60] }); return f; }
    var CREAM = [255, 246, 226], TEAL = [30, 178, 170], ORANGE = [255, 138, 46], DARK = [74, 72, 118], GLASS = [120, 190, 250];
    var PARTS = null;
    function parts(roll) {
        PARTS = PARTS || [
            { at: [0, 0, 0.2], f: box(-0.2, 0.2, -0.36, 0.36, 0.12, 0.25, DARK) },
            { at: [0, -0.02, 0.33], f: box(-0.29, 0.29, -0.38, 0.36, 0.24, 0.42, CREAM, 0.035) },
            { at: [0, 0.4, 0.24], f: box(-0.31, 0.31, 0.34, 0.43, 0.15, 0.28, ORANGE, 0.012) },
            { at: [-0.17, 0.385, 0.35], f: box(-0.235, -0.105, 0.3, 0.385, 0.29, 0.385, [255, 226, 110], 0.012, 1.05) },
            { at: [0.17, 0.385, 0.35], f: box(0.105, 0.235, 0.3, 0.385, 0.29, 0.385, [255, 226, 110], 0.012, 1.05) },
            { at: [0, -0.3, 0.47], f: box(-0.25, 0.25, -0.37, -0.2, 0.42, 0.5, GLASS, 0.02) },
        ];
        var w = []; [-0.27, 0, 0.27].forEach(function (v) { [-0.355, 0.355].forEach(function (u) { w.push({ at: [u, v, 0.13], f: wheel(u, v, roll).concat(hub(u, v)) }); }); });
        return PARTS.concat(w);
    }
    var HEAD = null;
    /** Chip's head from docs/brand/chip-fox, drawn in pieces so that it can look where the rover goes. */
    function head() {
        if (HEAD) return HEAD; var P = function (d) { return new Path2D(d); };
        HEAD = {
            scarf: P('M58 120Q100 140 142 120L144 133Q100 154 56 133Z'),
            ears: [P('M50 70Q46 40 42 10Q67.3 27.6 88 42Z'), P('M150 70Q154 40 158 10Q132.7 27.6 112 42Z')], inner: [P('M54.5 60.8Q52.8 45.1 51 29.3Q63.2 37.4 75.4 45.4Z'), P('M145.5 60.8Q147.3 45.1 149 29.3Q136.8 37.4 124.6 45.4Z')],
            tips: [P('M44.9 31.6Q43.4 20.8 42 10Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z'), P('M155.1 31.6Q156.6 20.8 158 10Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z')],
            skull: P('M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z'),
            cheeks: P('M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z'), nose: P('M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z'), mouth: P('M91 105Q95.5 111 100 105Q104.5 111 109 105'), oh: P('M95 106Q100 102 105 106Q106 114 100 115Q94 114 95 106Z'),
        };
        return HEAD;
    }
    /** (x, y) is the chin; heading 0 is away from us, half a turn is towards us. */
    function chip(g, x, y, size, heading, mood, blink) {
        var H = head(), k = size / 156, look = Math.sin(heading), front = -Math.cos(heading), i, j; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-100, -134); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 4.6;
        g.fillStyle = '#2563eb'; g.fill(H.scarf); g.stroke(H.scarf);
        for (i = 0; i < 2; i++) { g.fillStyle = '#f97316'; g.fill(H.ears[i]); if (front > -0.3) { g.fillStyle = '#fff7ed'; g.fill(H.inner[i]); } g.stroke(H.ears[i]); g.fillStyle = '#7c2d12'; g.fill(H.tips[i]); g.stroke(H.tips[i]); }
        g.fillStyle = '#f97316'; g.fill(H.skull);
        if (front > -0.55) {
            g.save(); g.clip(H.skull); g.translate(100 + look * 34, 0); g.scale(0.62 + 0.38 * Math.max(0, front), 1); g.translate(-100, 0);
            g.fillStyle = '#fff7ed'; g.fill(H.cheeks);
            for (j = -1; j < 2; j += 2) {
                g.fillStyle = '#fff7ed'; g.beginPath(); g.ellipse(100 + 20 * j, 62, 6, 3.6, 0.25 * j, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath();
                if (blink || mood === 'happy') { g.lineWidth = 5; g.arc(100 + 22 * j, 86, 8, Math.PI, TAU); g.stroke(); } else { g.ellipse(100 + 22 * j, 82, 9, mood === 'oops' ? 13 : 11.5, 0, 0, TAU); g.fill(); g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(102.4 + 22 * j, 78, 3.4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(96.5 + 22 * j, 87, 2, 0, TAU); g.fill(); }
                g.fillStyle = 'rgba(251,113,133,.85)'; g.beginPath(); g.ellipse(100 + 40 * j, 100, 7.5, 4.5, 0, 0, TAU); g.fill();
            }
            g.fillStyle = INK; g.fill(H.nose); g.lineWidth = 3; if (mood === 'oops') g.fill(H.oh); else g.stroke(H.mouth); g.restore();
        }
        g.lineWidth = 4.6; g.stroke(H.skull); g.restore();
    }
    /** Rover at x, y with a heading in radians; o: roll, lift, tilt, mood, blink. */
    function rover(g, cam, x, y, a, o) {
        var c = Math.cos(a), s = Math.sin(a), up = 0.12 + (o.lift || 0), nod = o.nod || 0, line = Math.max(1, cam.S * 0.026);
        function put(q) { return [x + q[0] * c + q[1] * s, y + q[0] * s - q[1] * c, q[2] + up + nod * q[1]]; }
        g.save(); g.lineJoin = 'round'; g.fillStyle = 'rgba(20,14,50,.3)'; poly(g, [[-0.44, -0.44], [0.44, -0.44], [0.44, 0.46], [-0.44, 0.46]].map(function (q) { var w = put([q[0], q[1], 0]); return cam.at(w[0] + 0.05, w[1] + 0.05, 0.13); })); g.fill();
        if (o.beam) { var l = [put([-0.2, 0.42, 0.13]), put([0.2, 0.42, 0.13]), put([0.52, 1.25, 0.13]), put([-0.52, 1.25, 0.13])].map(function (w) { return cam.at(w[0], w[1], 0.14); }), m = g.createLinearGradient((l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2, (l[2][0] + l[3][0]) / 2, (l[2][1] + l[3][1]) / 2); m.addColorStop(0, 'rgba(255,240,160,.65)'); m.addColorStop(1, 'rgba(255,240,160,0)'); g.fillStyle = m; poly(g, l); g.fill(); }
        var list = parts(o.roll || 0).map(function (p) { var w = put(p.at); return { d: (w[1] - y) * CP + w[2] * SP, go: function () { solid(g, cam, p.f.map(function (f) { return { p: f.p.map(put), c: f.c, flat: f.flat }; }), line); } }; });
        var seat = put([0, 0.03, 0.42]), sd = (seat[1] - y) * CP + 0.62 * SP;
        list.push({ d: sd, go: function () { var q = cam.at(seat[0], seat[1], seat[2]); chip(g, q[0], q[1] + q[3] * 0.02, q[3] * 0.86, a, o.mood, o.blink); } });
        [[-0.2, -0.29, 0.86, 'cam'], [0.21, -0.3, 0.78, 'dish']].forEach(function (t) {
            var b = put([t[0], t[1], 0.48]), e = put([t[0], t[1], t[2]]); list.push({ d: (b[1] - y) * CP + 0.6 * SP + (b[1] > seat[1] ? 0.02 : -0.3), go: function () {
                var p = cam.at(b[0], b[1], b[2]), q = cam.at(e[0], e[1], e[2]), k = q[3]; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = k * 0.075; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.strokeStyle = '#d9dcf0'; g.lineWidth = k * 0.032; g.stroke(); g.lineWidth = line; g.strokeStyle = INK;
                if (t[3] === 'cam') { g.fillStyle = '#fff6e2'; g.beginPath(); g.roundRect(q[0] - k * 0.12, q[1] - k * 0.1, k * 0.24, k * 0.14, k * 0.04); g.fill(); g.stroke(); if (Math.cos(a) < 0.5) { var z = Math.sin(a) * k * 0.05; g.fillStyle = '#2478c4'; g.beginPath(); g.arc(q[0] + z - k * 0.045, q[1] - k * 0.03, k * 0.032, 0, TAU); g.arc(q[0] + z + k * 0.05, q[1] - k * 0.03, k * 0.032, 0, TAU); g.fill(); } }
                else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(q[0], q[1] - k * 0.03, k * 0.13, k * 0.1, -0.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#1eb2aa'; g.beginPath(); g.arc(q[0] + k * 0.015, q[1] - k * 0.05, k * 0.035, 0, TAU); g.fill(); }
            } });
        });
        list.sort(function (p, q) { return p.d - q.d; }).forEach(function (p) { p.go(); }); g.restore();
    }

    // ─── Things on the board ───
    var GEM = [[44, 205, 190], [255, 120, 170], [255, 196, 60]];
    function sample(g, cam, x, y, t, n, grow) {
        var z = 0.44 + Math.sin(t * 2.4 + n) * 0.045, a = t * 1.1 + n, r = 0.155 * (grow || 1), h = 0.25 * (grow || 1), ring = [], f = [], i, c = GEM[n % 3];
        g.fillStyle = 'rgba(20,14,50,.25)'; poly(g, disc(cam, x, y, 0.15, 0.13)); g.fill();
        for (i = 0; i < 6; i++) ring.push([x + Math.cos(a + i / 6 * TAU) * r, y + Math.sin(a + i / 6 * TAU) * r, z + h * 0.22]);
        for (i = 0; i < 6; i++) { var j = (i + 1) % 6; f.push({ p: [ring[i], ring[j], [x, y, z + h]], c: c }, { p: [ring[j], ring[i], [x, y, z - h * 1.15]], c: c }); }
        g.lineJoin = 'round'; solid(g, cam, f, Math.max(1, cam.S * 0.026)); var q = cam.at(x - 0.06, y, z + h * 0.5); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(q[0], q[1], q[3] * 0.024, 0, TAU); g.fill();
    }
    function flag(g, cam, x, y, t, up) {
        var b = cam.at(x + 0.33, y - 0.34, 0.12), e = cam.at(x + 0.33, y - 0.34, 1.12), k = b[3], n, i; g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = k * 0.085; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(e[0], e[1]); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = k * 0.035; g.stroke();
        var y0 = e[1] + k * 0.04 + (1 - up) * k * 0.12, w = k * 0.44, h = k * 0.29; g.beginPath(); g.moveTo(e[0], y0); for (i = 1; i <= 8; i++) { n = i / 8; g.lineTo(e[0] - w * n, y0 + Math.sin(t * 4 - n * 4) * k * 0.03 * n); } for (i = 8; i >= 0; i--) { n = i / 8; g.lineTo(e[0] - w * n, y0 + h + Math.sin(t * 4 - n * 4) * k * 0.03 * n); } g.closePath(); g.fillStyle = '#2f7df0'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1, k * 0.03); g.stroke();
        var sx = e[0] - w * 0.5, sy = y0 + h * 0.5 + Math.sin(t * 4 - 2) * k * 0.015; g.strokeStyle = '#fff'; g.lineWidth = k * 0.035; g.beginPath(); g.arc(sx, sy, k * 0.078, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx, sy, k * 0.03, 0, TAU); g.fill(); g.restore();
    }
    function tile(g, cam, x, y, t, kind) {
        var top = pad(cam, x, y, 0.465, 0.13, 0.12), low = pad(cam, x, y, 0.465, 0.13, -0.02);
        g.fillStyle = t.side; poly(g, low); g.fill(); g.beginPath(); for (var i = 0; i < 10; i++) g[i ? 'lineTo' : 'moveTo'](top[i][0], top[i][1]); for (i = 9; i >= 0; i--) g.lineTo(low[i][0], low[i][1]); g.fill();
        g.fillStyle = t.tile; poly(g, top); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = Math.max(1.5, cam.S * 0.05); poly(g, pad(cam, x, y + 0.02, 0.465, 0.13, 0.12)); g.stroke(); g.restore();
        if (kind === 'goal') { [[0.38, t.ring], [0.29, '#fff'], [0.19, t.ring]].forEach(function (q) { g.fillStyle = q[1]; poly(g, disc(cam, x, y, q[0], 0.125)); g.fill(); }); }
        if (kind === 'beacon') { g.fillStyle = INK; poly(g, disc(cam, x, y, 0.33, 0.125)); g.fill(); g.fillStyle = '#5fe3ff'; poly(g, disc(cam, x, y, 0.27, 0.13)); g.fill(); g.fillStyle = '#eafcff'; poly(g, disc(cam, x, y, 0.12, 0.135)); g.fill(); }
    }
    /** Everything that does not move, once per level and size. */
    function ground(w, h, dpr, cam, lv, n, seed) {
        var c = canvas(w * dpr, h * dpr), g = c.getContext('2d'), t = THEMES[n], r = rng(seed * 17 + n * 5 + 3), hz = Math.max(h * 0.12, cam.top - Math.min(26, cam.S * 0.4)), i, x, y; g.scale(dpr, dpr); g.lineJoin = 'round';
        sky(g, w, h, hz, t, n);
        for (i = 0; i < 26; i++) { x = (r() - 0.5) * 22 + cam.cx; y = r() * (lv.h + 7) - 2.2; var p = cam.at(x, y, 0), on = x > -0.9 && x < lv.w - 0.1 && y > -0.9 && y < lv.h - 0.1; if (on || p[1] < hz + 10 || p[1] > h + 60) continue; if (i % 3 && n) crater(g, cam, x, y, 0.16 + r() * 0.42, t); else { g.fillStyle = t.dot; g.beginPath(); g.ellipse(p[0], p[1], p[3] * (0.05 + r() * 0.09), p[3] * 0.045, 0, 0, TAU); g.fill(); } }
        for (y = 0; y < lv.h; y++) for (x = 0; x < lv.w; x++) {
            var k = lv.cells[y * lv.w + x]; if (k === 1 || k === 3) tile(g, cam, x, y, t, k === 3 ? 'beacon' : x === lv.goal.x && y === lv.goal.y ? 'goal' : ''); else if (k === 2) { g.fillStyle = 'rgba(20,14,50,.26)'; poly(g, disc(cam, x + 0.06, y + 0.06, 0.44, 0)); g.fill(); } else if (r() < 0.6) { if (n) crater(g, cam, x, y, 0.2 + r() * 0.12, t); else { g.fillStyle = '#7bb56d'; for (i = 0; i < 5; i++) { var q = cam.at(x + (r() - 0.5) * 0.5, y + (r() - 0.5) * 0.5, 0); g.beginPath(); g.ellipse(q[0], q[1], q[3] * 0.06, q[3] * 0.1, (r() - 0.5), 0, TAU); g.fill(); } } }
        }
        return c;
    }
    /** Each rock as its own small picture, so that the rover can pass in front of it or behind it. */
    function rocks(dpr, cam, lv, n, seed) {
        var out = [], t = THEMES[n]; for (var y = 0; y < lv.h; y++) for (var x = 0; x < lv.w; x++) if (lv.cells[y * lv.w + x] === 2) { var p = cam.at(x, y, 0), k = p[3], w = k * 1.24, h = k * 1.3, c = canvas(w * dpr, h * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(-(p[0] - w / 2), -(p[1] - h * 0.68)); rock(g, cam, seed + x * 7 + y * 13, t.rock, x, y, 0.82 + ((x * 5 + y * 11 + seed) % 5) * 0.045); out.push({ y: y, c: c, x: p[0] - w / 2, top: p[1] - h * 0.68, w: w, h: h }); }
        return out;
    }
    function glow(g, cam, x, y, t) { var a = 0.5 + 0.5 * Math.sin(t * 3), p; g.save(); g.globalAlpha = 0.5 * (1 - a); g.strokeStyle = '#8df0ff'; g.lineWidth = cam.S * 0.05; p = disc(cam, x, y, 0.27 + a * 0.16, 0.13); poly(g, p); g.stroke(); g.restore(); }
    /** Two wheel tracks from one tile to the next. */
    function track(g, cam, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(60,40,90,.24)'; [-0.3, 0.3].forEach(function (s) { var a = cam.at(x0 - dy * s, y0 + dx * s, 0.125), b = cam.at(x1 - dy * s, y1 + dx * s, 0.125); g.lineWidth = a[3] * 0.09; g.setLineDash([a[3] * 0.05, a[3] * 0.12]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }); g.restore(); }
    /** The way to go, for a hint: soft dots from tile to tile. */
    function way(g, cam, pts, t) { for (var i = 0; i < pts.length - 1; i++) for (var j = 0; j < 3; j++) { var f = (j + (t * 1.2) % 1) / 3, p = cam.at(pts[i].x + (pts[i + 1].x - pts[i].x) * f, pts[i].y + (pts[i + 1].y - pts[i].y) * f, 0.14); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(p[0], p[1], p[3] * 0.065, p[3] * 0.05, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); } }

    window.CarArt = { THEMES: THEMES, Camera: Camera, ground: ground, rocks: rocks, rover: rover, chip: chip, sample: sample, flag: flag, glow: glow, track: track, way: way, canvas: canvas };
})();
