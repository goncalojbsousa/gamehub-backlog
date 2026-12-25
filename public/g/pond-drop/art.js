/**
 * Giọt Nước Ao · pictures of the ten living things, drawn by code (docs/nghiep-vu/74-pond-drop.md).
 * Game9K's own drawings. Real parts (flagella, cilia, nucleus, eyespot, corona...) in a soft, cute
 * style; the little faces are a decoration and the notebook says so. The phage has no face: it is
 * not a cell.
 *
 * Every body is 100 units long, centred on 0,0, facing +x. The still part of a body is painted once
 * per colour into a small canvas; only flagella, cilia and soft bodies are drawn every frame.
 */
(function (root) {
    'use strict';
    var TAU = Math.PI * 2;
    // Colour of each kind: hue, saturation, lightness. size: body length in pixels on a phone.
    var LOOK = {
        bacteria: { h: 22, s: 92, l: 66, size: 27 },
        algae: { h: 96, s: 58, l: 54, size: 34 },
        paramecium: { h: 188, s: 62, l: 68, size: 72 },
        cyano: { h: 160, s: 58, l: 46, size: 92 },
        phage: { h: 262, s: 62, l: 66, size: 27 },
        euglena: { h: 74, s: 66, l: 54, size: 74 },
        amoeba: { h: 338, s: 74, l: 76, size: 82 },
        rotifer: { h: 42, s: 92, l: 66, size: 88 },
        didinium: { h: 8, s: 82, l: 66, size: 56 },
        tardigrade: { h: 222, s: 56, l: 74, size: 100 },
    };
    // Where the face sits (x, y, eye distance, scale); none for the phage.
    var FACE = { // x, y, distance of the eyes, scale
        bacteria: [14, 1, 15, 1.7], algae: [12, 3, 15, 1.7], paramecium: [27, 0, 9, 0.95], euglena: [22, 1, 8.5, 0.9], cyano: [46, 0, 5.6, 0.62],
        amoeba: [14, 0, 13, 1.35], didinium: [17, 0, 13, 1.35], rotifer: [9, 0, 10, 1.1], tardigrade: [36, -4, 9.5, 1.02],
    };

    function hsl(h, s, l, a) { return 'hsla(' + h + ',' + s + '%,' + l + '%,' + (a === undefined ? 1 : a) + ')'; }
    function tones(id, v) {
        var k = LOOK[id], turn = [0, 16, -14, 28, -26, 40][(v || 0) % 6];
        var h = k.h + turn;
        return {
            base: hsl(h, k.s, k.l), light: hsl(h, k.s, Math.min(94, k.l + 20)), dark: hsl(h, k.s - 6, k.l - 17),
            line: hsl(h, k.s - 14, Math.max(22, k.l - 32)), soft: hsl(h, k.s, k.l + 8, 0.55), h: h, s: k.s, l: k.l,
        };
    }
    function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }
    function fillBody(c, t, r) {
        var g = c.createRadialGradient(8, -r * 0.55, 2, 0, 0, r * 1.7);
        g.addColorStop(0, t.light); g.addColorStop(0.55, t.base); g.addColorStop(1, t.dark);
        c.fillStyle = g; c.fill();
        c.lineWidth = 3.2; c.strokeStyle = t.line; c.stroke();
    }
    function shine(c, x, y, rx, ry, rot) { ell(c, x, y, rx, ry, rot); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); }
    /** The face stays upright whatever way the body points: a is the heading, f 1 or -1 (flipped). */
    function face(c, id, a, f, mood) {
        var p = FACE[id];
        if (!p) return;
        c.save(); c.translate(p[0], p[1]); c.scale(1, f); c.rotate(-a); faceAt(c, p[2], p[3], mood); c.restore();
    }
    function faceAt(c, d, k, mood) {
        [-1, 1].forEach(function (s) {
            ell(c, s * d * 0.6, -2 * k, 4.3 * k, 5.2 * k); c.fillStyle = '#26323a'; c.fill();
            ell(c, s * d * 0.6 + 1.4 * k, -3.8 * k, 1.6 * k, 1.6 * k); c.fillStyle = '#fff'; c.fill();
            ell(c, s * d * 1.15, 4.6 * k, 3 * k, 1.9 * k); c.fillStyle = 'rgba(240,80,80,.32)'; c.fill();
        });
        c.strokeStyle = '#26323a'; c.lineWidth = 2 * k; c.lineCap = 'round'; c.beginPath();
        if (mood === 'o') { c.ellipse(0, 6 * k, 3.4 * k, 4 * k, 0, 0, TAU); c.fillStyle = '#7c2f3a'; c.fill(); }
        else { c.arc(0, 2.4 * k, 4 * k, Math.PI * 0.16, Math.PI * 0.84); c.stroke(); }
    }

    // ─── Still parts ─────────────────────────────────────────────────────────
    var BODY = {
        bacteria: function (c, t) {
            c.beginPath(); c.roundRect(-46, -25, 92, 50, 25); fillBody(c, t, 34);
            c.strokeStyle = hsl(t.h, t.s, t.l - 22, 0.55); c.lineWidth = 3; c.lineCap = 'round'; // loose DNA, no nucleus
            c.beginPath(); c.moveTo(-32, 3); c.bezierCurveTo(-24, -14, -18, 14, -10, -2); c.bezierCurveTo(-6, -10, -2, 8, 2, 2); c.stroke();
            shine(c, 2, -15, 24, 4);
        },
        algae: function (c, t) {
            ell(c, 0, 0, 42, 38); fillBody(c, t, 44);
            c.beginPath(); c.arc(-4, 0, 33, Math.PI * 0.42, Math.PI * 1.58); c.bezierCurveTo(-18, -20, -18, 20, -4 + 33 * Math.cos(Math.PI * 0.42), 33 * Math.sin(Math.PI * 0.42)); // cup-shaped chloroplast
            c.fillStyle = hsl(t.h + 12, 62, 38, 0.6); c.fill();
            ell(c, -25, 0, 7, 7); c.fillStyle = hsl(t.h, 60, 76, 0.85); c.fill(); // pyrenoid
            ell(c, 2, -28, 5, 3.6, 0.2); c.fillStyle = '#e8553f'; c.fill(); // eyespot
            shine(c, 16, -24, 10, 4, 0.5);
        },
        paramecium: function (c, t) {
            c.beginPath(); c.moveTo(-50, 2); c.bezierCurveTo(-46, -25, -6, -26, 22, -20); c.bezierCurveTo(44, -16, 52, -4, 49, 5);
            c.bezierCurveTo(44, 17, 16, 17, -4, 21); c.bezierCurveTo(-28, 25, -46, 18, -50, 2); c.closePath(); fillBody(c, t, 42);
            c.beginPath(); c.moveTo(34, 12); c.quadraticCurveTo(14, 4, -4, 12); c.quadraticCurveTo(12, 14, 34, 12); c.fillStyle = hsl(t.h, 46, 42, 0.45); c.fill(); // oral groove
            ell(c, -12, -4, 13, 8.5, -0.2); c.fillStyle = hsl(t.h + 14, 50, 46, 0.6); c.fill(); // big nucleus
            ell(c, 1, 0, 3.4, 3.4); c.fillStyle = hsl(t.h + 14, 50, 36, 0.7); c.fill(); // small nucleus
            [[-34, -1], [12, -11]].forEach(function (p) { // contractile vacuoles
                c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath();
                for (var i = 0; i < 6; i++) { c.moveTo(p[0] + Math.cos(i * TAU / 6) * 3, p[1] + Math.sin(i * TAU / 6) * 3); c.lineTo(p[0] + Math.cos(i * TAU / 6) * 7, p[1] + Math.sin(i * TAU / 6) * 7); }
                c.stroke(); ell(c, p[0], p[1], 3, 3); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
            });
            [[-24, 12, 24], [-4, 13, 96], [-28, -13, 24]].forEach(function (p) { ell(c, p[0], p[1], 4, 4); c.fillStyle = hsl(p[2], 70, 58, 0.8); c.fill(); }); // food
            shine(c, -10, -16, 20, 2.4, 0.02);
        },
        euglena: function (c, t) {
            c.beginPath(); c.moveTo(-50, 0); c.bezierCurveTo(-34, -5, -24, -19, 6, -19); c.bezierCurveTo(32, -19, 46, -11, 47, -2);
            c.bezierCurveTo(47, 10, 30, 18, 6, 18); c.bezierCurveTo(-24, 18, -34, 5, -50, 0); c.closePath(); fillBody(c, t, 36);
            [[-22, -5], [-17, 7], [-7, -10], [-6, 11], [4, -1], [8, -12], [9, 12], [-12, 0], [-30, 1]].forEach(function (p, i) { ell(c, p[0], p[1], 5, 3.1, i * 0.9); c.fillStyle = hsl(t.h + 28, 58, 38, 0.75); c.fill(); }); // chloroplasts
            ell(c, 38, -9, 4.4, 3.6); c.fillStyle = '#e8553f'; c.fill();
            shine(c, 14, -15, 16, 2.2);
        },
        phage: function (c, t) {
            c.lineJoin = 'round';
            c.strokeStyle = t.line; c.lineWidth = 9; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(28, 0); c.stroke();
            c.strokeStyle = t.light; c.lineWidth = 5; c.setLineDash([3.6, 2.2]); c.beginPath(); c.moveTo(-8, 0); c.lineTo(28, 0); c.stroke(); c.setLineDash([]);
            c.fillStyle = t.dark; c.strokeStyle = t.line; c.lineWidth = 2; c.beginPath(); c.roundRect(27, -9, 6, 18, 2); c.fill(); c.stroke();
            c.beginPath(); [[-50, 0], [-40, -21], [-18, -21], [-7, 0], [-18, 21], [-40, 21]].forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath();
            var g = c.createLinearGradient(-40, -20, -14, 20); g.addColorStop(0, t.light); g.addColorStop(1, t.base); c.fillStyle = g; c.fill(); c.lineWidth = 3.4; c.stroke();
            c.lineWidth = 1.5; c.strokeStyle = hsl(t.h, t.s, t.l - 18, 0.7); c.beginPath(); c.moveTo(-40, -21); c.lineTo(-29, 0); c.lineTo(-40, 21); c.moveTo(-18, -21); c.lineTo(-29, 0); c.lineTo(-18, 21); c.moveTo(-50, 0); c.lineTo(-7, 0); c.stroke();
        },
        didinium: function (c, t) {
            c.beginPath(); c.moveTo(24, -26); c.quadraticCurveTo(34, -10, 48, -4); c.quadraticCurveTo(52, 0, 48, 4); c.quadraticCurveTo(34, 10, 24, 26);
            c.bezierCurveTo(4, 36, -34, 36, -42, 14); c.quadraticCurveTo(-46, 0, -42, -14); c.bezierCurveTo(-34, -36, 4, -36, 24, -26); c.closePath(); fillBody(c, t, 46);
            c.beginPath(); c.arc(-14, 0, 13, Math.PI * 0.3, Math.PI * 1.7); c.strokeStyle = hsl(t.h, 54, 42, 0.55); c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); // horseshoe nucleus
            c.strokeStyle = hsl(t.h, 60, 92, 0.8); c.lineWidth = 1.4; c.beginPath(); [-3, 0, 3].forEach(function (y) { c.moveTo(46, y * 0.7); c.lineTo(34, y * 1.8); }); c.stroke();
            shine(c, -8, -27, 18, 3.4);
        },
        rotifer: function (c, t) {
            c.fillStyle = t.base; c.strokeStyle = t.line; c.lineWidth = 3; c.lineJoin = 'round';
            c.beginPath(); c.moveTo(-30, -5); c.lineTo(-44, -9); c.lineTo(-50, -7); c.lineTo(-42, -2); c.lineTo(-42, 2); c.lineTo(-50, 7); c.lineTo(-44, 9); c.lineTo(-30, 5); c.closePath(); c.fill(); c.stroke(); // foot with two toes
            c.beginPath(); c.moveTo(-34, 0); c.bezierCurveTo(-30, -14, -14, -22, 6, -20); c.bezierCurveTo(16, -19, 22, -14, 28, -17); c.quadraticCurveTo(32, 0, 28, 17);
            c.bezierCurveTo(22, 14, 16, 19, 6, 20); c.bezierCurveTo(-14, 22, -30, 14, -34, 0); c.closePath(); fillBody(c, t, 38);
            ell(c, -9, 0, 8, 7); c.fillStyle = hsl(t.h - 16, 72, 46, 0.6); c.fill(); // mastax: the jaws inside
            c.strokeStyle = hsl(t.h, 40, 94, 0.95); c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -5); c.lineTo(-6, 0); c.lineTo(-9, 5); c.stroke();
            c.strokeStyle = hsl(t.h, 60, 44, 0.4); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-24, -12); c.quadraticCurveTo(-20, 0, -24, 12); c.stroke();
            shine(c, -4, -15, 15, 2.6, -0.05);
        },
        tardigrade: function (c, t) {
            c.beginPath(); c.moveTo(-46, 2); c.bezierCurveTo(-48, -20, -30, -27, -12, -26); c.bezierCurveTo(6, -29, 22, -26, 30, -19); c.bezierCurveTo(44, -18, 52, -8, 49, 2);
            c.bezierCurveTo(46, 13, 32, 15, 24, 14); c.bezierCurveTo(8, 21, -20, 21, -32, 17); c.bezierCurveTo(-42, 15, -46, 10, -46, 2); c.closePath(); fillBody(c, t, 42);
            c.strokeStyle = hsl(t.h, 40, 48, 0.45); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
            [[-26, -24, 15], [-8, -25, 18], [10, -25, 17], [26, -20, 13]].forEach(function (p) { c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] - 6, 0, p[0], p[2]); }); c.stroke(); // folds
            ell(c, 50, 1, 4.6, 5.6); c.fillStyle = t.light; c.fill(); c.lineWidth = 2; c.strokeStyle = t.line; c.stroke(); // round mouth
            ell(c, 33, 6, 5, 3); c.fillStyle = 'rgba(255,140,140,.45)'; c.fill();
            shine(c, -14, -21, 20, 3, 0);
        },
    };

    // ─── Moving parts. p: this one's own phase, so that no two beat together ───
    function wave(c, x, y, len, amp, t, dir) {
        c.beginPath(); c.moveTo(x, y);
        for (var i = 1; i <= 14; i++) { var k = i / 14; c.lineTo(x + dir * len * k, y + Math.sin(k * 8 - t * 9) * amp * Math.min(1, k * 1.4)); }
        c.stroke();
    }
    function ciliaRing(c, rx, ry, count, len, t) {
        c.beginPath();
        for (var i = 0; i < count; i++) {
            var a = i / count * TAU, b = Math.sin(t * 11 + i * 0.9) * 0.45, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
            c.moveTo(x, y); c.lineTo(x + Math.cos(a + b) * len, y + Math.sin(a + b) * len);
        }
        c.stroke();
    }
    var BEHIND = {
        bacteria: function (c, t, tn) { c.strokeStyle = tn.line; c.lineWidth = 3; c.lineCap = 'round'; wave(c, -44, -8, 44, 11, t, -1); wave(c, -45, 7, 50, 11, t + 0.4, -1); },
        algae: function (c, t, tn) {
            c.strokeStyle = tn.line; c.lineWidth = 3; c.lineCap = 'round';
            var b = Math.sin(t * 7) * 0.5 + 0.5; // breaststroke
            [-1, 1].forEach(function (k) { c.beginPath(); c.moveTo(38, k * 6); c.quadraticCurveTo(64, k * (10 + 8 * b), 70 - 44 * b, k * (26 + 30 * b)); c.stroke(); });
        },
        paramecium: function (c, t, tn) { c.strokeStyle = hsl(tn.h, 50, 46, 0.75); c.lineWidth = 1.7; ciliaRing(c, 47, 20, 44, 9, t); },
        euglena: function (c, t, tn) { c.strokeStyle = tn.line; c.lineWidth = 2.6; c.lineCap = 'round'; wave(c, 44, 0, 42, 10, t * 1.3, 1); },
        didinium: function (c, t, tn) {
            c.strokeStyle = hsl(tn.h, 60, 44, 0.85); c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath();
            [[22, 27], [-18, 33]].forEach(function (g) {
                for (var i = -3; i <= 3; i++) [-1, 1].forEach(function (k) { var sw = Math.sin(t * 12 + i) * 4; c.moveTo(g[0] + i * 2.6, k * (g[1] - 3)); c.lineTo(g[0] + i * 3.4 - 5 + sw, k * (g[1] + 10)); });
            }); c.stroke();
        },
        rotifer: function (c, t, tn) {
            [-1, 1].forEach(function (k) { // the corona: two rings that look like turning wheels
                c.save(); c.translate(31, k * 13); c.scale(0.62, 1);
                c.strokeStyle = tn.line; c.lineWidth = 2; c.beginPath();
                for (var i = 0; i < 14; i++) { var a = i / 14 * TAU + t * 3.4 * k; c.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); c.lineTo(Math.cos(a + 0.35) * 19, Math.sin(a + 0.35) * 19); }
                c.stroke(); ell(c, 0, 0, 12.5, 12.5); c.fillStyle = tn.light; c.fill(); c.lineWidth = 2.6; c.stroke(); c.restore();
            });
        },
        phage: function (c, t, tn) {
            c.strokeStyle = tn.line; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round'; var s = Math.sin(t * 2.4) * 2.4;
            c.beginPath(); [-1, 1].forEach(function (k) { [[9, 21, 48], [15, 31, 40], [20, 26, 26]].forEach(function (p) { c.moveTo(29, k * 5); c.lineTo(p[0] + 4, k * (p[1] + s)); c.lineTo(p[2], k * (p[1] + 5 + s)); }); }); c.stroke();
        },
        tardigrade: function (c, t, tn) {
            c.lineCap = 'round';
            [-34, -14, 7, 25].forEach(function (x, i) {
                var sw = Math.sin(t * 4 + i * 1.7) * 6;
                c.strokeStyle = tn.line; c.lineWidth = 17; c.beginPath(); c.moveTo(x, 11); c.lineTo(x + sw, 27); c.stroke();
                c.strokeStyle = tn.base; c.lineWidth = 11.5; c.beginPath(); c.moveTo(x, 9); c.lineTo(x + sw, 27); c.stroke();
                c.strokeStyle = tn.line; c.lineWidth = 1.8; c.beginPath(); [-4, 0, 4].forEach(function (d) { c.moveTo(x + sw + d, 32); c.lineTo(x + sw + d + 2, 38); }); c.stroke(); // claws
            });
        },
    };

    // ─── Soft bodies: drawn whole every frame ────────────────────────────────
    var LIVE = {
        cyano: function (c, t, tn, o) {
            var pts = [], i;
            for (i = 0; i < 9; i++) { var x = 45 - i * 11.2; pts.push([x, Math.sin(i * 0.62 + t * 1.1) * 9]); }
            c.lineWidth = 2.6; c.strokeStyle = tn.line;
            for (i = 8; i >= 0; i--) {
                var special = i === 5; // the heterocyst: thicker, paler, fixes nitrogen
                ell(c, pts[i][0], pts[i][1], special ? 8.6 : 7.2, special ? 9.2 : 8); c.fillStyle = special ? hsl(56, 76, 72) : i % 2 ? tn.base : tn.soft.replace('0.55', '1'); c.fill(); c.stroke();
                ell(c, pts[i][0] + 1.5, pts[i][1] - 3.4, 2.6, 1.6); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
            }
            o.fy = pts[0][1];
        },
        amoeba: function (c, t, tn, o) {
            var n = 28, i, p = [];
            for (i = 0; i < n; i++) {
                var a = i / n * TAU, r = 34 + 7 * Math.sin(a * 3 + t * 0.9) + 5 * Math.sin(a * 5 - t * 1.3) + 9 * Math.max(0, Math.cos(a)) * (0.6 + 0.4 * Math.sin(t));
                p.push([Math.cos(a) * r, Math.sin(a) * r * 0.86]);
            }
            c.beginPath();
            for (i = 0; i <= n; i++) { var q = p[i % n], z = p[(i + 1) % n], mx = (q[0] + z[0]) / 2, my = (q[1] + z[1]) / 2; if (i) c.quadraticCurveTo(q[0], q[1], mx, my); else c.moveTo(mx, my); }
            c.closePath(); c.fillStyle = hsl(tn.h, tn.s, tn.l + 2, 0.94); c.fill(); c.lineWidth = 3; c.strokeStyle = tn.line; c.stroke();
            c.save(); c.scale(0.8, 0.8); c.fill(); c.fillStyle = hsl(tn.h, tn.s, tn.l + 10, 0.8); c.beginPath(); c.ellipse(2, -2, 32, 26, 0, 0, TAU); c.fill(); c.restore();
            ell(c, -15, 5, 10, 8.5); c.fillStyle = hsl(tn.h - 14, 56, 56, 0.75); c.fill();
            [[-6, -17, 96], [-20, -10, 24], [2, 19, 188], [-6, 18, 24]].forEach(function (g, k) { ell(c, g[0] + Math.sin(t * 0.8 + k) * 3, g[1], 3.6, 3.6); c.fillStyle = hsl(g[2], 64, 60, 0.75); c.fill(); });
            shine(c, -4, -18, 11, 3, -0.1);
        },
    };

    // ─── Cache and the one function the game calls ───────────────────────────
    var cache = {}, SPRITE = 132;
    function sprite(id, v, px) {
        var step = px <= 48 ? 48 : px <= 96 ? 96 : px <= 180 ? 180 : 320, key = id + v + '/' + step;
        if (cache[key]) return cache[key];
        var k = document.createElement('canvas'); k.width = k.height = Math.ceil(SPRITE / 100 * step);
        var c = k.getContext('2d'); c.scale(step / 100, step / 100); c.translate(SPRITE / 2, SPRITE / 2);
        BODY[id](c, tones(id, v));
        return (cache[key] = k);
    }
    /**
     * Draws one living thing at 0,0 facing +x. o: { v: colour variant, t: seconds, px: length on screen
     * in real pixels, a: heading, flip: mirrored so that legs stay below when it goes left, mood: 'o' to eat }
     */
    function draw(c, id, length, o) {
        var t = o.t || 0, tn = tones(id, o.v || 0), k = length / 100;
        c.save(); c.scale(k, o.flip ? -k : k);
        if (LIVE[id]) LIVE[id](c, t, tn, o);
        else {
            if (BEHIND[id]) BEHIND[id](c, t, tn);
            if (id === 'euglena') c.scale(1 + 0.03 * Math.sin(t * 3), 1 - 0.07 * Math.sin(t * 3));
            c.drawImage(sprite(id, o.v || 0, o.px || length * 2), -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
        }
        if (o.fy) c.translate(0, o.fy);
        face(c, id, o.a || 0, o.flip ? -1 : 1, o.mood);
        o.fy = 0;
        c.restore();
    }
    /** A still picture in a square canvas, for lists. ghost: only its shadow, not met yet. */
    function icon(canvas, id, v, ghost) {
        var s = canvas.width, c = canvas.getContext('2d'), len = s * (id === 'algae' || id === 'phage' || id === 'bacteria' ? 0.66 : id === 'didinium' ? 0.8 : 0.84);
        c.clearRect(0, 0, s, s); c.save(); c.translate(s / 2 + (id === 'euglena' ? -s * 0.08 : id === 'bacteria' ? s * 0.08 : id === 'algae' ? -s * 0.05 : 0), s / 2 - (id === 'tardigrade' ? s * 0.06 : 0));
        var a = id === 'tardigrade' ? 0 : id === 'phage' ? Math.PI / 2 : -0.42;
        c.rotate(a); draw(c, id, len, { v: v, t: 1.2, px: len, a: a }); c.restore();
        if (ghost) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(16,70,74,.28)'; c.fillRect(0, 0, s, s); c.globalCompositeOperation = 'source-over'; }
    }
    root.PondArt = { LOOK: LOOK, draw: draw, icon: icon, tones: tones, hsl: hsl };
})(this);
