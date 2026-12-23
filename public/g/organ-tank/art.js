/** Chip Và Xe Tăng Tí Hon · every picture, drawn by code (docs/nghiep-vu/91-organ-tank.md). Game9K's own drawings; real germs and organs have no faces.
 * The germs and organs are the same characters as in Chip Và Đội Bạch Cầu (public/g/immune-team/art.js), so the two games read as one series. */
(function () {
    'use strict';
    var TAU = Math.PI * 2, INK = '#33265e';
    function ell(c, x, y, a, b, r) { c.beginPath(); c.ellipse(x, y, a, b === undefined ? a : b, r || 0, 0, TAU); }
    function grad(c, x, y, r, stops) { var g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.06, x, y, r); stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); }); return g; }
    function ball(c, x, y, r, stops, line, w) { ell(c, x, y, r); c.fillStyle = grad(c, x, y, r * 1.05, stops); c.fill(); c.lineWidth = w || 4; c.strokeStyle = line; c.stroke(); }
    function shine(c, x, y, a, b, r) { ell(c, x, y, a, b, r === undefined ? -0.5 : r); c.fillStyle = 'rgba(255,255,255,.62)'; c.fill(); }
    /** mood: happy, sly (a germ up to something), oops (marked by antibodies), sleep, worry */
    function face(c, x, y, k, mood, ink) {
        ink = ink || INK; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 2.3;
        [-8, 8].forEach(function (e) {
            if (mood === 'sleep') { c.beginPath(); c.arc(e, -1, 4, 0.25, Math.PI - 0.25); c.stroke(); return; }
            var big = mood === 'oops' ? 5.8 : 4.9; ell(c, e, 0, big, big * 1.16); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.stroke(); c.lineWidth = 2.3;
            ell(c, e + (mood === 'oops' ? 0 : mood === 'sly' ? 0.6 : 0.4), mood === 'oops' ? 0.2 : 0.9, mood === 'oops' ? 2 : 3.2, mood === 'oops' ? 2 : 3.7); c.fillStyle = ink; c.fill(); if (mood !== 'oops') { ell(c, e + 1.7, -0.9, 1.25); c.fillStyle = '#fff'; c.fill(); }
        });
        if (mood === 'sly') { c.beginPath(); c.moveTo(-14, -8.5); c.lineTo(-4, -5); c.moveTo(14, -8.5); c.lineTo(4, -5); c.lineWidth = 2.8; c.stroke(); }
        if (mood === 'worry') { c.beginPath(); c.moveTo(-13, -6); c.lineTo(-6, -9); c.moveTo(13, -6); c.lineTo(6, -9); c.stroke(); }
        if (mood !== 'sly') { [-14.5, 14.5].forEach(function (e) { ell(c, e, 6.5, 3.3, 2.1); c.fillStyle = 'rgba(255,110,120,.5)'; c.fill(); }); }
        c.lineWidth = 2.3; c.beginPath();
        if (mood === 'oops') { ell(c, 0, 10, 2.9, 3.5); c.fillStyle = ink; c.fill(); } else if (mood === 'sleep') { ell(c, 0, 8, 1.9, 1.6); c.fillStyle = ink; c.fill(); }
        else if (mood === 'worry') { c.arc(0, 12.5, 4, Math.PI + 0.4, TAU - 0.4); c.stroke(); }
        else if (mood === 'sly') { c.arc(1, 5.5, 4.6, 0.1, Math.PI * 0.86); c.stroke(); }
        else { c.moveTo(-4.6, 5.4); c.quadraticCurveTo(0, 13.5, 4.6, 5.4); c.closePath(); c.fillStyle = '#c9365a'; c.fill(); c.stroke(); }
        c.restore();
    }
    function wavy(c, x, y, a, len, amp, w, col) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); for (var i = 1; i <= 14; i++) c.lineTo(i / 14 * len, Math.sin(i * 0.95) * amp * Math.min(1, i / 4)); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); c.restore(); }

    // ─── Germs, about (0,0), 100 units across ───
    var GERM = {
        // two cocci side by side in one slippery capsule
        pneumo: function (c, m) {
            c.beginPath(); c.roundRect(-52, -36, 104, 72, 36); c.fillStyle = 'rgba(255,214,224,.55)'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = 'rgba(214,72,110,.55)'; c.stroke(); shine(c, -30, -27, 12, 3, -0.3);
            [-20, 20].forEach(function (x) { c.beginPath(); c.moveTo(x - 24 * Math.sign(x) * -1, 0); ball(c, x, 0, 23.5, ['#ffd3dc', '#ff7d97', '#dd3f68'], '#97214a', 4); shine(c, x - 9, -12, 5.6, 3.6); });
            face(c, -20, 1, 0.8, m, '#5c1235'); face(c, 20, 1, 0.8, m, '#5c1235');
        },
        // two kinds of spikes stand on the envelope
        flu: function (c, m) {
            for (var i = 0; i < 14; i++) { var a = i * TAU / 14, x = Math.cos(a), y = Math.sin(a), n = i % 4 === 3; c.beginPath(); c.moveTo(x * 30, y * 30); c.lineTo(x * 45, y * 45); c.lineWidth = n ? 4 : 6.5; c.lineCap = 'round'; c.strokeStyle = n ? '#d98a00' : '#0c7f7c'; c.stroke(); ell(c, x * 46, y * 46, n ? 6 : 4.4); c.fillStyle = n ? '#ffc23d' : '#3fd0c3'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = n ? '#a86400' : '#0b6663'; c.stroke(); }
            ball(c, 0, 0, 35, ['#d3fff3', '#4fd9c5', '#159a92'], '#0b6663', 4); shine(c, -13, -20, 9, 5.4); face(c, 0, 2, 1.25, m, '#0a3d46');
        },
        // a spiral body with flagella at one end
        hpylori: function (c, m) {
            [[-0.35, 0], [0, 4], [0.35, 8]].forEach(function (f) { wavy(c, 24, -20 + f[1], -0.75 + f[0], 34, 4.5, 3.2, '#4f8f13'); });
            function body() { c.beginPath(); c.moveTo(-30, 24); c.bezierCurveTo(-8, 44, -6, 2, 6, 0); c.bezierCurveTo(20, -4, 14, -30, 30, -22); }
            c.lineCap = 'round'; body(); c.lineWidth = 37; c.strokeStyle = '#467f12'; c.stroke(); body(); c.lineWidth = 29; c.strokeStyle = '#93d63c'; c.stroke();
            c.save(); c.translate(-3.5, -5); body(); c.lineWidth = 9; c.strokeStyle = 'rgba(235,255,170,.75)'; c.stroke(); c.restore();
            ball(c, -26, 18, 20.5, ['#efffb0', '#a7e34a', '#6db622'], '#467f12', 4); c.fillStyle = '#98d940'; ell(c, -13, 17, 9, 11); c.fill(); face(c, -25, 18, 0.88, m, '#26430a');
        },
        // a rod with short pili and flagella all around
        ecoli: function (c, m) {
            [[-34, 20, 2.35], [-8, 26, 1.75], [24, 24, 0.95], [44, 4, 0.1], [30, -22, -0.85], [-28, -24, -2.3]].forEach(function (f) { wavy(c, f[0], f[1], f[2], 25, 3.6, 2.8, '#3565bf'); });
            c.lineWidth = 2; c.strokeStyle = '#3565bf'; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 9, -20); c.lineTo(i * 9.6, -30); c.moveTo(i * 9, 20); c.lineTo(i * 9.6, 30); c.stroke(); }
            c.beginPath(); c.roundRect(-44, -22, 88, 44, 22); var g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, '#cfe6ff'); g.addColorStop(0.45, '#6fb0ff'); g.addColorStop(1, '#3a78e0'); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = '#234a9c'; c.stroke();
            c.beginPath(); c.roundRect(-32, -17, 52, 6.5, 3.2); c.fillStyle = 'rgba(255,255,255,.62)'; c.fill(); wavy(c, 14, 5, -0.1, 20, 3, 3, 'rgba(35,74,156,.45)'); face(c, -13, 3, 1, m, '#16306b');
        },
        // a small sphere: an envelope with a core inside
        hbv: function (c, m) {
            for (var i = 0; i < 18; i++) { var a = i * TAU / 18; ell(c, Math.cos(a) * 41, Math.sin(a) * 41, 6.6); c.fillStyle = i % 2 ? '#c69bff' : '#a873f5'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5a2aa6'; c.stroke(); }
            ball(c, 0, 0, 38, ['#f4e6ff', '#c49bff', '#8a50e0'], '#5a2aa6', 4); c.beginPath(); for (i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6 + 0.52) * 28, Math.sin(i * TAU / 6 + 0.52) * 28); c.closePath(); c.fillStyle = 'rgba(255,255,255,.26)'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = 'rgba(90,42,166,.4)'; c.stroke(); shine(c, -15, -23, 9, 5); face(c, 0, 2, 1.25, m, '#32125f');
        },
        // cocci that stay together like a bunch of grapes
        staph: function (c, m) {
[[-33, -27, 15], [-6, -36, 13.5], [22, -30, 16], [43, -15, 12.5], [-42, -3, 12], [36, 9, 14.5], [16, 28, 15.5], [-6, 43, 11]].forEach(function (p) { ball(c, p[0], p[1], p[2], ['#fff0a0', '#ffb02e', '#dd7a10'], '#8a4204', 3.6); shine(c, p[0] - 5, p[1] - 6, 3.8, 2.4); });
            ball(c, -9, 1, 23.5, ['#fff3b8', '#ffbf40', '#e88a16'], '#8a4204', 4); shine(c, -18, -11, 6, 3.6); face(c, -9, 3, 0.98, m, '#552a00');
        },
    };

    // ─── Organs ───
    var ORGAN = {
        lungs: function (c, m) {
            c.lineCap = 'round'; [['#a33d63', 15], ['#ffc7d4', 8]].forEach(function (s) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(0, -48); c.lineTo(0, -20); c.moveTo(0, -20); c.quadraticCurveTo(-4, -8, -18, -5); c.moveTo(0, -20); c.quadraticCurveTo(4, -8, 18, -5); c.stroke(); });
            [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(9, -14); c.bezierCurveTo(14, -40, 32, -36, 41, -8); c.bezierCurveTo(50, 18, 51, 42, 38, 44); c.bezierCurveTo(26, 45, 12, 36, 9, 26); c.closePath(); c.fillStyle = grad(c, 28, 6, 46, ['#ffe0e6', '#ff9db2', '#ee6c8c']); c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#a33d63'; c.stroke(); c.beginPath(); c.moveTo(11, 12); c.quadraticCurveTo(26, 10, 45, 22); c.lineWidth = 2.6; c.strokeStyle = 'rgba(163,61,99,.42)'; c.stroke(); shine(c, 25, -22, 6, 3.4, 1); c.restore(); });
            face(c, -26, 8, 0.78, m); face(c, 26, 8, 0.78, m);
        },
        stomach: function (c, m) { c.beginPath(); c.moveTo(-14, -48); c.bezierCurveTo(-10, -30, -8, -26, -2, -24); c.bezierCurveTo(4, -46, 42, -44, 44, -8); c.bezierCurveTo(46, 30, 16, 46, -12, 38); c.bezierCurveTo(-24, 34, -28, 28, -36, 40); c.lineTo(-48, 28); c.bezierCurveTo(-40, 10, -26, 12, -20, 4); c.bezierCurveTo(-14, -8, -24, -24, -30, -44); c.closePath(); c.fillStyle = grad(c, 6, 0, 56, ['#ffe9cf', '#ffb27d', '#ec7d4e']); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = '#a2431f'; c.stroke(); shine(c, 20, -30, 11, 4.6, 0.3); face(c, 11, 2, 1.3, m); },
        kidneys: function (c, m) { [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); c.lineCap = 'round'; c.beginPath(); c.moveTo(9, 4); c.quadraticCurveTo(4, 22, 6, 46); c.lineWidth = 10; c.strokeStyle = '#a3642a'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffdc8f'; c.stroke(); c.beginPath(); c.moveTo(12, -2); c.bezierCurveTo(16, -10, 4, -22, 14, -34); c.bezierCurveTo(28, -48, 50, -28, 49, 0); c.bezierCurveTo(48, 30, 28, 44, 15, 32); c.bezierCurveTo(5, 22, 16, 10, 12, -2); c.closePath(); c.fillStyle = grad(c, 30, -4, 44, ['#ffd9d2', '#f08f83', '#cc5a5a']); c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#8c3140'; c.stroke(); shine(c, 28, -28, 8, 4, 0.2); c.restore(); }); face(c, -30, 2, 0.8, m); face(c, 30, 2, 0.8, m); },
        liver: function (c, m) { ell(c, -8, 30, 9, 14, 0.2); c.fillStyle = grad(c, -8, 30, 14, ['#e9ffb0', '#a5d84a', '#6ca520']); c.fill(); c.lineWidth = 3.6; c.strokeStyle = '#4c7a12'; c.stroke(); c.beginPath(); c.moveTo(-46, -4); c.bezierCurveTo(-48, -36, -14, -40, 6, -32); c.bezierCurveTo(24, -28, 42, -28, 49, -20); c.bezierCurveTo(46, -2, 26, 8, 10, 12); c.bezierCurveTo(-4, 26, -22, 40, -36, 34); c.bezierCurveTo(-46, 28, -46, 12, -46, -4); c.closePath(); c.fillStyle = grad(c, -8, -4, 58, ['#f0bb93', '#c97250', '#96432f']); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = '#662417'; c.stroke(); c.beginPath(); c.moveTo(12, -30); c.quadraticCurveTo(8, -14, 12, 10); c.lineWidth = 3; c.strokeStyle = 'rgba(102,36,23,.4)'; c.stroke(); shine(c, -24, -25, 12, 4.6, -0.3); face(c, -15, 1, 1.25, m, '#3d1022'); },
        heart: function (c, m) { c.lineCap = 'round'; [['#8f2747', 19], ['#ff9fb0', 11]].forEach(function (s) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(-4, -18); c.bezierCurveTo(-6, -48, 22, -48, 22, -28); c.stroke(); }); [['#2f4f9e', 14], ['#8fb4ff', 7]].forEach(function (s) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(-23, -16); c.lineTo(-24, -42); c.stroke(); }); c.beginPath(); c.moveTo(4, 47); c.bezierCurveTo(-34, 34, -48, 6, -40, -12); c.bezierCurveTo(-32, -28, -12, -28, -2, -16); c.bezierCurveTo(10, -30, 38, -26, 42, -6); c.bezierCurveTo(46, 18, 26, 36, 4, 47); c.closePath(); c.fillStyle = grad(c, 0, 6, 54, ['#ffd0d6', '#ff7d8f', '#e2475f']); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = '#8f2747'; c.stroke(); shine(c, -24, -12, 9, 5); face(c, 1, 8, 1.35, m); },
        brain: function (c, m) { c.beginPath(); c.moveTo(14, 22); c.lineTo(17, 47); c.lineTo(28, 47); c.lineTo(32, 20); c.closePath(); c.fillStyle = '#c987bd'; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#8b3a7c'; c.stroke(); c.beginPath(); c.moveTo(-34, 22); c.bezierCurveTo(-52, 16, -52, -6, -38, -12); c.bezierCurveTo(-38, -32, -18, -40, -6, -32); c.bezierCurveTo(8, -46, 30, -36, 32, -24); c.bezierCurveTo(50, -20, 53, 4, 42, 12); c.bezierCurveTo(40, 30, 20, 34, 8, 28); c.bezierCurveTo(-6, 38, -26, 34, -34, 22); c.closePath(); c.fillStyle = grad(c, 0, -2, 54, ['#ffe3f1', '#ffaed3', '#e27fb5']); c.fill(); c.lineWidth = 4.4; c.strokeStyle = '#8b3a7c'; c.stroke(); c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(139,58,124,.5)'; c.beginPath(); [[-38, -12, -28, -14, -26, -4], [-6, -32, -10, -24, -2, -20], [32, -24, 24, -26, 20, -18], [42, 12, 34, 12, 34, 4], [-20, -30, -24, -20, -16, -18], [8, -36, 14, -30, 10, -24]].forEach(function (p) { c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); }); c.stroke(); shine(c, -24, -25, 8, 4, -0.4); face(c, 1, 5, 1.35, m); },
    };


    // ─── Six places: floor, tissue and its side, line, ink ───
    var LAND = {
        lungs: { out: ['#bfe3f5', '#f7c3cf'], floor: ['#f3fbff', '#fdeef1'], top: ['#ffc9d5', '#f893ab'], side: '#c4567a', line: '#9c3c60', deco: '#fff' },
        stomach: { out: ['#ffe2a6', '#f9ae7c'], floor: ['#fffbea', '#fff0d9'], top: ['#ffd09a', '#f49d5c'], side: '#bd6028', line: '#97481a', deco: '#fff3dc' },
        kidneys: { out: ['#b9ecdf', '#8fd0d8'], floor: ['#f3fffb', '#e8f8f6'], top: ['#a5e6d1', '#58bda3'], side: '#2a8172', line: '#1d665a', deco: '#fdfff0' },
        liver: { out: ['#f6d9a8', '#dd9a74'], floor: ['#fff8e9', '#fdeeda'], top: ['#eeb284', '#c97450'], side: '#87402a', line: '#6d2f1c', deco: '#ffe7c8' },
        heart: { out: ['#ffd0d2', '#f58fa3'], floor: ['#fff6f5', '#ffebed'], top: ['#ffa9ac', '#ec6c79'], side: '#a83251', line: '#87233f', deco: '#ffe3e2' },
        brain: { out: ['#d6cffc', '#f3b9dd'], floor: ['#fbf9ff', '#f8effc'], top: ['#ccb6f8', '#9d7ce0'], side: '#5f3da8', line: '#4b2d8b', deco: '#fff0fb' },
    };
    var COLS = 11, ROWS = 13;
    /** One smooth outline of all the tissue: a rounded tile each, joined to its neighbours. */
    function tissue(c, map, u, dy) {
        var r = u * 0.32, m = u * 0.11; /* the tissue stands back a little, so tank and germs can be drawn larger than their lane */ c.beginPath(); function is(x, y) { return y >= 0 && y < ROWS && x >= 0 && x < COLS && map[y][x] === '#'; }
        for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) { if (!is(x, y)) continue; var px = x * u, py = y * u + dy; c.roundRect(px + m, py + m, u - 2 * m, u - 2 * m, r); if (is(x + 1, y)) c.rect(px + u / 2, py + m, u, u - 2 * m); if (is(x, y + 1)) c.rect(px + m, py + u / 2, u - 2 * m, u); if (is(x + 1, y) && is(x, y + 1) && is(x + 1, y + 1)) c.rect(px + u / 2, py + u / 2, u, u); }
    }
    var DECO = {
        lungs: function (c, u) { [[0.3, 0.32, 0.13], [0.62, 0.26, 0.1], [0.7, 0.6, 0.14], [0.36, 0.68, 0.11]].forEach(function (p) { ell(c, p[0] * u, p[1] * u, p[2] * u); c.stroke(); }); },
        stomach: function (c, u) { [0.3, 0.52, 0.74].forEach(function (y) { c.beginPath(); c.moveTo(0.16 * u, y * u); c.bezierCurveTo(0.35 * u, (y - 0.13) * u, 0.6 * u, (y + 0.13) * u, 0.84 * u, y * u); c.stroke(); }); },
        kidneys: function (c, u) { c.beginPath(); c.moveTo(0.28 * u, 0.2 * u); c.lineTo(0.28 * u, 0.62 * u); c.arc(0.39 * u, 0.62 * u, 0.11 * u, Math.PI, 0, true); c.lineTo(0.5 * u, 0.38 * u); c.arc(0.61 * u, 0.38 * u, 0.11 * u, Math.PI, 0); c.lineTo(0.72 * u, 0.8 * u); c.stroke(); },
        liver: function (c, u) { c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(u * (0.5 + 0.3 * Math.cos(i * TAU / 6)), u * (0.5 + 0.3 * Math.sin(i * TAU / 6))); c.closePath(); c.stroke(); ell(c, u * 0.5, u * 0.5, u * 0.07); c.fill(); },
        heart: function (c, u) { for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(u * (0.18 + i * 0.2), u * 0.2); c.quadraticCurveTo(u * (0.28 + i * 0.2), u * 0.5, u * (0.18 + i * 0.2), u * 0.8); c.stroke(); } },
        brain: function (c, u) { c.beginPath(); c.moveTo(0.18 * u, 0.36 * u); c.bezierCurveTo(0.3 * u, 0.1 * u, 0.46 * u, 0.62 * u, 0.6 * u, 0.32 * u); c.bezierCurveTo(0.68 * u, 0.18 * u, 0.86 * u, 0.3 * u, 0.78 * u, 0.46 * u); c.moveTo(0.22 * u, 0.7 * u); c.bezierCurveTo(0.36 * u, 0.5 * u, 0.5 * u, 0.92 * u, 0.76 * u, 0.7 * u); c.stroke(); },
    };
    /** The board of one organ, painted once. u: points in a tile; the board starts at (0,0). */
    function board(c, id, map, u) {
        var L = LAND[id], w = COLS * u, h = ROWS * u, g, x, y, pad = u * 0.34;
        // the raised rim, then the floor
        c.beginPath(); c.roundRect(-pad, -pad + u * 0.2, w + 2 * pad, h + 2 * pad, u * 0.7); c.fillStyle = L.line; c.fill();
        c.beginPath(); c.roundRect(-pad, -pad, w + 2 * pad, h + 2 * pad, u * 0.7); g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, L.top[0]); g.addColorStop(1, L.top[1]); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2, u * 0.07); c.strokeStyle = L.line; c.stroke();
        c.beginPath(); c.roundRect(0, 0, w, h, u * 0.42); c.fillStyle = L.side; c.fill(); c.save(); c.clip(); c.beginPath(); c.roundRect(0, u * 0.17, w, h, u * 0.42); g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, L.floor[0]); g.addColorStop(1, L.floor[1]); c.fillStyle = g; c.fill();
        c.fillStyle = L.top[0]; c.globalAlpha = 0.34; for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) { ell(c, (x + 0.5) * u, (y + 0.55) * u, u * 0.055); c.fill(); } c.globalAlpha = 1;
        // gates: soft glowing openings
        for (x = 0; x < COLS; x++) if (map[0][x] === 'S') { g = c.createRadialGradient((x + 0.5) * u, 0, 0, (x + 0.5) * u, 0, u * 1.1); g.addColorStop(0, 'rgba(90,50,130,.42)'); g.addColorStop(1, 'rgba(90,50,130,0)'); c.fillStyle = g; c.fillRect((x - 1) * u, 0, 3 * u, u * 1.2); }
        // the line tanks do not cross
        c.save(); c.setLineDash([u * 0.02, u * 0.36]); c.lineCap = 'round'; c.lineWidth = u * 0.13; c.strokeStyle = L.side; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(u * 0.3, 2 * u + u * 0.02); c.lineTo(w - u * 0.2, 2 * u + u * 0.02); c.stroke(); c.restore();
        // tissue: shadow, side, top, light, pattern
        tissue(c, map, u, u * 0.3); c.fillStyle = 'rgba(60,30,80,.16)'; c.fill(); tissue(c, map, u, u * 0.15); c.fillStyle = L.side; c.fill(); c.lineWidth = Math.max(2, u * 0.08); c.lineJoin = 'round';
        c.save(); tissue(c, map, u, -u * 0.06); c.strokeStyle = L.line; c.stroke(); g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, L.top[0]); g.addColorStop(1, L.top[1]); c.fillStyle = g; c.fill(); c.restore();
        c.save(); tissue(c, map, u, -u * 0.06); c.clip(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineCap = 'round'; for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) if (map[y][x] === '#') { if (y === 0 || map[y - 1][x] !== '#') { c.lineWidth = u * 0.09; c.beginPath(); c.moveTo((x + 0.24) * u, (y + 0.1) * u); c.lineTo((x + 0.62) * u, (y + 0.1) * u); c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); } c.save(); c.translate(x * u, (y - 0.03) * u); c.lineWidth = u * 0.055; c.strokeStyle = c.fillStyle = L.deco; c.globalAlpha = 0.62; DECO[id](c, u); c.restore(); }
        c.restore(); c.restore();
    }

    // ─── The tank, seen from above. Make-believe: there is no such thing in a body. ───
    var PAINT = [{ body: ['#8fd0ff', '#3f8ff0', '#2463c4'], line: '#173a86', trim: '#ffd23f' }, { body: ['#9ff0dd', '#2cc4aa', '#138672'], line: '#0b5247', trim: '#ff9ab0' }];
    /** Turned to its direction; the driver on top is drawn upright by driver(). r: half of its size. */
    function tank(c, r, o) {
        var p = PAINT[o.skin || 0], k = r / 50, t = (o.roll || 0) * 60 % 14; c.save(); c.scale(k, k); ell(c, 2, 10, 50, 46); c.fillStyle = 'rgba(50,30,80,.2)'; c.fill(); c.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[o.dir]);
        [-1, 1].forEach(function (s) { c.save(); c.beginPath(); c.roundRect(s * 34 - 13, -45, 26, 90, 12); c.fillStyle = '#4a4668'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#221c44'; c.stroke(); c.clip(); c.strokeStyle = '#8983ad'; c.lineWidth = 5; for (var y = -60 + t; y < 60; y += 14) { c.beginPath(); c.moveTo(s * 34 - 11, y); c.lineTo(s * 34 + 11, y); c.stroke(); } c.restore(); });
        c.beginPath(); c.roundRect(-29, -39, 58, 80, 21); c.fillStyle = grad(c, 0, -4, 56, p.body); c.fill(); c.lineWidth = 5; c.strokeStyle = p.line; c.stroke(); c.beginPath(); c.moveTo(-15, 32); c.lineTo(15, 32); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = p.trim; c.stroke();
        var kick = (o.kick || 0) * 90; c.beginPath(); c.roundRect(-9.5, -66 + kick, 19, 46, 8); c.fillStyle = p.body[1]; c.fill(); c.stroke(); c.lineWidth = 5; c.strokeStyle = p.line; c.beginPath(); c.roundRect(-9.5, -66 + kick, 19, 46, 8); c.stroke(); c.beginPath(); c.roundRect(-13, -70 + kick, 26, 15, 7); c.fillStyle = p.trim; c.fill(); c.stroke();
        ball(c, 0, 3, 30, ['#ffffff', '#dff2ff', '#a9d4f5'], p.line, 5); c.restore();
    }
    function driver(c, image, x, y, w, o) { if (image && image.complete && image.naturalWidth) c.drawImage(image, x - w / 2, y - w * 0.62, w, w * image.naturalHeight / image.naturalWidth); if (o && o.dizzy) { c.save(); c.translate(x, y - w * 0.62); c.fillStyle = '#ffd23f'; for (var i = 0; i < 3; i++) { var a = o.t * 5 + i * TAU / 3; star(c, Math.cos(a) * w * 0.42, Math.sin(a) * w * 0.12, w * 0.11); } c.restore(); } }
    function star(c, x, y, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = i * TAU / 10 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
    /** The shield: a plate of glass across the lane; cracks show what is left. u: a tile */
    function shield(c, u, o) {
        var pop = Math.min(1, o.age * 6), k = 0.6 + 0.4 * pop; c.save(); if (o.dir === 'left' || o.dir === 'right') c.rotate(Math.PI / 2); c.scale(k, k); c.beginPath(); c.roundRect(-u * 0.46, -u * 0.06, u * 0.92, u * 0.32, u * 0.15); c.fillStyle = 'rgba(40,30,80,.22)'; c.fill();
        c.beginPath(); c.roundRect(-u * 0.47, -u * 0.2, u * 0.94, u * 0.36, u * 0.17); var g = c.createLinearGradient(0, -u * 0.2, 0, u * 0.2); g.addColorStop(0, '#f2fdff'); g.addColorStop(0.5, '#8fe3ff'); g.addColorStop(1, '#35aee6'); c.globalAlpha = 0.95; c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2, u * 0.07); c.strokeStyle = '#1668a5'; c.stroke(); c.beginPath(); c.moveTo(-u * 0.32, -u * 0.1); c.lineTo(u * 0.1, -u * 0.1); c.lineWidth = u * 0.06; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke();
        c.lineWidth = u * 0.04; c.strokeStyle = '#1668a5'; for (var i = 0; i < o.of - o.hp; i++) { var x = (i * 0.21 - 0.36) * u; c.beginPath(); c.moveTo(x, -u * 0.18); c.lineTo(x + u * 0.07, -u * 0.04); c.lineTo(x - u * 0.02, u * 0.04); c.lineTo(x + u * 0.05, u * 0.14); c.stroke(); } c.restore();
    }
    /** Many germs in one slime: slow and strong. */
    function crowd(c, r, look, t, put) { c.beginPath(); for (var i = 0; i <= 36; i++) { var a = i / 36 * TAU, q = r * (1.02 + 0.05 * Math.sin(a * 5 + t * 2.2)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = 'rgba(214,240,170,.72)'; c.fill(); c.lineWidth = r * 0.1; c.strokeStyle = '#7fa33a'; c.stroke(); for (i = 0; i < 7; i++) { var b = i ? i * TAU / 6 + t * 0.4 : 0, d = i ? r * 0.58 : 0; put(look, Math.cos(b) * d, Math.sin(b) * d, r * 0.78); } }
    function captain(c, r, o) { c.save(); c.scale(r / 50, r / 50); ell(c, 2, 12, 46, 42); c.fillStyle = 'rgba(50,30,80,.2)'; c.fill(); for (var i = 0; i < 12; i++) { var a = i * TAU / 12 + (o.t || 0) * 0.6; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a) * 48, Math.sin(a) * 48); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#7a1f57'; c.stroke(); ell(c, Math.cos(a) * 49, Math.sin(a) * 49, 6.5); c.fillStyle = '#ff8fc4'; c.fill(); } ball(c, 0, 0, 39, ['#ffd9ec', '#f062a6', '#b22a75'], '#6b1549', 5); shine(c, -14, -23, 10, 5.5); face(c, 0, 4, 1.5, 'sly', '#430a2c'); c.beginPath(); c.moveTo(-20, -30); c.lineTo(-22, -52); c.lineTo(-9, -42); c.lineTo(0, -57); c.lineTo(9, -42); c.lineTo(22, -52); c.lineTo(20, -30); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 4.5; c.lineJoin = 'round'; c.strokeStyle = '#8a5a00'; c.stroke(); c.restore(); }

    // ─── What each organ really defends itself with, as buttons and cards ───
    var GUARD = {
        sweep: function (c) { c.lineCap = 'round'; for (var i = 0; i < 6; i++) { var x = -37 + i * 15; c.beginPath(); c.moveTo(x, 34); c.quadraticCurveTo(x + 2, 4, x + 15, -10); c.lineWidth = 10; c.strokeStyle = '#a73d64'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffc0d0'; c.stroke(); } c.beginPath(); c.moveTo(-34, -24); c.bezierCurveTo(-14, -40, 6, -12, 34, -30); c.lineWidth = 11; c.strokeStyle = '#1d7fae'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#a6ecff'; c.stroke(); },
        acid: function (c) { c.beginPath(); c.moveTo(0, -44); c.bezierCurveTo(10, -22, 33, -4, 31, 17); c.bezierCurveTo(29, 50, -29, 50, -31, 17); c.bezierCurveTo(-33, -4, -10, -22, 0, -44); c.closePath(); c.fillStyle = grad(c, 0, 8, 40, ['#fdffc4', '#d6ee3f', '#8fbf12']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#5a7d06'; c.stroke(); [[-9, 20, 7], [11, 10, 5], [6, 28, 4]].forEach(function (p) { ell(c, p[0], p[1], p[2]); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); }); },
        flow: function (c) { c.lineCap = 'round'; [-24, 0, 24].forEach(function (y, i) { [['#1d6aa8', 15], ['#8fdcff', 9]].forEach(function (s) { c.beginPath(); c.moveTo(-38, y + 6); c.bezierCurveTo(-20, y - 14, -6, y + 20, 12, y + 2); c.quadraticCurveTo(24, y - 8, 38, y + 2); c.lineWidth = s[1]; c.strokeStyle = s[0]; c.stroke(); }); void i; }); },
        kupffer: function (c) { c.beginPath(); for (var i = 0; i <= 30; i++) { var a = i / 30 * TAU, q = 38 + 8 * Math.sin(a * 5); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = grad(c, 0, 0, 46, ['#fffdf5', '#ffe2b0', '#eeb066']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#8f551c'; c.stroke(); ball(c, 13, -15, 11, ['#d6bcff', '#9a72e6', '#6b45bd'], '#4b2a93', 3); face(c, -2, 5, 1.3, 'happy'); },
        smooth: function (c) { c.beginPath(); c.roundRect(-42, -10, 84, 40, 20); c.fillStyle = grad(c, 0, 8, 50, ['#fff', '#ffc2cb', '#f07f92']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#97304c'; c.stroke(); shine(c, -14, -1, 20, 4, 0); c.fillStyle = '#ffd23f'; [[-20, -30, 13], [10, -34, 9], [30, -24, 11]].forEach(function (p) { star(c, p[0], p[1], p[2]); c.lineWidth = 2.5; c.strokeStyle = '#a56a00'; c.stroke(); }); },
        barrier: function (c) { [[-24, -22], [4, -22], [32, -22], [-36, 2], [-10, 2], [18, 2], [40, 2], [-24, 26], [4, 26], [32, 26]].forEach(function (p) { c.beginPath(); c.roundRect(Math.max(-43, p[0] - 15), p[1] - 10, Math.min(43, p[0] + 11) - Math.max(-43, p[0] - 15), 20, 7); c.fillStyle = '#c9b2fb'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#5a37a6'; c.stroke(); }); },
        shield: function (c) { c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(20, -30, 36, -30); c.bezierCurveTo(38, 8, 22, 32, 0, 44); c.bezierCurveTo(-22, 32, -38, 8, -36, -30); c.quadraticCurveTo(-20, -30, 0, -42); c.closePath(); c.fillStyle = grad(c, 0, 0, 46, ['#f2fdff', '#8fe3ff', '#35aee6']); c.fill(); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#1668a5'; c.stroke(); shine(c, -13, -20, 9, 4.4); },
        star: function (c) { c.fillStyle = '#ffd23f'; star(c, 0, 2, 46); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#a56a00'; c.stroke(); shine(c, -9, -12, 7, 4); },
        bubble: function (c) { ball(c, 0, 0, 42, ['rgba(255,255,255,.95)', 'rgba(228,160,255,.8)', 'rgba(150,70,200,.85)'], '#6d2a9a', 6); shine(c, -14, -18, 11, 7); },
        life: function (c) { c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-52, 6, -42, -38, -18, -36); c.bezierCurveTo(-6, -35, 0, -24, 0, -20); c.bezierCurveTo(0, -24, 6, -35, 18, -36); c.bezierCurveTo(42, -38, 52, 6, 0, 40); c.closePath(); c.fillStyle = grad(c, 0, 0, 48, ['#ffc9d2', '#ff6d85', '#dd3558']); c.fill(); c.lineWidth = 6; c.strokeStyle = '#8f1d3d'; c.stroke(); shine(c, -19, -20, 9, 6); },
    };
    function draw(c, id, len, mood) { c.save(); c.scale(len / 100, len / 100); (GERM[id] || GUARD[id] || ORGAN[id])(c, mood); c.restore(); }
    function icon(canvas, id, o) {
        o = o || {}; var c = canvas.getContext('2d'), w = canvas.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); c.save(); c.translate(w / 2, w / 2);
        if (id === 'tank') { c.translate(0, w * 0.06); tank(c, w * 0.34, { dir: o.dir || 'up', skin: o.skin }); } else if (id === 'captain') captain(c, w * 0.42, {}); else draw(c, id, w * 0.86, o.mood || (GERM[id] ? 'sly' : 'happy'));
        c.restore(); if (o.ghost) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(70,56,120,.25)'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over'; }
    }
    /** Pictures kept once painted: dozens are on the screen, sixty times a second. */
    var kept = {}, names = [];
    function sprite(id, px, mood) { px = Math.max(8, Math.ceil(px / 4) * 4); var key = id + px + (mood || ''); if (kept[key]) return kept[key]; if (names.length > 90) delete kept[names.shift()]; var k = document.createElement('canvas'); k.width = k.height = Math.ceil(px * 1.36); var c = k.getContext('2d'); c.translate(k.width / 2, k.height / 2); draw(c, id, px, mood); names.push(key); return kept[key] = k; }
    function put(c, id, x, y, len, angle, dpr, mood) { var s = sprite(id, len * dpr, mood), w = len * 1.36; c.save(); c.translate(x, y); if (angle) c.rotate(angle); c.drawImage(s, -w / 2, -w / 2, w, w); c.restore(); }
    window.TankArt = { draw: draw, icon: icon, put: put, board: board, tank: tank, driver: driver, shield: shield, crowd: crowd, captain: captain, star: star, face: face, LAND: LAND };
})();
