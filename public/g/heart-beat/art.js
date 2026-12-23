/** Chip Hoà Cùng Nhịp Đập · every character, drawn by code (docs/nghiep-vu/87-heart-beat.md). Friendly shapes, not real organs. Game9K's own drawings. */
(function (root) {
    'use strict';
    var INK = '#5a1f3f', C = {
        lung: ['#ffd0d8', '#f58aa5', '#c74f78'], cell: ['#ff8f7d', '#ee4545', '#b01f39'], poor: ['#b8637f', '#8a2d4f', '#561531'], pump: ['#ff9a94', '#ea4b62', '#a92049'],
        brain: ['#ffe0ec', '#f7a3c6', '#c65b92'], gut: ['#ffe2b8', '#f7ad62', '#c46f2c'], muscle: ['#ffb49c', '#e8654f', '#a8353a'], skin: ['#ffe6cf', '#f3bd93', '#bd7c55'],
        kidney: ['#f0a08c', '#c9574f', '#872f3d'], coronary: ['#ffc0b0', '#f0705f', '#aa3345'], white: ['#ffffff', '#dfe9f5', '#8fa6c6'], platelet: ['#fff2b8', '#f6cf5b', '#c08f1d'], plasma: ['#fff6cf', '#f5dc8a', '#c9a13a'], medulla: ['#e7dcff', '#b59be8', '#7556b5'], off: ['#f4e3e4', '#dfc6cd', '#bfa0ac'],
    };
    function fill(c, k, r, x, y) { var g = c.createRadialGradient((x || 0) - r * 0.35, (y || 0) - r * 0.45, r * 0.08, x || 0, y || 0, r * 1.25); g.addColorStop(0, k[0]); g.addColorStop(0.55, k[1]); g.addColorStop(1, k[2]); return g; }
    function body(c, k, r, x, y) { c.fillStyle = fill(c, k, r, x, y); c.fill(); c.lineWidth = r * 0.075; c.lineJoin = 'round'; c.strokeStyle = k[2]; c.stroke(); }
    function shine(c, x, y, a, b, turn) { c.save(); c.translate(x, y); c.rotate(turn || -0.6); c.beginPath(); c.ellipse(0, 0, a, b, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.62)'; c.fill(); c.restore(); }
    function blob(c, pts) { // smooth closed line through points
        var n = pts.length; c.beginPath();
        for (var i = 0; i < n; i++) { var p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { var z = pts[n - 1]; c.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
        c.closePath();
    }
    function curve(c, w, col, f) { c.beginPath(); f(); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); }
    /** mood: 'happy' | 'tired' | 'wow' | 'sleep'. s: half the face's width. */
    function face(c, x, y, s, mood, blink) {
        c.save(); c.translate(x, y); c.lineCap = 'round';
        [-1, 1].forEach(function (d) {
            c.fillStyle = 'rgba(255,110,130,.42)'; c.beginPath(); c.ellipse(d * s * 0.95, s * 0.5, s * 0.27, s * 0.17, 0, 0, 7); c.fill();
            if (blink || mood === 'sleep') { curve(c, s * 0.15, INK, function () { c.arc(d * s * 0.52, -s * 0.02, s * 0.2, 0.2, Math.PI - 0.2); }); return; }
            c.fillStyle = INK; c.beginPath(); c.ellipse(d * s * 0.52, 0, s * 0.2, mood === 'tired' ? s * 0.17 : s * 0.28, 0, 0, 7); c.fill();
            c.fillStyle = '#fff'; c.beginPath(); c.arc(d * s * 0.52 - s * 0.05, -s * 0.1, s * 0.085, 0, 7); c.fill();
            if (mood === 'tired') curve(c, s * 0.1, INK, function () { c.moveTo(d * s * 0.3, -s * 0.3); c.lineTo(d * s * 0.76, -s * 0.2); });
        });
        if (mood === 'wow') { c.fillStyle = INK; c.beginPath(); c.ellipse(0, s * 0.5, s * 0.15, s * 0.2, 0, 0, 7); c.fill(); }
        else if (mood === 'tired') curve(c, s * 0.12, INK, function () { c.arc(0, s * 0.72, s * 0.2, Math.PI + 0.5, -0.5); });
        else { c.fillStyle = INK; c.beginPath(); c.arc(0, s * 0.34, s * 0.27, 0.05, Math.PI - 0.05); c.closePath(); c.fill(); c.fillStyle = '#ff8b9a'; c.beginPath(); c.ellipse(0, s * 0.54, s * 0.13, s * 0.07, 0, 0, 7); c.fill(); }
        c.restore();
    }
    var draw = {
        cell: function (c, o) {
            var k = o.poor ? C.poor : C.cell; c.beginPath(); c.ellipse(0, 0, 46, 41, 0, 0, 7); body(c, k, 46);
            var g = c.createRadialGradient(0, 4, 4, 0, 4, 30); g.addColorStop(0, k[2]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha *= 0.33; c.fillStyle = g; c.beginPath(); c.ellipse(0, 4, 30, 25, 0, 0, 7); c.fill(); c.globalAlpha /= 0.33;
            shine(c, -22, -23, 12, 5);
            if (o.old) { [-1, 1].forEach(function (d) { curve(c, 7, '#fff', function () { c.moveTo(0, 15); c.quadraticCurveTo(d * 12, 7, d * 22, 17); }); curve(c, 5, '#fff', function () { c.moveTo(d * 9, -20); c.lineTo(d * 23, -17); }); }); face(c, 0, -3, 21, 'sleep'); }
            else face(c, 0, -2, 21, o.mood || 'happy', o.blink);
            if (!o.poor && !o.old) [[-30, 26], [28, 29], [37, -19]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 9, 0, 7); c.fillStyle = '#d6f7ff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#3fb4d4'; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0] - 3, p[1] - 3, 2.6, 0, 7); c.fill(); });
        },
        pump: function (c, o) {
            curve(c, 15, '#e2506a', function () { c.moveTo(12, -26); c.bezierCurveTo(10, -56, 36, -54, 34, -34); }); curve(c, 13, '#8a4a9c', function () { c.moveTo(-20, -24); c.lineTo(-21, -46); });
            c.beginPath(); c.moveTo(0, 46); c.bezierCurveTo(-40, 24, -52, -4, -40, -24); c.bezierCurveTo(-28, -42, -6, -36, 0, -20); c.bezierCurveTo(6, -36, 28, -42, 40, -24); c.bezierCurveTo(52, -4, 40, 24, 0, 46); c.closePath(); body(c, C.pump, 48);
            c.save(); c.clip(); c.fillStyle = 'rgba(118,62,150,.34)'; c.fillRect(-60, -60, 60, 120); c.restore();
            shine(c, 24, -20, 10, 5, 0.6); shine(c, -28, -20, 10, 5); face(c, 0, 2, 19, o.mood, o.blink);
        },
        lung: function (c, o) {
            curve(c, 13, C.lung[2], function () { c.moveTo(0, -50); c.lineTo(0, -18); c.moveTo(0, -20); c.quadraticCurveTo(-3, -8, -16, -4); c.moveTo(0, -20); c.quadraticCurveTo(3, -8, 16, -4); });
            curve(c, 8, '#ffe9ee', function () { c.moveTo(0, -50); c.lineTo(0, -18); c.moveTo(0, -20); c.quadraticCurveTo(-3, -8, -16, -4); c.moveTo(0, -20); c.quadraticCurveTo(3, -8, 16, -4); });
            [-1, 1].forEach(function (d) {
                blob(c, [[d * 13, -26], [d * 26, -48], [d * 46, -26], [d * 56, 12], [d * 50, 42], [d * 26, 36], [d * 8, 34], [d * 12, 0]]); body(c, C.lung, 48, d * 32, 0);
                c.globalAlpha *= 0.55; c.fillStyle = '#ffe3e9'; [[22, -24, 5], [34, -30, 4], [44, -10, 5], [20, 26, 4], [46, 26, 5], [32, 30, 4]].forEach(function (p) { c.beginPath(); c.arc(d * p[0], p[1], p[2], 0, 7); c.fill(); }); c.globalAlpha /= 0.55;
                face(c, d * 33, 1, 11, o.mood, o.blink);
            });
        },
        brain: function (c, o) {
            blob(c, [[-46, 4], [-46, -22], [-26, -40], [0, -42], [26, -40], [46, -22], [48, 6], [38, 30], [12, 34], [-14, 36], [-38, 28]]); body(c, C.brain, 46);
            curve(c, 5, 'rgba(198,91,146,.6)', function () { c.moveTo(0, -34); c.quadraticCurveTo(-5, -24, 0, -16); c.moveTo(-34, -20); c.quadraticCurveTo(-24, -30, -15, -19); c.moveTo(34, -20); c.quadraticCurveTo(24, -30, 15, -19); c.moveTo(-40, 8); c.quadraticCurveTo(-32, 0, -28, 9); c.moveTo(40, 8); c.quadraticCurveTo(32, 0, 28, 9); });
            shine(c, -26, -29, 9, 4); face(c, 0, 5, 20, o.mood, o.blink);
        },
        gut: function (c, o) {
            var way = function () { c.moveTo(-30, -26); c.lineTo(24, -26); c.arc(24, -8.5, 17.5, -Math.PI / 2, Math.PI / 2); c.lineTo(-24, 9); c.arc(-24, 24, 15, -Math.PI / 2, Math.PI / 2, true); c.lineTo(30, 39); };
            curve(c, 25, C.gut[2], way); curve(c, 19, C.gut[1], way); curve(c, 9, C.gut[0], way);
            c.beginPath(); c.ellipse(0, 2, 32, 26, 0, 0, 7); body(c, C.gut, 32); shine(c, -15, -12, 7, 3.4); face(c, 0, 2, 17, o.mood, o.blink);
        },
        muscle: function (c, o) {
            [-1, 1].forEach(function (d) { blob(c, [[d * 28, -10], [d * 56, -17], [d * 60, 0], [d * 56, 17], [d * 28, 10]]); body(c, ['#fffaf0', '#f2e3cf', '#bfa488'], 24, d * 45, 0); });
            blob(c, [[-46, 0], [-30, -25], [0, -38], [30, -25], [46, 0], [30, 25], [0, 38], [-30, 25]]); body(c, C.muscle, 44);
            curve(c, 4, 'rgba(168,53,58,.45)', function () { c.moveTo(-28, -14); c.quadraticCurveTo(0, -34, 28, -14); c.moveTo(-28, 17); c.quadraticCurveTo(0, 35, 28, 17); });
            shine(c, -16, -21, 9, 4, -0.35); face(c, 0, 0, 18, o.mood, o.blink);
        },
        skin: function (c, o) {
            curve(c, 5, '#8a5a3c', function () { c.moveTo(-22, -28); c.quadraticCurveTo(-24, -42, -14, -48); c.moveTo(18, -28); c.quadraticCurveTo(18, -42, 28, -46); });
            c.beginPath(); c.roundRect(-44, -31, 88, 72, 20); body(c, C.skin, 48);
            c.save(); c.beginPath(); c.roundRect(-41, -28, 82, 66, 17); c.clip(); c.fillStyle = '#f7a08e'; c.fillRect(-50, 19, 100, 11); c.fillStyle = '#ffe39c'; c.fillRect(-50, 29, 100, 20); c.restore();
            shine(c, -28, -18, 9, 4); face(c, 0, -6, 19, o.mood, o.blink);
        },
        kidney: function (c, o) {
            curve(c, 9, '#8a4a9c', function () { c.moveTo(34, 8); c.quadraticCurveTo(46, 14, 46, 44); });
            blob(c, [[-40, -8], [-30, -40], [6, -46], [36, -34], [38, -14], [22, 0], [38, 16], [34, 36], [4, 46], [-30, 38], [-42, 14]]); body(c, C.kidney, 46); shine(c, -20, -28, 9, 4); face(c, -6, 0, 18, o.mood, o.blink);
        },
        coronary: function (c, o) {
            c.beginPath(); c.moveTo(0, 42); c.bezierCurveTo(-36, 22, -48, -4, -36, -23); c.bezierCurveTo(-24, -39, -5, -32, 0, -18); c.bezierCurveTo(5, -32, 24, -39, 36, -23); c.bezierCurveTo(48, -4, 36, 22, 0, 42); c.closePath(); body(c, C.coronary, 44);
            curve(c, 5, '#fff0d8', function () { c.moveTo(-33, -20); c.quadraticCurveTo(-14, -6, 0, -17); c.quadraticCurveTo(14, -6, 33, -20); c.moveTo(-26, -13); c.quadraticCurveTo(-36, 2, -28, 14); c.moveTo(26, -13); c.quadraticCurveTo(36, 2, 28, 14); });
            face(c, 0, 5, 17, o.mood, o.blink);
        },
        white: function (c, o) { var p = []; for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2, r = i % 2 ? 36 : 48; p.push([Math.cos(a) * r, Math.sin(a) * r]); } blob(c, p); body(c, C.white, 44); shine(c, -18, -22, 9, 4); face(c, 0, 0, 20, o.mood, o.blink); },
        platelet: function (c, o) { blob(c, [[-34, -8], [-14, -30], [16, -26], [38, -10], [28, 16], [6, 30], [-26, 24]]); body(c, C.platelet, 36); shine(c, -12, -14, 7, 3); face(c, 0, 1, 15, o.mood, o.blink); },
        plasma: function (c, o) { c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(18, -18, 38, -2, 34, 16); c.bezierCurveTo(30, 48, -30, 48, -34, 16); c.bezierCurveTo(-38, -2, -18, -18, 0, -46); c.closePath(); body(c, C.plasma, 42); shine(c, -14, -4, 8, 4, -1); face(c, 0, 14, 17, o.mood, o.blink); },
        medulla: function (c, o) { blob(c, [[-34, -34], [0, -44], [34, -34], [34, -8], [20, 14], [17, 44], [-17, 44], [-20, 14], [-34, -8]]); body(c, C.medulla, 42); shine(c, -18, -28, 9, 4, -0.2); face(c, 0, -12, 18, o.mood, o.blink); },
    };
    /** A character about `size` px high, centred at 0,0. */
    function put(c, id, size, o) {
        o = o || {}; c.save(); var k = size / 100; c.scale(k, k);
        if (o.off) { c.globalAlpha *= 0.42; c.filter = 'none'; var keep = C[id]; C[id] = C.off; draw[id](c, { mood: 'sleep' }); C[id] = keep; } else draw[id](c, o);
        c.restore();
    }
    var api = { draw: put, face: face, C: C, INK: INK };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BeatArt = api;
})(this);
