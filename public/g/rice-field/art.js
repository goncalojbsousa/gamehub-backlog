/** Chip Chăm Ruộng Lúa · the field, drawn in code: sky, rows, water, soil and one plant with its flows. Game9K's own drawing. */
(function (root) {
    'use strict';
    var TAU = Math.PI * 2;
    function mix(a, b, k) {
        k = Math.max(0, Math.min(1, k)); var out = 'rgb(';
        for (var i = 1; i < 6; i += 2) { var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16); out += Math.round(x + (y - x) * k) + (i < 5 ? ',' : ')'); }
        return out;
    }
    function seeded(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
    /** Point on a quadratic curve q = [x0,y0,cx,cy,x1,y1]. */
    function at(q, t) { var u = 1 - t; return [u * u * q[0] + 2 * u * t * q[2] + t * t * q[4], u * u * q[1] + 2 * u * t * q[3] + t * t * q[5]]; }

    function blade(c, q, w, col, light, edge, detail) {
        var N = detail ? 11 : 7, L = [], R = [], M = [], i;
        for (i = 0; i <= N; i++) {
            var t = i / N, p = at(q, t), a = at(q, Math.min(1, t + 0.02)), b = at(q, Math.max(0, t - 0.02));
            var dx = a[0] - b[0], dy = a[1] - b[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
            var k = w * Math.min(1, 0.45 + t * 2.6) * Math.pow(1 - t, 0.62);
            L.push([p[0] - dy / d * k, p[1] + dx / d * k]); R.push([p[0] + dy / d * k, p[1] - dx / d * k]); M.push(p);
        }
        function path(A, B) { c.beginPath(); c.moveTo(A[0][0], A[0][1]); for (i = 1; i <= N; i++) c.lineTo(A[i][0], A[i][1]); for (i = N; i >= 0; i--) c.lineTo(B[i][0], B[i][1]); c.closePath(); }
        path(L, R); c.fillStyle = edge || col; c.fill();
        if (detail) { c.lineWidth = Math.max(1, w * 0.28); c.strokeStyle = 'rgba(28,66,30,.5)'; c.stroke(); }
        if (edge) { path(L.map(function (p, i) { return [M[i][0] + (p[0] - M[i][0]) * 0.55, M[i][1] + (p[1] - M[i][1]) * 0.55]; }), R.map(function (p, i) { return [M[i][0] + (p[0] - M[i][0]) * 0.55, M[i][1] + (p[1] - M[i][1]) * 0.55]; })); c.fillStyle = col; c.fill(); }
        path(L, M); c.fillStyle = light; c.globalAlpha *= 0.55; c.fill(); c.globalAlpha /= 0.55;
    }

    /** What the plant looks like now. All lengths are parts of its full height. */
    function look(s, R) {
        var i = s.stage, k = R.stagePart(s), size = [0.13, 0.24, 0.45, 0.72, 0.92, 1, 1], tillers = i < 1 ? 1 : Math.min(9, 1 + Math.floor(Math.sqrt(s.n.tiller) * 2.1));
        return {
            stage: i, k: k, h: (size[i] + (size[i + 1] - size[i]) * k) * (s.sign === 'P' ? 0.84 : 1), tillers: s.sign === 'P' ? Math.max(1, tillers - 2) : tillers,
            leaves: i < 1 ? 1 : i < 2 ? 3 : 4, boot: i === 3 ? k : 0, out: i < 4 ? 0 : i === 4 ? Math.max(0.12, k) : 1, gold: i < 5 ? 0 : k, sign: s.sign, lean: s.lean > 0 ? 1 : 0,
            roots: Math.min(15, 4 + Math.floor(Math.sqrt(s.n.root) * 1.5)), depth: Math.min(1, 0.35 + i * 0.11 + Math.sqrt(s.n.root) * 0.03),
        };
    }
    function greens(p, old) { // [body, light side, burnt edge]
        var body = '#58a83c', light = '#8fd15a', edge = null;
        if (p.sign === 'P') { body = '#2c6f46'; light = '#3f8a56'; }
        if (p.sign === 'N' && old > 0.3) { body = '#e3c43e'; light = '#f6e27a'; } else if (p.sign === 'N') { body = '#8fbf45'; light = '#b5da6a'; }
        if (p.sign === 'K' && old > 0.3) edge = '#b0672a';
        if (p.gold) { body = mix(body, '#c9a83a', p.gold * (0.35 + old * 0.5)); light = mix(light, '#ecd06a', p.gold * (0.35 + old * 0.5)); }
        return [body, light, edge];
    }
    /** Curves of one plant with its foot at (0,0): shoots with leaves, and the panicles. */
    function shape(p, H, t, wind) {
        var shoots = [], n = p.tillers, rnd = seeded(91);
        for (var i = 0; i < n; i++) {
            var side = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2), spread = side * (0.092 + rnd() * 0.012), h = H * (1 - Math.abs(side) * 0.045) * (0.94 + rnd() * 0.1);
            var sway = (Math.sin(t * 1.3 + i * 0.8) * 0.018 + Math.sin(t * 2.3 + i) * 0.006) * wind + p.lean * 0.3;
            var stalkH = h * (p.stage < 2 ? 0.42 : 0.42 + 0.2 * Math.min(1, (p.stage - 2 + p.k) / 2)), x0 = side * H * 0.012;
            var top = [x0 + (spread + sway) * stalkH * 1.7, -stalkH], q = [x0, 0, x0 + (spread * 0.5 + sway * 0.3) * stalkH, -stalkH * 0.55, top[0], top[1]], leaves = [];
            for (var j = 0; j < p.leaves; j++) {
                var u = (j + 0.6) / p.leaves, from = at(q, 0.18 + u * 0.8), dir = (j + i) % 2 ? 1 : -1, len = h * (0.36 + 0.24 * Math.sin(u * 2.4)) * (p.stage === 0 ? 0.9 : 1), up = 0.62 + u * 0.36;
                if (j === p.leaves - 1 && p.stage < 3) { dir *= 0.35; up = 1.12; }
                var reach = dir * len * (0.74 - u * 0.24) + spread * len + sway * len * 2.2, droop = p.stage > 1 ? 0.26 + (1 - u) * 0.3 : 0.1;
                leaves.push({ q: [from[0], from[1], from[0] + reach * 0.42, from[1] - len * up, from[0] + reach, from[1] - len * (up - droop)], old: 1 - u, w: H * (0.0125 + 0.004 * u) * (p.stage === 0 ? 5 - p.k * 1.5 : p.stage === 1 ? 2 - p.k * 0.6 : 1) });
            }
            var ear = null;
            if (p.out > 0) {
                var L = h * 0.36 * p.out, bend = 0.1 + p.gold * 0.95, d = side === 0 ? 1 : Math.sign(side);
                ear = [top[0], top[1], top[0] + d * L * 0.16 + sway * L, top[1] - L * 1.02, top[0] + d * L * (0.24 + bend * 0.72) + sway * L * 2, top[1] - L * (1.05 - bend * 0.72)];
            }
            shoots.push({ q: q, leaves: leaves, ear: ear });
        }
        return shoots;
    }
    function ears(c, p, q, H, t, detail) {
        var n = Math.max(4, Math.round((detail ? 13 : 8) * p.out)), col = mix('#a9cf55', '#efb52f', p.gold * 1.15), dark = mix('#6d9a35', '#b67815', p.gold);
        c.strokeStyle = dark; c.lineWidth = Math.max(1, H * 0.006); c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke();
        for (var i = 1; i <= n; i++) for (var side = -1; side <= 1; side += 2) {
            var u = 0.16 + 0.84 * i / n, m = at(q, u), hang = H * (0.022 + p.gold * 0.012) * (1.25 - u * 0.4), x = m[0] + side * H * 0.017 * (1.3 - u * 0.5), y = m[1] + hang * (0.1 + p.gold * 0.6), r = H * 0.0135;
            c.save(); c.translate(x, y); c.rotate(side * (0.55 - p.gold * 0.35)); c.beginPath(); c.ellipse(0, 0, r * 0.62, r * 1.3, 0, 0, TAU); c.fillStyle = col; c.fill();
            if (detail) { c.lineWidth = 1; c.strokeStyle = dark; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * 0.18, -r * 0.4, r * 0.16, r * 0.45, 0, 0, TAU); c.fill(); }
            if (p.stage === 4 && (i + (side > 0 ? 1 : 0)) % 2) { c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(side * r * 0.9, -r * 0.3 + Math.sin(t * 2 + i) * 0.6, Math.max(1, r * 0.36), 0, TAU); c.fill(); }
            c.restore();
        }
    }
    function plant(c, p, shoots, H, t, detail) {
        shoots.slice().reverse().forEach(function (sh) {
            var g = greens(p, 0.2);
            sh.leaves.forEach(function (l) { var k = greens(p, l.old); blade(c, l.q, l.w, k[0], k[1], k[2], detail); });
            c.lineCap = 'round'; var w = H * (p.stage === 0 ? 0.085 : p.stage === 1 ? 0.034 - p.k * 0.01 : 0.021);
            if (detail) { c.strokeStyle = 'rgba(28,66,30,.55)'; c.lineWidth = w + 2.4; line(c, sh.q); }
            c.strokeStyle = mix('#7cba4c', '#cbb14b', p.gold * 0.8); c.lineWidth = w; line(c, sh.q);
            c.strokeStyle = 'rgba(255,255,220,.35)'; c.lineWidth = w * 0.3; line(c, sh.q);
            if (p.boot > 0.05) { var a = at(sh.q, 0.86); c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(sh.q[4] - sh.q[2], sh.q[3] - sh.q[5])); c.beginPath(); c.ellipse(0, 0, H * (0.012 + 0.014 * p.boot), H * 0.085, 0, 0, TAU); c.fillStyle = g[1]; c.fill(); if (detail) { c.lineWidth = 1.2; c.strokeStyle = 'rgba(28,66,30,.5)'; c.stroke(); } c.restore(); }
            if (sh.ear) ears(c, p, sh.ear, H, t, detail);
        });
    }
    function line(c, q) { c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); }

    var PLACES = {
        mekong: { sky: ['#8fd3ee', '#e9f7d8'], far: '#9ccf8a', near: '#6fb35c' }, red: { sky: ['#a7d4ec', '#fbeed0'], far: '#a5c98f', near: '#79ae60' },
        terrace: { sky: ['#9bc7ee', '#f3f2dd'], far: '#86b59a', near: '#69a35d' }, coast: { sky: ['#7fcbee', '#fff0cf'], far: '#63b6cf', near: '#d9c68c' },
    };
    function palm(c, x, y, h) {
        c.strokeStyle = '#7d6a45'; c.lineWidth = h * 0.05; c.lineCap = 'round'; line(c, [x, y, x + h * 0.02, y - h * 0.6, x + h * 0.14, y - h]);
        for (var i = 0; i < 8; i++) { var a = -Math.PI * (0.02 + i * 0.14); blade(c, [x + h * 0.14, y - h, x + h * 0.14 + Math.cos(a) * h * 0.3, y - h + Math.sin(a) * h * 0.34, x + h * 0.14 + Math.cos(a) * h * 0.52, y - h + Math.sin(a) * h * 0.1 + h * 0.13], h * 0.045, i % 2 ? '#4f9a48' : '#3f8743', '#7cc05c', null, false); }
    }
    function far(c, w, y, id, t) {
        var P = PLACES[id], g = c.createLinearGradient(0, 0, 0, y), i;
        g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, y + 2);
        g = c.createRadialGradient(w * 0.79, y * 0.42, 4, w * 0.79, y * 0.42, w * 0.34); g.addColorStop(0, 'rgba(255,250,205,.95)'); g.addColorStop(0.17, 'rgba(255,243,170,.75)'); g.addColorStop(1, 'rgba(255,243,170,0)'); c.fillStyle = g; c.fillRect(0, 0, w, y);
        c.fillStyle = '#fff6b8'; c.beginPath(); c.arc(w * 0.79, y * 0.42, Math.min(w * 0.05, 30), 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.8)';
        for (i = 0; i < 4; i++) { var x = ((i * 0.31 + t * 0.0035 * (1 + i * 0.2)) % 1.3 - 0.15) * w, cy = y * (0.24 + (i * 37 % 40) / 100), r = Math.min(26, w * 0.05) * (0.7 + i * 0.13); c.beginPath(); c.ellipse(x, cy, r * 1.7, r * 0.42, 0, 0, TAU); c.ellipse(x - r * 0.4, cy - r * 0.3, r * 0.7, r * 0.5, 0, 0, TAU); c.ellipse(x + r * 0.45, cy - r * 0.2, r * 0.55, r * 0.4, 0, 0, TAU); c.fill(); }
        function hills(base, amp, col, f) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y + 2); for (var x = 0; x <= w; x += 8) c.lineTo(x, y - base - amp * (Math.sin(x * f + base) * 0.6 + Math.sin(x * f * 2.3 + 1) * 0.4)); c.lineTo(w, y + 2); c.fill(); }
        if (id === 'terrace') {
            hills(y * 0.3, y * 0.14, '#a9c9d6', 0.011);
            for (i = 5; i >= 0; i--) { hills(y * (0.05 + i * 0.045), y * 0.045, i % 2 ? '#bfe0a0' : '#5f9f58', 0.012 + i * 0.0006); hills(y * (0.038 + i * 0.045), y * 0.045, i % 2 ? '#7db867' : '#86c0a8', 0.012 + i * 0.0006); }
        } else if (id === 'coast') {
            c.fillStyle = P.far; c.fillRect(0, y - y * 0.1, w, y * 0.1 + 2); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.6;
            for (i = 0; i < 6; i++) { var lx = ((i * 0.19 + t * 0.006) % 1.1) * w; c.beginPath(); c.moveTo(lx, y - y * (0.03 + i % 3 * 0.02)); c.lineTo(lx + w * 0.06, y - y * (0.03 + i % 3 * 0.02)); c.stroke(); }
            hills(y * 0.015, y * 0.018, P.near, 0.017); for (i = 0; i < 9; i++) { var hx = w * (0.03 + i * 0.115), hh = y * (0.12 + i % 3 * 0.03); c.fillStyle = '#4f8a5b'; c.beginPath(); c.moveTo(hx - hh * 0.2, y); c.quadraticCurveTo(hx - hh * 0.24, y - hh * 0.6, hx, y - hh * 1.2); c.quadraticCurveTo(hx + hh * 0.24, y - hh * 0.6, hx + hh * 0.2, y); c.fill(); }
        } else {
            hills(y * 0.035, y * 0.02, P.far, 0.02); hills(y * 0.012, y * 0.016, P.near, 0.031);
            if (id === 'mekong') { palm(c, w * 0.09, y, y * 0.36); palm(c, w * 0.17, y, y * 0.27); palm(c, w * 0.93, y, y * 0.3); palm(c, w * 0.62, y, y * 0.17); palm(c, w * 0.67, y, y * 0.13); }
            else for (i = 0; i < 26; i++) { var bx = w * (i < 14 ? 0.02 + i * 0.021 : 0.72 + (i - 14) * 0.024), bh = y * (0.17 + (i * 7 % 5) * 0.022); c.strokeStyle = i % 2 ? '#5f9a4c' : '#79b05a'; c.lineWidth = 2.4; line(c, [bx, y, bx, y - bh * 0.7, bx + (i % 2 ? 1 : -1) * bh * 0.3, y - bh]); c.fillStyle = c.strokeStyle; c.beginPath(); c.ellipse(bx + (i % 2 ? 1 : -1) * bh * 0.16, y - bh * 0.86, bh * 0.2, bh * 0.13, 0, 0, TAU); c.fill(); }
        }
    }
    function egret(c, x, y, r, t) {
        c.save(); c.translate(x, y); c.strokeStyle = '#3a4a42'; c.lineWidth = Math.max(1, r * 0.09); c.beginPath(); c.moveTo(-r * 0.12, 0); c.lineTo(-r * 0.14, r * 0.95); c.moveTo(r * 0.14, 0); c.lineTo(r * 0.12, r * 0.95); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -r * 0.15, r * 0.62, r * 0.32, -0.25, 0, TAU); c.fill();
        var n = Math.sin(t * 0.7) * r * 0.1; c.strokeStyle = '#fff'; c.lineWidth = r * 0.17; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * 0.45, -r * 0.3); c.bezierCurveTo(r * 0.95, -r * 0.6, r * 0.3, -r * 0.95, r * 0.66 + n, -r * 1.28); c.stroke();
        c.fillStyle = '#f0a63a'; c.beginPath(); c.moveTo(r * 0.68 + n, -r * 1.36); c.lineTo(r * 1.14 + n, -r * 1.2); c.lineTo(r * 0.68 + n, -r * 1.2); c.fill(); c.fillStyle = '#20342a'; c.beginPath(); c.arc(r * 0.7 + n, -r * 1.31, r * 0.045, 0, TAU); c.fill(); c.restore();
    }
    function duck(c, x, y, r, t, young) {
        c.save(); c.translate(x, y + Math.sin(t * 2 + x) * r * 0.05); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(0, r * 0.28, r * 1.05, r * 0.16, 0, 0, TAU); c.fill();
        c.fillStyle = young ? '#ffd65c' : '#fffdf4'; c.beginPath(); c.moveTo(-r * 0.95, -r * 0.42); c.quadraticCurveTo(-r * 0.7, r * 0.34, 0, r * 0.32); c.quadraticCurveTo(r * 0.72, r * 0.3, r * 0.62, -r * 0.2); c.quadraticCurveTo(-r * 0.1, -r * 0.42, -r * 0.95, -r * 0.42); c.fill();
        c.beginPath(); c.arc(r * 0.52, -r * 0.55, r * 0.34, 0, TAU); c.fill(); c.fillRect(r * 0.24, -r * 0.5, r * 0.4, r * 0.42);
        c.fillStyle = '#f08a2c'; c.beginPath(); c.ellipse(r * 0.95, -r * 0.48, r * 0.22, r * 0.1, 0.1, 0, TAU); c.fill(); c.fillStyle = '#23312a'; c.beginPath(); c.arc(r * 0.62, -r * 0.63, r * 0.065, 0, TAU); c.fill(); c.restore();
    }

    function frog(c, x, y, r, t) {
        var puff = 1 + Math.max(0, Math.sin(t * 2.2)) * 0.18, blink = t % 4.3 < 0.15;
        c.save(); c.translate(x, y); c.strokeStyle = '#2f6b32'; c.lineWidth = r * 0.09; c.fillStyle = '#5aa844';
        [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(s * r * 0.72, -r * 0.2, r * 0.42, r * 0.26, s * 0.5, 0, TAU); c.fill(); c.stroke(); });
        c.beginPath(); c.ellipse(0, -r * 0.45, r * 0.78, r * 0.52, 0, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#eaf3b4'; c.beginPath(); c.ellipse(0, -r * 0.24, r * 0.5 * puff, r * 0.27 * puff, 0, 0, TAU); c.fill();
        [-1, 1].forEach(function (s) { c.fillStyle = '#5aa844'; c.beginPath(); c.arc(s * r * 0.4, -r * 0.92, r * 0.25, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * r * 0.4, -r * 0.94, r * 0.16, 0, TAU); c.fill(); c.fillStyle = '#1f2b22'; if (blink) c.fillRect(s * r * 0.4 - r * 0.16, -r * 0.96, r * 0.32, r * 0.06); else { c.beginPath(); c.arc(s * r * 0.4, -r * 0.93, r * 0.09, 0, TAU); c.fill(); } });
        c.beginPath(); c.arc(0, -r * 0.66, r * 0.3, 0.35, Math.PI - 0.35); c.stroke(); c.restore();
    }
    function dragonfly(c, x, y, r, t) {
        c.save(); c.translate(x, y); c.rotate(-0.25 + Math.sin(t * 0.9) * 0.12); var flap = 0.55 + 0.45 * Math.abs(Math.sin(t * 26));
        c.fillStyle = 'rgba(255,255,255,.72)'; c.strokeStyle = 'rgba(60,100,120,.45)'; c.lineWidth = 0.8; [[-0.25, -1], [0.18, -1], [-0.25, 1], [0.18, 1]].forEach(function (w) { c.beginPath(); c.ellipse(w[0] * r, w[1] * r * 0.55 * flap, r * 0.17, r * 0.55 * flap, w[0] * 0.8 * w[1], 0, TAU); c.fill(); c.stroke(); });
        c.strokeStyle = '#d2512f'; c.lineCap = 'round'; c.lineWidth = r * 0.13; c.beginPath(); c.moveTo(r * 0.3, 0); c.lineTo(-r * 1.15, r * 0.05); c.stroke(); c.fillStyle = '#a83a1c'; c.beginPath(); c.arc(r * 0.42, 0, r * 0.16, 0, TAU); c.fill(); c.restore();
    }
    /** Grassy bank between two paddies. */
    function dike(c, w, y, th) {
        c.fillStyle = '#8a6a44'; c.fillRect(0, y, w, th); c.fillStyle = '#7fb556'; c.fillRect(0, y - th * 0.35, w, th * 0.6); c.fillStyle = '#639a43';
        for (var x = 0, i = 0; x < w; x += th * 0.9, i++) { var h = th * (0.5 + (i * 7 % 5) * 0.14); c.beginPath(); c.moveTo(x, y); c.lineTo(x + th * 0.2, y - h); c.lineTo(x + th * 0.42, y); c.fill(); }
    }

    /** The whole scene. `foot` is the bottom part covered by buttons. */
    function Field(canvas) {
        var c = canvas.getContext('2d'), w = 0, h = 0, dpr = 1, back = null, backKey = '', sprite = null, spriteKey = '', drops = [], puff = [], hit = 0, slow = 0, last = 0, geo = null;
        function size(quality) {
            var b = canvas.getBoundingClientRect(); w = Math.max(200, b.width); h = Math.max(200, b.height);
            dpr = Math.min(2, window.devicePixelRatio || 1) * (quality || 1); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); backKey = spriteKey = '';
        }
        function small(p, key) { // one plant for the rows behind, redrawn only when it changes
            if (key === spriteKey) return; spriteKey = key;
            sprite = document.createElement('canvas'); sprite.width = sprite.height = 340; var x = sprite.getContext('2d'), q = { }; for (var k in p) q[k] = p[k];
            q.tillers = Math.min(6, p.tillers); x.translate(170, 322); var tall = 285 * Math.max(p.stage ? 0.24 : 0.3, p.h); plant(x, q, shape(q, tall, 0, 0), tall, 0, false);
        }
        function draw(s, R, dt, t, foot, opts) {
            var p = look(s, R), usable = h - foot, ground = Math.round(usable * (h > 640 ? 0.72 : 0.82)), horizon = Math.round(ground * 0.5), cx = w * 0.5, soil = h - ground, cm = Math.min(soil * 0.045, 6.2), H = Math.min((ground - (opts.top || 74)) / 1.06, w * 0.98, 560);
            var key = [s.region, Math.round(w), Math.round(h)].join();
            if (key !== backKey || t - slow > 0.5) { backKey = key; slow = t; back = back || document.createElement('canvas'); back.width = Math.round(w * dpr / 1.4); back.height = Math.round((horizon + 4) * dpr / 1.4); var bc = back.getContext('2d'); bc.scale(dpr / 1.4, dpr / 1.4); far(bc, w, horizon, s.region, t); }
            small(p, [p.stage, Math.round(p.k * 14), p.tillers, p.sign, p.lean].join());
            c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(back, 0, 0, w, horizon + 4);
            // field behind
            var wet = s.level > 0.3, g = c.createLinearGradient(0, horizon, 0, ground); g.addColorStop(0, wet ? '#cfe9dc' : '#b59a6c'); g.addColorStop(1, wet ? '#7fbfc4' : '#8d6a45'); c.fillStyle = g; c.fillRect(0, horizon, w, ground - horizon + 1);
            if (wet) { c.fillStyle = 'rgba(255,250,210,.4)'; for (var a = 0; a < 7; a++) { var ry = horizon + (ground - horizon) * Math.pow((a + 0.6) / 7, 1.5), rw = 26 + a * 13; c.fillRect(w * 0.79 - rw / 2 + Math.sin(t * 1.1 + a * 2) * 9, ry, rw, 1 + a * 0.35); } }
            for (var r = 0; r < 6; r++) {
                var z = Math.pow((r + 0.7) / 6.6, 1.35), y = horizon + (ground - horizon) * z, sh = H * (0.17 + z * 0.62), gap = 24 + z * 104, thick = p.stage < 2 ? 0.62 : 1, n = Math.ceil(w / (gap * thick) / 2) + 1, shift = (r % 2 ? gap / 2 : 0) * thick;
                if (r === 1 || r === 3) dike(c, w, y - sh * 0.02 - 3, 3 + z * 9);
                if (r === 3) egret(c, w * 0.16, y - 6, 10 + z * 14, t);
                if (r === 4 && wet) { var dx = ((t * 7) % (w + 160)) - 80; duck(c, dx, y + 4, 15, t, false); duck(c, dx - 32, y + 7, 9, t + 1, true); duck(c, dx - 53, y + 6, 9, t + 2, true); }
                for (var i = -n; i <= n; i++) {
                    var x = cx + i * gap * thick + shift; if (r > 3 && Math.abs(x - cx) < Math.max(34, H * 0.17)) continue;
                    var tilt = Math.sin(t * 1.1 + x * 0.013 + r) * 0.035;
                    if (wet) { c.save(); c.globalAlpha = 0.13; c.translate(x, y); c.scale(1, -0.4); c.drawImage(sprite, -sh / 2, -sh * 0.947, sh, sh); c.restore(); }
                    c.save(); c.translate(x, y); c.transform(1, 0, -tilt, 1, 0, 0); c.drawImage(sprite, -sh / 2, -sh * 0.947, sh, sh); c.restore();
                }
                if (r < 5) { c.fillStyle = wet ? 'rgba(226,243,226,' + (0.22 - r * 0.03) + ')' : 'rgba(240,230,190,' + (0.15 - r * 0.026) + ')'; c.fillRect(0, horizon, w, y - horizon + 2); }
            }
            // light behind the plant in front, so it stands out from its row
            g = c.createRadialGradient(cx, ground - H * 0.42, H * 0.05, cx, ground - H * 0.42, H * 0.8); g.addColorStop(0, 'rgba(255,252,226,.62)'); g.addColorStop(0.6, 'rgba(255,252,226,.36)'); g.addColorStop(1, 'rgba(255,252,226,0)'); c.fillStyle = g; c.fillRect(0, 0, w, ground);
            // soil, cut open
            g = c.createLinearGradient(0, ground, 0, h); g.addColorStop(0, '#8a6242'); g.addColorStop(0.35, '#6f4c33'); g.addColorStop(1, '#4b3324'); c.fillStyle = g; c.fillRect(0, ground, w, soil);
            var rnd = seeded(7); for (i = 0; i < 46; i++) { c.fillStyle = i % 3 ? 'rgba(50,30,18,.25)' : 'rgba(214,178,134,.3)'; c.beginPath(); c.ellipse(rnd() * w, ground + 12 + rnd() * soil, 2 + rnd() * 5, 1.5 + rnd() * 3, rnd(), 0, TAU); c.fill(); }
            var lvl = ground - s.level * cm; c.fillStyle = 'rgba(46,96,130,.3)'; c.fillRect(0, Math.max(ground, lvl), w, h);
            c.strokeStyle = '#a97a50'; c.lineWidth = 5; c.beginPath(); for (x = 0; x <= w; x += 14) c.lineTo(x, ground + 2 + Math.sin(x * 0.06) * 1.6); c.stroke();
            // the plant in front
            c.save(); c.translate(cx, ground + 2);
            var bigH = p.stage ? H * p.h : Math.max(H * p.h, Math.min(96, H * 0.36) + p.k * 14), shoots = shape(p, bigH, t, 1), roots = [], rr = seeded(33);
            for (i = 0; i < p.roots; i++) { var f = p.roots === 1 ? 0 : i / (p.roots - 1) * 2 - 1, len = Math.min(soil * 0.86, 230) * p.depth * (0.62 + rr() * 0.38) * (1 - Math.abs(f) * 0.25); roots.push([f * 6, 0, f * len * 0.5 + (rr() - 0.5) * 14, len * 0.32, f * len * 0.86 + (rr() - 0.5) * 20, len]); }
            c.lineCap = 'round';
            roots.forEach(function (q, i) {
                c.strokeStyle = '#f2e2bd'; c.globalAlpha = 0.95; c.lineWidth = 2.6; line(c, q); c.lineWidth = 1; c.globalAlpha = 0.6;
                for (var u = 0.3; u < 1; u += 0.13) { var m = at(q, u), d = (Math.round(u * 100) + i) % 2 ? 1 : -1; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + d * 9 * p.depth, m[1] + 6); c.stroke(); }
            });
            c.globalAlpha = 1;
            if (p.stage === 0) { c.save(); c.rotate(-0.35); c.scale(1.6, 1.6); c.fillStyle = '#e4bd62'; c.strokeStyle = '#8f6524'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 5, 21, 9.5, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(143,101,36,.5)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 5, 21, 3.5, 0, 0, TAU); c.stroke(); c.restore(); }
            if (hit > 0) { hit = Math.max(0, hit - dt * 4); c.scale(1 + hit * 0.035, 1 - hit * 0.03); }
            plant(c, p, shoots, bigH, t, true);
            geo = { shoots: shoots, roots: roots, cx: cx, ground: ground, H: bigH };
            // weak link glow
            if (opts.weak && p.stage) {
                var spot = opts.weak === 'root' ? [0, 42] : opts.weak === 'stem' ? at(shoots[0].q, 0.45) : [shoots[0].leaves[0].q[2], shoots[0].leaves[0].q[3]], pulse = 0.5 + 0.5 * Math.sin(t * 4), rad = Math.max(24, bigH * 0.1) + pulse * 5;
                g = c.createRadialGradient(spot[0], spot[1], rad * 0.3, spot[0], spot[1], rad); g.addColorStop(0, 'rgba(255,120,70,0)'); g.addColorStop(0.75, 'rgba(255,120,70,' + (0.1 + pulse * 0.22) + ')'); g.addColorStop(1, 'rgba(255,120,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(spot[0], spot[1], rad, 0, TAU); c.fill();
            }
            flows(p, dt, t, opts); c.restore();
            // water in front
            if (s.level > 0.05) {
                g = c.createLinearGradient(0, lvl, 0, ground + 4); g.addColorStop(0, 'rgba(120,200,220,.62)'); g.addColorStop(1, 'rgba(60,140,170,.6)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, ground + 4);
                for (x = 0; x <= w; x += 10) c.lineTo(x, lvl + Math.sin(x * 0.03 + t * 1.6) * 1.8); c.lineTo(w, ground + 4); c.fill();
                c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); for (x = 0; x <= w; x += 10) c.lineTo(x, lvl + Math.sin(x * 0.03 + t * 1.6) * 1.8); c.stroke();
            } else { c.strokeStyle = 'rgba(150,215,235,.75)'; c.setLineDash([7, 7]); c.lineWidth = 2; c.beginPath(); c.moveTo(0, lvl); c.lineTo(w, lvl); c.stroke(); c.setLineDash([]); }
            if (p.stage < 3) { frog(c, Math.max(34, cx - Math.min(w * 0.27, 190)), ground + 5, Math.min(22, w * 0.042), t); var fx = cx + Math.min(w * 0.17, 130); dragonfly(c, fx + Math.sin(t * 0.8) * 22, ground - H * 0.52 + Math.sin(t * 1.7) * 9, Math.min(19, w * 0.036), t); }
            if (s.azolla) { rnd = seeded(5); for (i = 0; i < w / 15; i++) { x = rnd() * w; if (Math.abs(x - cx) < 22) continue; y = Math.min(ground + 2, lvl) + Math.sin(x * 0.03 + t * 1.6) * 1.8; c.fillStyle = i % 3 ? '#7dbb58' : '#c9705a'; for (a = 0; a < 3; a++) { c.beginPath(); c.arc(x + a * 3.6 - 3.6, y - (a === 1 ? 2.4 : 0.6), 3, 0, TAU); c.fill(); } } }
        }
        /** Blue: water from root to leaf, out as vapour. Gold: sugar from leaf to root or panicle. */
        function flows(p, dt, t, opts) {
            var max = opts.still ? 0 : p.stage ? 26 : 6;
            while (drops.length < max) { var i = Math.floor(Math.random() * 99), sugar = drops.length % 2; drops.push({ s: sugar, i: i, j: Math.floor(Math.random() * 9), u: Math.random() * -0.6, v: 0.24 + Math.random() * 0.12, ear: Math.random() < 0.6 }); }
            drops = drops.slice(0, max);
            drops.forEach(function (d) {
                d.u += d.v * dt; if (d.u < 0) return;
                var sh = geo.shoots[d.i % geo.shoots.length], lf = sh.leaves[d.j % sh.leaves.length].q, rt = geo.roots[d.i % geo.roots.length], u = d.u, m;
                if (!d.s) { m = u < 0.35 ? at(rt, 1 - u / 0.35) : u < 0.62 ? at(sh.q, (u - 0.35) / 0.27 * 0.7) : at(lf, (u - 0.62) / 0.38); if (u >= 1) { puff.push({ x: lf[4], y: lf[5], a: 1 }); d.u = -Math.random() * 0.4; return; } }
                else { var ear = sh.ear && d.ear; m = u < 0.35 ? at(lf, 0.8 * (1 - u / 0.35)) : ear ? (u < 0.5 ? at(sh.q, 0.7 + (u - 0.35) * 2) : at(sh.ear, (u - 0.5) * 2)) : u < 0.62 ? at(sh.q, 0.7 * (1 - (u - 0.35) / 0.27)) : at(rt, (u - 0.62) / 0.38 * 0.8); if (u >= 1) { d.u = -Math.random() * 0.4; return; } }
                c.fillStyle = d.s ? '#ffc832' : '#55c1f2'; c.strokeStyle = d.s ? '#9a5f00' : '#0f5f8f'; c.lineWidth = 1; c.beginPath(); c.arc(m[0], m[1], 3.1, 0, TAU); c.fill(); c.stroke();
            });
            puff = puff.filter(function (q) { q.a -= dt * 0.8; q.y -= dt * 20; if (q.a <= 0) return false; c.fillStyle = 'rgba(255,255,255,' + q.a * 0.6 + ')'; c.beginPath(); c.arc(q.x + Math.sin(q.y * 0.1) * 3, q.y, 4 + (1 - q.a) * 6, 0, TAU); c.fill(); return true; });
        }
        return { size: size, draw: draw, bump: function () { hit = 1; }, center: function () { return geo ? { x: geo.cx, y: geo.ground - geo.H * 0.45 } : { x: w / 2, y: h / 2 }; } };
    }
    /** A still plant for cards and the cover: draws into c with its foot at (x, y). */
    function still(c, x, y, H, p) { c.save(); c.translate(x, y); plant(c, p, shape(p, H, 0.4, 1), H, 0.4, true); c.restore(); }
    root.RiceArt = { Field: Field, still: still, far: far, blade: blade, at: at, mix: mix, seeded: seeded, duck: duck, egret: egret };
})(window);
