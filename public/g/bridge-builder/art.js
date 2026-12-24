/** Chip Bắc Cầu · mọi hình vẽ của game, tự vẽ bằng canvas và SVG. docs/nghiep-vu/112-chip-bac-cau.md */
(function (root) {
    'use strict';
    var INK = '#1e1b4b', PULL = '#1d7bff', PUSH = '#ff5a36';
    var SCENES = [
        { sky: ['#8fdcf0', '#d9f4ec', '#fff1cf'], far: ['#a5d6dc', '#7fc3c6', '#5baba5'], shore: '#8ccf6b', field: '#b5e07a', water: ['#4cc3bf', '#1c7c92', '#0f4f6b'], glint: '#e9fffb', grass: '#79c753', grass2: '#4e9f3d', soil: ['#c98b52', '#8d5630'], rock: '#e0ad78', stone: ['#f1e6d2', '#c9b799'], sun: ['#fff7d6', '#ffe08a'] },
        { sky: ['#6a5bb0', '#f4917c', '#ffd89a'], far: ['#c9789a', '#a35f93', '#7a4c86'], shore: '#5f4480', field: '#79558f', water: ['#f0a07c', '#a5598c', '#4a3378'], glint: '#fff0c9', grass: '#b3b44a', grass2: '#7d8a35', soil: ['#a8654e', '#643a4a'], rock: '#c98a68', stone: ['#ffe3c4', '#cf9d86'], sun: ['#fff4cf', '#ffc36b'] },
        { sky: ['#10143f', '#2c2f7e', '#6b5fb4'], far: ['#4a4c9c', '#363a86', '#262a6b'], shore: '#1b1f57', field: '#23286a', water: ['#3b4aa6', '#1e2670', '#0d1140'], glint: '#ffe9a8', grass: '#3f8f7c', grass2: '#276458', soil: ['#5b4a86', '#322a5e'], rock: '#7665a5', stone: ['#c9cdf2', '#8086c2'], sun: ['#fffbe6', '#fdf1b8'] },
    ];
    function rnd(seed) { var s = seed || 1; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    function mix(a, b, t) { var p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), o = 0; for (var i = 16; i >= 0; i -= 8) { var u = p >> i & 255, v = q >> i & 255; o |= Math.round(u + (v - u) * t) << i; } return '#' + ('00000' + o.toString(16)).slice(-6); }
    function grad(c, y0, y1, list) { var g = c.createLinearGradient(0, y0, 0, y1); list.forEach(function (k, i) { g.addColorStop(i / (list.length - 1), k); }); return g; }
    function box(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function disc(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }

    // ─── Phong cảnh ─────────────────────────────────────────────────────────
    function karst(c, W, base, h, n, color, seed, cap) {
        var r = rnd(seed), step = W / n;
        for (var i = -1; i <= n; i++) {
            var x = i * step + r() * step * 0.6, w = step * (0.8 + r() * 0.9), t = h * (0.45 + r() * 0.6);
            c.beginPath(); c.moveTo(x - w * 0.2, base); c.bezierCurveTo(x + w * 0.05, base - t * 0.55, x + w * 0.12, base - t * 1.02, x + w * 0.42, base - t); c.bezierCurveTo(x + w * 0.78, base - t * 0.98, x + w * 0.78, base - t * 0.42, x + w * 1.15, base); c.closePath();
            c.fillStyle = color; c.fill();
            if (cap) { c.save(); c.clip(); c.fillStyle = cap; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(x + w * 0.28, base - t * 0.86, w * 0.3, t * 0.34, -0.5, 0, 7); c.fill(); c.restore(); }
        }
    }
    function palm(c, x, y, h, dark, leaf) {
        c.strokeStyle = dark; c.lineWidth = h * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * 0.05, y - h * 0.55, x + h * 0.16, y - h); c.stroke();
        c.fillStyle = leaf;
        [-2.9, -2.3, -1.6, -0.9, -0.3, 0.25, 2.85].forEach(function (a) { c.save(); c.translate(x + h * 0.16, y - h); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * 0.24, -h * 0.15, h * 0.48, h * 0.05); c.quadraticCurveTo(h * 0.22, -h * 0.01, 0, 0); c.fill(); c.restore(); });
    }
    function house(c, x, y, s, wall, roof, lit) { c.fillStyle = wall; c.fillRect(x, y - s * 0.6, s, s * 0.6); c.fillStyle = roof; c.beginPath(); c.moveTo(x - s * 0.2, y - s * 0.55); c.quadraticCurveTo(x + s * 0.18, y - s * 0.75, x + s * 0.3, y - s * 1.1); c.lineTo(x + s * 0.7, y - s * 1.1); c.quadraticCurveTo(x + s * 0.82, y - s * 0.75, x + s * 1.2, y - s * 0.55); c.closePath(); c.fill(); c.fillStyle = lit; c.fillRect(x + s * 0.2, y - s * 0.4, s * 0.2, s * 0.22); c.fillRect(x + s * 0.6, y - s * 0.4, s * 0.2, s * 0.4); }
    function city(c, W, base, h, color, lit, seed, share) {
        var r = rnd(seed), x = -10;
        while (x < W) {
            var w = h * (0.16 + r() * 0.2), t = h * (0.3 + r() * 0.7); c.fillStyle = color; c.fillRect(x, base - t, w + 1, t);
            if (r() < 0.3) c.fillRect(x + w * 0.45, base - t - h * 0.12, w * 0.08, h * 0.12);
            var k = Math.max(3, w / 6); c.fillStyle = lit;
            for (var a = x + k; a < x + w - k; a += k * 1.7) for (var b = base - t + k; b < base - k; b += k * 1.9) if (r() < share) c.fillRect(a, b, k * 0.8, k);
            x += w + (r() < 0.3 ? h * 0.08 : 0);
        }
    }
    /** Trời, núi, bờ xa. hz: đường chân trời (px). */
    function sky(c, W, H, hz, n) {
        var S = SCENES[n], u = Math.max(26, Math.min(W, H) / 12), r = rnd(9 + n), i;
        c.fillStyle = grad(c, 0, hz, S.sky); c.fillRect(0, 0, W, hz + 2);
        var sx = W * (n === 1 ? 0.62 : 0.76), sy = n === 1 ? hz - u * 1.7 : Math.max(u * 3, hz * 0.3), g = c.createRadialGradient(sx, sy, u * 0.4, sx, sy, u * 6);
        g.addColorStop(0, S.sun[1] + 'cc'); g.addColorStop(1, S.sun[1] + '00'); c.fillStyle = g; c.fillRect(0, 0, W, hz);
        if (n === 2) { for (i = 0; i < 110; i++) { c.globalAlpha = 0.35 + r() * 0.65; disc(c, r() * W, r() * hz * 0.85, 0.6 + r() * 1.3, '#fff'); } c.globalAlpha = 1; }
        disc(c, sx, sy, u * (n === 1 ? 1.35 : 0.95), S.sun[0]);
        if (n === 2) { c.globalAlpha = 0.5; disc(c, sx - u * 0.3, sy - u * 0.15, u * 0.2, '#e8dba0'); disc(c, sx + u * 0.3, sy + u * 0.32, u * 0.14, '#e8dba0'); disc(c, sx + u * 0.12, sy - u * 0.45, u * 0.1, '#e8dba0'); c.globalAlpha = 1; }
        var m = Math.min(hz * 0.62, u * 7), cnt = Math.max(4, Math.round(W / (u * 3.4)));
        c.fillStyle = S.far[0]; c.beginPath(); c.moveTo(0, hz); for (i = 0; i <= 24; i++) c.lineTo(W * i / 24, hz - m * (0.4 + 0.07 * Math.sin(i * 1.7) + 0.05 * Math.sin(i * 0.6))); c.lineTo(W, hz); c.fill();
        karst(c, W, hz, m, cnt, S.far[0], 11 + n); karst(c, W, hz, m * 0.72, cnt + 2, S.far[1], 23 + n, n ? null : S.far[0]);
        if (n === 0) karst(c, W, hz, m * 0.36, cnt + 5, S.far[2], 37);
        else { city(c, W, hz, m * (n === 2 ? 0.62 : 0.5), S.far[2], n === 2 ? '#ffd97a' : '#ffcf8a', 41 + n, n === 2 ? 0.5 : 0.22); }
        // sương mỏng sát mặt nước
        g = c.createLinearGradient(0, hz - u * 2.4, 0, hz); g.addColorStop(0, S.sky[2] + '00'); g.addColorStop(1, S.sky[2] + (n === 2 ? '55' : 'aa')); c.fillStyle = g; c.fillRect(0, hz - u * 2.4, W, u * 2.4);
        c.fillStyle = S.shore; c.beginPath(); c.moveTo(0, hz + 2); c.lineTo(0, hz - u * 0.3); for (i = 0; i <= 12; i++) c.quadraticCurveTo(W * (i - 0.5) / 12, hz - u * (0.25 + 0.35 * r()), W * i / 12, hz - u * 0.28); c.lineTo(W, hz + 2); c.fill();
        if (n === 0) {
            c.fillStyle = S.field; for (i = 0; i < 7; i++) { c.beginPath(); c.ellipse(W * (i + 0.5) / 7, hz - u * 0.12, W / 11, u * 0.12, 0, 0, 7); c.fill(); }
            [0.12, 0.34, 0.41, 0.63, 0.9].forEach(function (k, j) { palm(c, W * k, hz - u * 0.2, u * (1.1 + (j % 3) * 0.3), '#6d8b57', '#4f9a58'); });
            house(c, W * 0.2, hz - u * 0.2, u * 0.9, '#f3dcae', '#c26b3f', '#7a4a30'); house(c, W * 0.52, hz - u * 0.18, u * 0.75, '#f8e7c1', '#b85f3a', '#7a4a30');
        }
    }
    function cloud(c, x, y, s, color, a) { c.globalAlpha = a; c.fillStyle = color; c.beginPath(); c.arc(x, y, s * 0.5, 0, 7); c.arc(x + s * 0.55, y - s * 0.28, s * 0.62, 0, 7); c.arc(x + s * 1.2, y - s * 0.05, s * 0.5, 0, 7); c.fill(); box(c, x - s * 0.5, y - s * 0.05, s * 2.2, s * 0.55, s * 0.28); c.fill(); c.globalAlpha = 1; }

    /** Hai bờ, trụ, tháp, móc neo. v: { X, Y, s } đổi ô sang px. */
    function banks(c, W, H, v, level) {
        var S = SCENES[level.scene], s = v.s, rise = level.rise || 0, lo = Math.max(H, v.Y(-8)) + 10;
        function side(x, top, dir) {
            var X = v.X(x), Yt = v.Y(top), edge = dir < 0 ? -40 : W + 40, r = rnd(dir < 0 ? 5 : 17), k;
            c.beginPath(); c.moveTo(edge, Yt); c.lineTo(X, Yt); c.lineTo(X, lo); c.lineTo(edge, lo); c.closePath();
            c.fillStyle = grad(c, Yt, Yt + s * 6, S.soil); c.fill(); c.save(); c.clip();
            for (k = 0; k < 26; k++) { c.globalAlpha = 0.3 + r() * 0.3; c.fillStyle = S.rock; c.beginPath(); c.ellipse(X + dir * r() * Math.max(s * 6, Math.abs(edge - X)), Yt + s * (0.7 + r() * 7), s * (0.12 + r() * 0.25), s * (0.08 + r() * 0.12), r() * 0.6, 0, 7); c.fill(); } c.globalAlpha = 1;
            // mố cầu xây bằng đá
            var w = s * 0.62, x0 = dir < 0 ? X - w : X, rows = Math.ceil((lo - Yt) / s / 0.34);
            for (k = 0; k < rows; k++) { var y = Yt + s * 0.12 + k * s * 0.34; c.fillStyle = k % 2 ? S.stone[0] : mix(S.stone[0], S.stone[1], 0.35); box(c, x0 + 1, y + 1, w - 2, s * 0.34 - 2, s * 0.05); c.fill(); c.fillStyle = S.stone[1]; c.fillRect(x0 + (k % 2 ? w * 0.38 : w * 0.64), y + 1, Math.max(1, s * 0.03), s * 0.34 - 2); }
            c.restore();
            c.strokeStyle = INK; c.lineWidth = Math.max(1.5, s * 0.045); c.lineJoin = 'round'; c.beginPath(); c.moveTo(edge, Yt); c.lineTo(X, Yt); c.lineTo(X, lo); c.stroke();
            // cỏ, rồi mặt đường
            c.fillStyle = S.grass2; c.beginPath(); c.moveTo(edge, Yt); for (k = 0; k <= 26; k++) { var gx = edge + (X - dir * -s * 0.62 - edge) * k / 26; c.lineTo(gx, Yt + s * (0.2 + (k % 2) * 0.12)); } c.lineTo(X + dir * s * 0.62, Yt); c.fill();
            c.fillStyle = '#4a4f6d'; c.fillRect(Math.min(edge, X), Yt, Math.abs(edge - X), s * 0.13); c.fillStyle = '#6d7396'; c.fillRect(Math.min(edge, X), Yt, Math.abs(edge - X), Math.max(1.5, s * 0.035));
        }
        if (level.pier) {
            var px = v.X(level.pier[0]), py = v.Y(level.pier[1]), pw = s * 0.36;
            c.beginPath(); c.moveTo(px - pw * 0.8, py); c.lineTo(px + pw * 0.8, py); c.lineTo(px + pw * 1.25, lo); c.lineTo(px - pw * 1.25, lo); c.closePath(); c.fillStyle = S.stone[0]; c.fill(); c.save(); c.clip(); c.fillStyle = S.stone[1]; c.fillRect(px + pw * 0.15, py, pw * 2, lo); for (var q = py + s * 0.35; q < lo; q += s * 0.36) c.fillRect(px - pw * 2, q, pw * 4, Math.max(1, s * 0.03)); c.restore();
            c.strokeStyle = INK; c.lineWidth = Math.max(1.5, s * 0.045); c.stroke();
            box(c, px - pw * 1.25, py - s * 0.02, pw * 2.5, s * 0.2, s * 0.05); c.fillStyle = S.stone[0]; c.fill(); c.stroke();
        }
        (level.towers || []).forEach(function (t) {
            var x = v.X(t[0]), y1 = v.Y(t[1] + 0.35), y0 = v.Y(t[0] === level.gap ? rise : 0), w = s * 0.17;
            c.beginPath(); c.moveTo(x - w * 0.75, y1); c.lineTo(x + w * 0.75, y1); c.lineTo(x + w * 1.5, y0); c.lineTo(x - w * 1.5, y0); c.closePath(); c.fillStyle = level.scene === 2 ? '#f4c95d' : '#e2603f'; c.fill(); c.save(); c.clip(); c.fillStyle = level.scene === 2 ? '#c98f35' : '#a93f2a'; c.fillRect(x + w * 0.2, y1, w * 2, y0 - y1); c.restore(); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, s * 0.045); c.stroke();
            disc(c, x, y1 - s * 0.08, s * 0.1, '#ff8a70'); c.stroke();
        });
        side(0, 0, -1); side(level.gap, rise, 1);
        // cây, đèn và cờ đích
        if (level.scene === 0) { palm(c, v.X(-0.55 - (v.pad > 2 ? 0.9 : 0)), v.Y(0), s * 1.9, '#8a5a36', '#3f9a4b'); if (v.pad > 2) palm(c, v.X(level.gap + 2.1), v.Y(rise), s * 2.2, '#8a5a36', '#46a552'); }
        else [[-0.75, 0], [level.gap + (v.pad > 2 ? 2 : 0.95), rise]].forEach(function (p) { var x = v.X(p[0]), y = v.Y(p[1]); c.strokeStyle = INK; c.lineWidth = s * 0.08; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 1.35); c.stroke(); var g = c.createRadialGradient(x, y - s * 1.45, 1, x, y - s * 1.45, s * 0.9); g.addColorStop(0, '#ffe9a8cc'); g.addColorStop(1, '#ffe9a800'); c.fillStyle = g; c.fillRect(x - s, y - s * 2.4, s * 2, s * 2); disc(c, x, y - s * 1.45, s * 0.17, '#fff3c4'); c.lineWidth = s * 0.04; c.stroke(); });
    }
    /** Lòng sông giữa hai bờ: nước phía trước chỉ vẽ trong khung này. */
    function channel(c, v, level, H) {
        c.beginPath(); c.rect(v.X(0) + 1, v.Y(level.water) - v.s, level.gap * v.s - 2, H);
    }
    function flag(c, v, level, up, t) {
        var x = v.X(level.gap + 0.55), y = v.Y(level.rise || 0), s = v.s, h = s * 1.25, k = y - h * (0.45 + 0.55 * up);
        c.strokeStyle = INK; c.lineWidth = Math.max(2, s * 0.06); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h - s * 0.05); c.stroke();
        c.beginPath(); c.moveTo(x, k); for (var i = 0; i <= 8; i++) c.lineTo(x + s * 0.62 * i / 8, k + Math.sin(t * 5 + i * 0.9) * s * 0.03 * i / 4); for (i = 8; i >= 0; i--) c.lineTo(x + s * 0.62 * i / 8, k + s * 0.4 + Math.sin(t * 5 + i * 0.9) * s * 0.03 * i / 4); c.closePath(); c.fillStyle = up > 0.5 ? '#34c77b' : '#fbbf24'; c.fill(); c.lineWidth = Math.max(1.2, s * 0.035); c.stroke();
    }
    function wave(c, W, y, t, amp, len) { c.moveTo(0, y); for (var x = 0; x <= W + 12; x += 12) c.lineTo(x, y + Math.sin(x / len + t) * amp + Math.sin(x / len * 0.43 - t * 0.7) * amp * 0.6); }
    /** Nền nước đứng yên, vẽ một lần. */
    function sea(c, W, H, hz, n) { c.fillStyle = grad(c, hz, H, SCENES[n].water); c.fillRect(0, hz, W, H - hz); }
    function water(c, W, H, y, hz, t, n) {
        var S = SCENES[n]; c.fillStyle = S.glint; for (var i = 0; i < 26; i++) { var k = (i * 0.618) % 1, yy = hz + (H - hz) * Math.pow(k, 1.6) * 0.55 + 3, w = 10 + 46 * k; c.globalAlpha = (0.12 + 0.22 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1))) * (n === 2 && i % 3 ? 0.5 : 1); box(c, ((i * 0.377) % 1) * W + Math.sin(t * 0.4 + i) * 8, yy, w, 1.5 + 2 * k, 2); c.fill(); } c.globalAlpha = 1;
    }
    function front(c, W, H, y, t, n) {
        var S = SCENES[n]; c.beginPath(); wave(c, W, y, t * 1.4, 3, 46); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fillStyle = grad(c, y, H, [S.water[0], S.water[1], S.water[2]]); c.globalAlpha = 0.72; c.fill(); c.globalAlpha = 0.85; c.strokeStyle = S.glint; c.lineWidth = 2; c.beginPath(); wave(c, W, y, t * 1.4, 3, 46); c.stroke(); c.globalAlpha = 1;
    }
    function fish(c, W, H, y, t, n) {
        for (var i = 0; i < 5; i++) { var d = i % 2 ? 1 : -1, x = ((t * (9 + i * 3) * d + i * W * 0.29) % (W + 80) + W + 80) % (W + 80) - 40, yy = y + (H - y) * (0.25 + 0.14 * i) + Math.sin(t + i) * 5, s = 7 + i % 3 * 3; if (yy > H - 6) continue; c.globalAlpha = 0.42; c.fillStyle = ['#ffb35c', '#ffe08a', '#ff8a70'][i % 3]; c.beginPath(); c.ellipse(x, yy, s, s * 0.5, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - d * s * 0.8, yy); c.lineTo(x - d * s * 1.6, yy - s * 0.5); c.lineTo(x - d * s * 1.6, yy + s * 0.5); c.fill(); } c.globalAlpha = 1;
    }
    function boat(c, v, level, t) {
        var q = level.boat, x = v.X((q[0] + q[2]) / 2), y = v.Y(level.water) + Math.sin(t * 1.4) * 2, s = v.s * 0.8; c.save(); c.translate(x, y); c.rotate(Math.sin(t) * 0.025);
        c.strokeStyle = INK; c.lineWidth = Math.max(1.4, s * 0.05); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-s, -s * 0.28); c.quadraticCurveTo(0, s * 0.12, s, -s * 0.32); c.quadraticCurveTo(s * 0.7, s * 0.28, 0, s * 0.3); c.quadraticCurveTo(-s * 0.7, s * 0.28, -s, -s * 0.28); c.closePath(); c.fillStyle = '#b8743c'; c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-s * 0.42, -s * 0.12); c.quadraticCurveTo(-s * 0.36, -s * 0.72, 0, -s * 0.74); c.quadraticCurveTo(s * 0.36, -s * 0.72, s * 0.42, -s * 0.12); c.closePath(); c.fillStyle = '#f0cf8b'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-s * 0.12, -s * 0.72); c.lineTo(-s * 0.17, -s * 0.1); c.moveTo(s * 0.12, -s * 0.72); c.lineTo(s * 0.17, -s * 0.1); c.stroke(); c.restore();
    }

    // ─── Thanh cầu ──────────────────────────────────────────────────────────
    var LOOK = { road: ['#666c8c', 0.19], wood: ['#dc9a52', 0.15], steel: ['#c6d3e6', 0.14], cable: ['#f7f2e6', 0.055] };
    function tint(m, load) { var a = Math.min(1, Math.abs(load)); return a < 0.03 ? LOOK[m][0] : mix(LOOK[m][0], load > 0 ? PULL : PUSH, Math.min(1, 0.25 + a * 0.85)); }
    /** Một thanh từ (x1,y1) tới (x2,y2), tính bằng px. load: -1 nén … 1 kéo. */
    function bar(c, m, x1, y1, x2, y2, s, load, o) {
        o = o || {}; var L = Math.hypot(x2 - x1, y2 - y1), w = Math.max(m === 'cable' ? 2.5 : 5, LOOK[m][1] * s), fill = o.fill || tint(m, load || 0), line = Math.max(1.4, s * 0.035);
        c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1)); if (o.alpha) c.globalAlpha = o.alpha; if (o.dash) c.setLineDash([7, 6]);
        if (m === 'cable') { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + line * 1.6; c.beginPath(); c.moveTo(0, 0); if (o.slack) c.quadraticCurveTo(L / 2, o.slack, L, 0); else c.lineTo(L, 0); c.stroke(); c.strokeStyle = fill; c.lineWidth = w; c.stroke(); }
        else {
            var top = m === 'road' ? -w * 0.32 : -w / 2; box(c, -w * 0.2, top, L + w * 0.4, w, m === 'steel' ? w * 0.2 : w * 0.35); c.fillStyle = fill; c.fill();
            c.save(); c.clip();
            if (m === 'road') { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-w, top, L + w * 2, w * 0.2); c.fillStyle = '#ffe9a8'; for (var x = w; x < L - w * 0.5; x += w * 2.4) c.fillRect(x, top + w * 0.42, w * 1.1, Math.max(1, w * 0.13)); }
            if (m === 'wood') { c.strokeStyle = 'rgba(110,55,20,.45)'; c.lineWidth = Math.max(1, w * 0.1); c.beginPath(); c.moveTo(w * 0.6, -w * 0.12); c.quadraticCurveTo(L / 2, -w * 0.3, L - w * 0.6, -w * 0.1); c.moveTo(w, w * 0.2); c.quadraticCurveTo(L / 2, w * 0.05, L - w, w * 0.22); c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, top, L, w * 0.16); }
            if (m === 'steel') { c.fillStyle = 'rgba(30,27,75,.22)'; c.fillRect(-w, -w * 0.14, L + w * 2, w * 0.28); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-w, top, L + w * 2, w * 0.16); c.fillStyle = 'rgba(30,27,75,.5)'; for (x = w * 1.4; x < L - w; x += w * 1.8) { c.beginPath(); c.arc(x, 0, w * 0.08, 0, 7); c.fill(); } }
            c.restore(); c.strokeStyle = o.line || INK; c.lineWidth = line; box(c, -w * 0.2, top, L + w * 0.4, w, m === 'steel' ? w * 0.2 : w * 0.35); c.stroke();
        }
        c.setLineDash([]);
        // mũi tên: kéo thì chỉ ra hai đầu, nén thì chỉ vào giữa (không chỉ dựa vào màu)
        if (o.marks && Math.abs(load) > 0.3 && L > 34) {
            var z = Math.max(4.5, s * 0.11), d = load > 0 ? 1 : -1, gap = z * 1.5; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.4; c.lineJoin = 'round';
            [-1, 1].forEach(function (k) { var x = L / 2 + k * gap, q = k * d; c.beginPath(); c.moveTo(x + q * z, 0); c.lineTo(x - q * z * 0.55, -z * 0.9); c.lineTo(x - q * z * 0.55, z * 0.9); c.closePath(); c.fill(); c.stroke(); });
        }
        c.restore();
    }
    function joint(c, x, y, s, fix) { var r = Math.max(3.6, s * 0.095); disc(c, x, y, r + Math.max(1.3, s * 0.03), INK); disc(c, x, y, r, fix ? '#fbbf24' : '#f5f3ff'); disc(c, x, y, r * 0.36, INK); }

    // ─── Xe của Chip ────────────────────────────────────────────────────────
    function wheel(c, x, y, r, spin, metal) { c.save(); c.translate(x, y); c.rotate(spin); disc(c, 0, 0, r, INK); disc(c, 0, 0, r * 0.62, metal || '#e7e9f7'); c.fillStyle = INK; for (var i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillRect(-r * 0.06, r * 0.18, r * 0.12, r * 0.36); } disc(c, 0, 0, r * 0.17, '#fbbf24'); c.restore(); }
    function part(c, x, y, w, h, r, fill, lw) { box(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); }
    /** Thân xe trong hệ trục: gốc ở giữa hai bánh, đơn vị ô, y xuống dưới. */
    function body(c, kind, g, chip, i) {
        var lw = 0.045, H = -0.12;
        function glass(x, y, w, h) { part(c, x, y, w, h, 0.07, '#c9f1ff', lw); }
        function driver(x, y, s) { if (chip && chip.width) c.drawImage(chip, x, y, s, s * chip.height / chip.width); }
        if (kind === 'mini') {
            part(c, -g / 2 - 0.42, H - 0.42, 0.98, 0.42, 0.06, '#3b82f6', lw); disc(c, -0.75, H - 0.5, 0.15, '#6cc04a'); disc(c, -0.5, H - 0.56, 0.17, '#ff8a4c'); disc(c, -0.24, H - 0.5, 0.15, '#8fd65f'); part(c, -g / 2 - 0.42, H - 0.36, 0.98, 0.36, 0.06, '#3b82f6', lw);
            box(c, 0.02, H - 0.92, 0.62, 0.94, 0.14); c.fillStyle = '#2563eb'; c.fill(); c.stroke(); glass(0.1, H - 0.84, 0.46, 0.46); c.save(); box(c, 0.1, H - 0.84, 0.46, 0.46, 0.07); c.clip(); driver(0.08, H - 0.86, 0.5); c.restore(); box(c, 0.1, H - 0.84, 0.46, 0.46, 0.07); c.stroke();
            part(c, 0.56, H - 0.4, 0.42, 0.42, 0.12, '#3b82f6', lw); disc(c, 0.9, H - 0.2, 0.065, '#fff3b0');
        } else if (kind === 'truck') {
            part(c, -g / 2 - 0.5, H - 1.12, 1.72, 1.1, 0.1, '#fbbf24', lw); c.fillStyle = '#fff7ed'; c.fillRect(-g / 2 - 0.46, H - 0.72, 1.64, 0.3); c.strokeRect(-g / 2 - 0.46, H - 0.72, 1.64, 0.3); c.fillStyle = '#6cc04a'; [0, 1, 2, 3].forEach(function (k) { c.beginPath(); c.ellipse(-g / 2 - 0.2 + k * 0.38, H - 0.57, 0.12, 0.07, -0.6, 0, 7); c.fill(); });
            part(c, 0.42, H - 0.98, 0.86, 0.98, 0.16, '#f97316', lw); glass(0.62, H - 0.88, 0.54, 0.5); c.save(); box(c, 0.62, H - 0.88, 0.54, 0.5, 0.07); c.clip(); driver(0.62, H - 0.89, 0.54); c.restore(); box(c, 0.62, H - 0.88, 0.54, 0.5, 0.07); c.stroke(); disc(c, 1.18, H - 0.2, 0.075, '#fff3b0'); part(c, -g / 2 - 0.5, H - 0.06, g + 1.1, 0.12, 0.05, '#4a4f6d', lw);
        } else if (kind === 'bus') {
            part(c, -g / 2 - 0.55, H - 1.16, g + 1.12, 1.16, 0.2, '#f0563c', lw); c.fillStyle = '#fff7ed'; c.fillRect(-g / 2 - 0.52, H - 0.44, g + 1.06, 0.14);
            [0, 1, 2, 3].forEach(function (k) { var x = -g / 2 - 0.4 + k * 0.56; glass(x, H - 1.02, 0.46, 0.46); c.save(); box(c, x, H - 1.02, 0.46, 0.46, 0.07); c.clip(); disc(c, x + 0.23, H - 0.62, 0.16, ['#8d6e63', '#ffd2a8', '#c9a27e', '#ffe08a'][k]); disc(c, x + 0.12, H - 0.79, 0.06, ['#8d6e63', '#ffd2a8', '#c9a27e', '#ffe08a'][k]); disc(c, x + 0.34, H - 0.79, 0.06, ['#8d6e63', '#ffd2a8', '#c9a27e', '#ffe08a'][k]); disc(c, x + 0.18, H - 0.64, 0.022, INK); disc(c, x + 0.29, H - 0.64, 0.022, INK); c.restore(); box(c, x, H - 1.02, 0.46, 0.46, 0.07); c.stroke(); });
            glass(g / 2 - 0.1, H - 1.04, 0.56, 0.56); c.save(); box(c, g / 2 - 0.1, H - 1.04, 0.56, 0.56, 0.07); c.clip(); driver(g / 2 - 0.1, H - 1.04, 0.56); c.restore(); box(c, g / 2 - 0.1, H - 1.04, 0.56, 0.56, 0.07); c.stroke(); disc(c, g / 2 + 0.48, H - 0.18, 0.07, '#fff3b0');
        } else if (i === 0) {
            part(c, -g / 2 - 0.42, H - 1.12, 0.86, 1.1, 0.1, '#0f9d76', lw); part(c, 0.1, H - 0.66, 1, 0.64, 0.18, '#17b88b', lw); part(c, 0.66, H - 0.98, 0.2, 0.36, 0.04, '#1e6f5c', lw); glass(-g / 2 - 0.28, H - 1, 0.56, 0.5); c.save(); box(c, -g / 2 - 0.28, H - 1, 0.56, 0.5, 0.07); c.clip(); driver(-g / 2 - 0.28, H - 1.01, 0.56); c.restore(); box(c, -g / 2 - 0.28, H - 1, 0.56, 0.5, 0.07); c.stroke(); part(c, -g / 2 - 0.52, H - 1.2, 1.06, 0.13, 0.05, '#fbbf24', lw); disc(c, 1.02, H - 0.34, 0.08, '#fff3b0'); c.lineWidth = lw; c.stroke();
        } else {
            part(c, -g / 2 - 0.42, H - 0.98, g + 0.84, 0.96, 0.1, i === 1 ? '#3b82f6' : '#fbbf24', lw); [0, 1, 2].forEach(function (k) { glass(-g / 2 - 0.26 + k * 0.6, H - 0.82, 0.42, 0.38); }); part(c, -g / 2 - 0.48, H - 1.06, g + 0.96, 0.12, 0.05, '#fff7ed', lw);
        }
    }
    /** Cả đoàn xe. bob: độ nhún (px). */
    function car(c, v, sim, chip, t) {
        var W = sim.car.wheels, s = v.s, moving = sim.state === 'run' && sim.drive;
        for (var i = 0; i < W.length; i += 2) {
            var f = W[i], b = W[i + 1], x1 = v.X(b.x), y1 = v.Y(b.y), x2 = v.X(f.x), y2 = v.Y(f.y), g = sim.car.links[i];
            if (i + 2 < W.length) { var n = W[i + 2]; c.strokeStyle = INK; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(x1, y1 - s * 0.14); c.lineTo(v.X(n.x), v.Y(n.y) - s * 0.14); c.stroke(); }
            c.save(); c.translate((x1 + x2) / 2, (y1 + y2) / 2); c.rotate(Math.atan2(y2 - y1, x2 - x1)); c.scale(s, s); c.translate(0, moving ? Math.sin(t * 22 + i) * 0.012 : 0); body(c, sim.car.kind, g, chip, i / 2); c.restore();
            var r = Bridge.WHEEL * s; wheel(c, x1, y1, r, b.spin); wheel(c, x2, y2, r, f.spin);
        }
    }

    // ─── Hình nhỏ trong sổ ──────────────────────────────────────────────────
    var st = 'stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    function ln(p, col, w) { return '<path d="' + p + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function deck(y, a, b) { return '<rect x="' + (a || 6) + '" y="' + y + '" width="' + ((b || 194) - (a || 6)) + '" height="6" rx="2" fill="#666c8c" ' + st + '/>'; }
    function river(y) { return '<path d="M0 ' + y + 'q12 -5 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0V110H0Z" fill="#4cc3bf"/>'; }
    function pier(x, y, h) { return '<rect x="' + (x - 5) + '" y="' + y + '" width="10" height="' + (h || 110 - y) + '" fill="#f1e6d2" ' + st + '/>'; }
    function shores(y) { return '<path d="M-3 ' + y + 'H26V110H-3Z" fill="#c98b52" ' + st + '/><path d="M203 ' + y + 'H174V110H203Z" fill="#c98b52" ' + st + '/>'; }
    function tri(x, y, w, h, n, col) { var p = 'M' + x + ' ' + y; for (var i = 0; i < n; i++) p += 'L' + (x + w * (i + 0.5)) + ' ' + (y - h) + 'L' + (x + w * (i + 1)) + ' ' + y; return ln(p, col) + ln('M' + (x + w / 2) + ' ' + (y - h) + 'H' + (x + w * (n - 0.5)), col); }
    function arrow(x, y, dx, col) { return ln('M' + x + ' ' + y + 'h' + dx + 'm' + (dx > 0 ? -7 : 7) + ' -6l' + (dx > 0 ? 7 : -7) + ' 6l' + (dx > 0 ? -7 : 7) + ' 6', col, 4); }
    var PIC = {
        span: function () { return river(88) + shores(56) + deck(50, 6, 194) + arrow(100, 30, -66, PULL) + arrow(100, 30, 66, PULL); },
        triangle: function () { return '<path d="M22 86L38 34H92L76 86Z" fill="#ffd9cd" ' + st + '/>' + ln('M116 86L148 30L180 86Z', '#dc9a52', 9) + ln('M116 86L148 30L180 86Z') + arrow(4, 26, 26, PUSH); },
        force: function () { return '<rect x="52" y="22" width="96" height="16" rx="5" fill="' + PULL + '" ' + st + '/><rect x="64" y="70" width="72" height="22" rx="5" fill="' + PUSH + '" ' + st + '/>' + arrow(44, 30, -34, PULL) + arrow(156, 30, 34, PULL) + arrow(18, 81, 36, PUSH) + arrow(182, 81, -36, PUSH); },
        truss: function () { return river(92) + shores(66) + tri(26, 64, 37, 32, 4, '#dc9a52') + deck(62); },
        roofed: function () { return river(94) + shores(72) + pier(74, 76) + pier(126, 76) + deck(70) + [0, 1, 2, 3, 4, 5].map(function (i) { return ln('M' + (32 + i * 27) + ' 70V44', '#b8743c', 4); }).join('') + '<path d="M14 46Q34 40 44 22H156Q166 40 186 46Z" fill="#c2553a" ' + st + '/>' + ln('M44 22Q40 14 34 14M156 22Q160 14 166 14') + ln('M70 24V45M100 24V45M130 24V45', '#8d3a28', 2); },
        comb: function () { return river(92) + deck(66) + [0, 1, 2, 3, 4, 5].map(function (i) { var x = 8 + i * 31; return ln('M' + x + ' 66Q' + (x + 15.5) + ' 18 ' + (x + 31) + ' 66', '#9fb3cc', 5) + ln('M' + x + ' 66Q' + (x + 15.5) + ' 18 ' + (x + 31) + ' 66', INK, 2) + ln('M' + (x + 10) + ' 66V48M' + (x + 21) + ' 66V48', INK, 1.6) + (i ? pier(x, 72) : ''); }).join(''); },
        pier: function () { return river(88) + shores(56) + pier(100, 58) + deck(50) + arrow(66, 32, -34, PULL) + arrow(66, 32, 28, PULL) + arrow(134, 32, -28, PULL) + arrow(134, 32, 34, PULL); },
        arch: function () { return river(98) + shores(36) + ln('M28 88Q100 14 172 88', PUSH, 8) + ln('M28 88Q100 14 172 88', INK, 2) + ln('M58 62V38M80 53V38M120 53V38M142 62V38', INK, 2.4) + deck(32); },
        weight: function () { return river(92) + shores(66) + deck(60) + '<rect x="78" y="32" width="44" height="20" rx="5" fill="#fbbf24" ' + st + '/><circle cx="88" cy="54" r="6" fill="' + INK + '"/><circle cx="112" cy="54" r="6" fill="' + INK + '"/>' + ln('M100 4V24m-7 -7l7 7l7 -7', PUSH, 4) + ln('M44 74V88m-5 -5l5 5l5 -5M156 74V88m-5 -5l5 5l5 -5', PUSH, 3); },
        slim: function () { return ln('M60 96Q30 56 60 16', '#dc9a52', 9) + ln('M140 96V56', '#dc9a52', 9) + ln('M60 2V12m-6 -6l6 6l6 -6M140 38V50m-6 -6l6 6l6 -6', PUSH, 4) + ln('M34 100H86M114 100H166', INK, 4); },
        cable: function () { return ln('M20 60Q30 50 40 60T60 60T80 60', '#dc9a52', 5) + ln('M112 60H188', PULL, 6) + arrow(4, 60, 13, PUSH) + arrow(96, 60, -13, PUSH) + arrow(112, 34, -14, PULL) + arrow(186, 34, 12, PULL); },
        stayed: function () { return river(92) + pier(62, 8) + pier(138, 8) + deck(66) + [14, 28, 42].map(function (d) { return [62, 138].map(function (x) { return ln('M' + (x - d - 4) + ' 66L' + x + ' ' + (10 + (42 - d) * 0.5) + 'L' + (x + d - 5) + ' 66', '#1d7bff', 2.2); }).join(''); }).join(''); },
        hung: function () { return river(92) + pier(52, 10) + pier(148, 10) + deck(66) + ln('M4 60L52 12Q100 88 148 12L196 60', PULL, 4) + ln('M70 66V36M85 66V46M100 66V50M115 66V46M130 66V36', INK, 2); },
        rail: function () { return river(94) + shores(72) + [26, 100, 174].slice(1, 2).map(function (x) { return pier(x, 72); }).join('') + deck(68) + ln('M8 68L44 44L100 20L156 44L192 68M26 68L44 44L63 68L72 32L100 68V20M100 68L128 32L137 68L156 44L174 68', '#8494ad', 4); },
        dragon: function () { return river(92) + pier(40, 70) + pier(160, 70) + deck(64) + ln('M6 58Q24 30 42 58Q100 -22 158 58Q174 36 184 44', '#fbbf24', 9) + ln('M6 58Q24 30 42 58Q100 -22 158 58Q174 36 184 44', INK, 1.6) + ln('M62 62V40M81 62V25M100 62V20M119 62V25M138 62V40', INK, 2) + '<path d="M180 36l14 2l-4 8l5 7l-16 2l-6 -9Z" fill="#fbbf24" ' + st + '/>'; },
    };
    function pic(k) { return '<svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" rx="12" fill="#e8f7f4"/>' + PIC[k]() + '</svg>'; }

    var api = { SCENES: SCENES, INK: INK, PULL: PULL, PUSH: PUSH, LOOK: LOOK, mix: mix, sky: sky, cloud: cloud, banks: banks, channel: channel, flag: flag, sea: sea, water: water, front: front, fish: fish, boat: boat, bar: bar, joint: joint, car: car, pic: pic, PICS: Object.keys(PIC), box: box, disc: disc };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.BridgeArt = api;
})(typeof window === 'object' ? window : this);
