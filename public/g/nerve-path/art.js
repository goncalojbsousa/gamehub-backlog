/* Every picture of the nerve path game, drawn in code: tokens, the spark, the child and the scenes. Game9K's own work. */
(function () {
    'use strict';
    var C = { ink: '#2d2a5a', sky: '#2f94dd', skyL: '#bfe3fb', coral: '#ef5f4c', coralL: '#ffd3c9', violet: '#7657d6', violetL: '#ddd3fb', spark: '#ffc531', cream: '#fffaf0', skin: '#f9cfa5', skinD: '#eeb283', hair: '#4a3340', shirt: '#19a99a', shirtD: '#12867b', pants: '#4f5bb5' };
    var TONE = { sense: [C.sky, C.skyL], center: [C.violet, C.violetL], act: [C.coral, C.coralL] };
    var P2 = Math.PI * 2;

    function dot(c, x, y, r, f) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, P2); if (f) { c.fillStyle = f; c.fill(); } }
    function oval(c, x, y, a, b, f, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot || 0, 0, P2); if (f) { c.fillStyle = f; c.fill(); } }
    function rr(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } }
    function line(c, pts, w, s) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.lineWidth = w; c.strokeStyle = s; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
    function curve(c, a, q, b, w, s) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(q[0], q[1], b[0], b[1]); c.lineWidth = w; c.strokeStyle = s; c.lineCap = 'round'; c.stroke(); }
    function mix(a, b, k) { return a + (b - a) * k; }
    function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
    /** Two dots and a smile, for things that are characters. */
    function face(c, x, y, s, o) {
        o = o || {}; var blink = o.blink ? .15 : 1;
        [-1, 1].forEach(function (d) { oval(c, x + d * s * .42, y, s * .13, s * .19 * blink, o.ink || C.ink); if (blink === 1) dot(c, x + d * s * .42 + s * .04, y - s * .07, s * .05, '#fff'); oval(c, x + d * s * .72, y + s * .26, s * .15, s * .09, 'rgba(239,95,76,.35)'); });
        c.beginPath(); if (o.wow) { c.ellipse(x, y + s * .36, s * .11, s * .15, 0, 0, P2); c.fillStyle = o.ink || C.ink; c.fill(); }
        else { c.arc(x, y + s * .16, s * .2, .25, Math.PI - .25); c.lineWidth = s * .09; c.lineCap = 'round'; c.strokeStyle = o.ink || C.ink; c.stroke(); }
    }

    // ─── Pictures inside the tokens, in a box of about -1..1 ─────────────────
    var DRAW = {
        eye: function (c, t, o) { eyeball(c, 0, .02, .66, { iris: '#8a5a34', pupil: .3, look: o.look || 0 }); },
        cornea: function (c, t) { eyeball(c, 0, .08, .6, { iris: '#8a5a34', pupil: .26 }); c.beginPath(); c.arc(0, .08, .72, -2.5, -.64); c.lineWidth = .13; c.strokeStyle = '#7fd4ff'; c.lineCap = 'round'; c.stroke(); },
        ear: function (c) { ear(c, 0, 0, .7); },
        balance: function (c) { [[0, -.3, 0], [.28, .1, 1.1], [-.28, .1, -1.1]].forEach(function (r) { c.beginPath(); c.ellipse(r[0], r[1], .36, .24, r[2] + .3, 0, P2); c.lineWidth = .15; c.strokeStyle = C.sky; c.stroke(); }); dot(c, 0, .42, .24, '#8ccbf3'); face(c, 0, .38, .3); },
        hand: function (c) { hand(c, 0, .06, .62, 0); face(c, 0, .22, .4); },
        foot: function (c) { foot(c, 0, 0, .66); face(c, -.02, .12, .38); },
        stretch: function (c, t) { oval(c, 0, 0, .74, .4, '#e98a7b', -.6); c.save(); c.rotate(-.6); c.beginPath(); for (var i = 0; i <= 40; i++) { var x = -.46 + i * .023; c.lineTo(x, Math.sin(i * 1.25) * .2); } c.lineWidth = .1; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); c.restore(); },
        stem: function (c) { rr(c, -.3, -.1, .6, .82, .28, '#b9a5f0'); oval(c, 0, -.2, .56, .42, '#a48ae9'); face(c, 0, -.2, .46); },
        cord: function (c) { [-.52, .56].forEach(function (y) { rr(c, -.36, y - .17, .72, .34, .16, '#c9b8f5'); oval(c, -.42, y, .16, .12, '#b29ceb'); oval(c, .42, y, .16, .12, '#b29ceb'); }); rr(c, -.44, -.32, .88, .66, .26, '#a48ae9'); face(c, 0, -.02, .5); },
        see: function (c) { brain(c, 'see'); }, hear: function (c) { brain(c, 'hear'); }, feel: function (c) { brain(c, 'feel'); }, move: function (c) { brain(c, 'move'); },
        iris: function (c, t, o) { dot(c, 0, 0, .7, '#8a5a34'); for (var i = 0; i < 14; i++) { var a = i / 14 * P2; line(c, [[Math.cos(a) * .4, Math.sin(a) * .4], [Math.cos(a) * .62, Math.sin(a) * .62]], .06, '#b98352'); } dot(c, 0, 0, mix(.44, .2, o.act || 0), '#1e1a35'); dot(c, .14, -.16, .09, '#fff'); },
        lid: function (c, t, o) { var k = o.act || 0; eyeball(c, 0, .05, .6, { iris: '#8a5a34', pupil: .26 }); c.save(); c.beginPath(); c.arc(0, .05, .64, 0, P2); c.clip(); rr(c, -.8, -.75, 1.6, mix(.5, 1.6, k), 0, C.skin); c.restore(); var y = mix(-.2, .3, k); curve(c, [-.6, y], [0, y + .22], [.6, y], .1, C.hair); },
        gazer: function (c, t, o) { [[-.72, -.5], [-.72, .5], [.72, -.5], [.72, .5]].forEach(function (p) { line(c, [[p[0], p[1]], [p[0] * .45, p[1] * .45]], .24, '#e98a7b'); }); eyeball(c, 0, 0, .5, { iris: '#8a5a34', pupil: .24, look: Math.sin(t * 1.6) * .6 }); },
        arm: function (c, t, o) { var k = o.act || 0; line(c, [[-.62, .42], [.08, .42]], .34, C.skin); line(c, [[.08, .42], [mix(.5, .1, k), mix(-.1, -.4, k)]], .3, C.skin); oval(c, -.26, mix(.22, .14, k), .36, mix(.18, .3, k), '#e98a7b'); face(c, -.26, mix(.18, .1, k), .28); dot(c, mix(.54, .1, k), mix(-.22, -.52, k), .22, C.skin); },
        neck: function (c) { rr(c, -.3, -.1, .6, .8, .1, C.skin); [-1, 1].forEach(function (d) { line(c, [[d * .34, -.2], [d * .1, .6]], .2, '#e98a7b'); }); dot(c, 0, -.3, .42, C.skin); face(c, 0, -.3, .36); },
        thigh: function (c, t, o) { bean(c, o.act || 0, -.35); }, leg: function (c, t, o) { leg(c, o.act || 0, 1); }, leg2: function (c, t, o) { leg(c, 0, -1); },
    };
    function bean(c, k, rot) { c.save(); c.rotate(rot); oval(c, 0, 0, mix(.72, .6, k), mix(.36, .48, k), '#e98a7b'); [-.16, .16].forEach(function (y) { curve(c, [-.5, y * .5], [0, y * 2], [.5, y * .5], .05, '#d06f60'); }); c.restore(); face(c, 0, -.04, .46); }
    function leg(c, k, d) { c.save(); c.scale(d, 1); line(c, [[-.28, -.62], [mix(-.1, .16, k), .02]], .4, C.pants); line(c, [[mix(-.1, .16, k), .02], [-.2, .5]], .28, C.skin); oval(c, -.02, .58, .34, .16, C.skin); oval(c, -.36, .24, .16, .28, '#e98a7b', .1); c.restore(); }
    function eyeball(c, x, y, r, o) {
        dot(c, x, y, r * 1.03, '#d9cdea'); dot(c, x, y, r, '#fff'); var lx = x + (o.look || 0) * r * .45, ly = y + (o.up || 0) * r * .3;
        c.save(); c.beginPath(); c.arc(x, y, r, 0, P2); c.clip(); dot(c, lx, ly, r * .62, o.iris); dot(c, lx, ly, r * .52, '#a6703f'); dot(c, lx, ly, r * o.pupil * 1.6, '#1e1a35'); dot(c, lx + r * .2, ly - r * .24, r * .14, '#fff'); c.restore();
    }
    function ear(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-.5, .1); c.bezierCurveTo(-.7, -1.2, .8, -1.2, .7, -.2); c.bezierCurveTo(.66, .3, .2, .4, .2, .8); c.bezierCurveTo(.16, 1.15, -.4, 1.1, -.4, .7); c.closePath(); c.fillStyle = C.skin; c.fill(); c.beginPath(); c.moveTo(-.2, -.05); c.bezierCurveTo(-.3, -.8, .5, -.8, .42, -.2); c.bezierCurveTo(.38, .15, .02, .1, .02, .45); c.lineWidth = .16; c.lineCap = 'round'; c.strokeStyle = C.skinD; c.stroke(); c.restore(); }
    function hand(c, x, y, s, k) { c.save(); c.translate(x, y); c.scale(s, s); [[-.5, -.5, -.2], [-.18, -.72, -.06], [.16, -.72, .06], [.48, -.5, .2]].forEach(function (f) { c.save(); c.translate(f[0], f[1] + .35 + k * .3); c.rotate(f[2]); rr(c, -.15, -.6, .3, .9, .15, C.skin); c.restore(); }); c.save(); c.translate(-.68, .28); c.rotate(-.9); rr(c, -.15, -.5, .3, .72, .15, C.skin); c.restore(); rr(c, -.66, -.28, 1.3, 1.16, .42, C.skin); c.restore(); }
    function foot(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); oval(c, 0, .16, .52, .84, C.skin); [[-.4, -.72, .17], [-.12, -.86, .16], [.14, -.82, .14], [.36, -.7, .12], [.52, -.52, .1]].forEach(function (t) { dot(c, t[0], t[1], t[2], C.skin); }); c.restore(); }
    /* The brain as a soft cloud seen from the left (forehead at the left), with one area lit. */
    var SPOT = { see: [.56, .02], hear: [-.06, .2], feel: [.14, -.36], move: [-.14, -.38] };
    function brain(c, area) {
        [[-.42, .02, .34], [-.2, -.26, .34], [.14, -.3, .34], [.42, -.06, .32], [.24, .16, .3], [-.12, .14, .34]].forEach(function (b) { dot(c, b[0], b[1], b[2], '#c9b8f5'); });
        curve(c, [-.5, -.14], [-.2, .08], [-.02, -.12], .05, '#a990ea'); curve(c, [.06, -.02], [.3, .12], [.5, -.12], .05, '#a990ea');
        var p = SPOT[area]; dot(c, p[0], p[1], .27, 'rgba(255,197,49,.45)'); dot(c, p[0], p[1], .19, C.spark);
        face(c, -.02, .46, .3);
    }
    /** A stop on the board: white ring, colour by what it does, its picture. */
    function token(c, id, x, y, r, o) {
        o = o || {}; var tone = TONE[Nerve.NODES[id]], pop = 1 + (o.pop || 0) * .16;
        c.save(); c.translate(x, y); c.scale(r * pop, r * pop);
        if (o.glow) { dot(c, 0, 0, 1.28, 'rgba(255,197,49,' + (.5 * o.glow) + ')'); }
        dot(c, 0, .1, 1, 'rgba(45,42,90,.2)'); dot(c, 0, 0, 1, tone[0]); dot(c, 0, 0, .87, '#fff'); dot(c, 0, 0, .81, tone[1]);
        c.save(); dot(c, 0, 0, .81); c.clip(); c.scale(.92, .92); DRAW[id](c, o.t || 0, o); c.restore(); c.restore();
    }
    /** The impulse as a small star-drop with a face. */
    function spark(c, x, y, r, t) {
        c.save(); c.translate(x, y); dot(c, 0, 0, r * 1.75, 'rgba(255,197,49,.3)'); c.rotate(Math.sin(t * 9) * .12); c.beginPath();
        for (var i = 0; i < 16; i++) { var a = i / 16 * P2, k = i % 2 ? .82 : 1.12; c.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); }
        c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * .3; c.strokeStyle = c.fillStyle = C.spark; c.stroke(); c.fill(); face(c, 0, -r * .1, r * .85); c.restore();
    }

    // ─── The child ───────────────────────────────────────────────────────────
    /** Head, radius about 40. look -1..1 turns the face, eyes -1..1 moves the eyes, lid 0..1 closes them, pupil 0..1 wide to small. */
    function head(c, x, y, s, o) {
        o = o || {}; var f = (o.look || 0) * 15;
        c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.tilt || 0);
        oval(c, 0, -3, 44, 43, C.hair); dot(c, -f * 1.1 - 8, -43, 9, C.hair); dot(c, -f * 1.1 + 6, -45, 7, C.hair);
        ear(c, -41 - f * .5, 6, 12 * (1 - Math.max(0, -(o.look || 0)) * .7)); c.save(); c.scale(-1, 1); ear(c, -41 + f * .5, 6, 12 * (1 - Math.max(0, o.look || 0) * .7)); c.restore();
        oval(c, f * .3, 4, 39, 37, C.skin);
        c.save(); c.beginPath(); c.ellipse(f * .3, 4, 39.5, 37.5, 0, 0, P2); c.clip(); c.beginPath(); c.moveTo(-60, -50); c.lineTo(60, -50); c.lineTo(60, -8); c.quadraticCurveTo(28 + f, -6, 18 + f, -20); c.quadraticCurveTo(-2 + f, -4, -26 + f, -12); c.quadraticCurveTo(-34 + f, -8, -60, 4); c.closePath(); c.fillStyle = C.hair; c.fill(); c.restore();
        [-1, 1].forEach(function (d) {
            var ex = d * 15 + f, w = 8.5; oval(c, d * 25 + f, 19, 6.5, 4, 'rgba(239,95,76,.32)');
            if ((o.lid || 0) > .9) { curve(c, [ex - 8, 6], [ex, 12], [ex + 8, 6], 3, C.ink); return; }
            c.save(); c.beginPath(); c.ellipse(ex, 5, w, 10 * (1 - (o.lid || 0)), 0, 0, P2); c.fillStyle = '#fff'; c.fill(); c.clip();
            var px = ex + (o.eyes || 0) * 4.2, py = 6 + (o.up || 0) * 3; dot(c, px, py, 7, '#8a5a34'); dot(c, px, py, o.pupil === undefined ? 4.4 : mix(6.2, 1.9, o.pupil), '#1e1a35'); dot(c, px + 2, py - 2.6, 1.9, '#fff'); c.restore();
        });
        c.beginPath(); if (o.mouth === 'o') { oval(c, f, 25, 4.6, 6, '#a2463f'); } else { c.arc(f, o.mouth === 'big' ? 17 : 15, o.mouth === 'big' ? 10 : 8, .35, Math.PI - .35); if (o.mouth === 'big') { c.closePath(); c.fillStyle = '#a2463f'; c.fill(); } else { c.lineWidth = 2.6; c.strokeStyle = C.ink; c.lineCap = 'round'; c.stroke(); } }
        c.restore();
    }
    function limb(c, a, b, d, w, col, end) { line(c, [a, b, d], w, col); dot(c, d[0], d[1], end, C.skin); }
    function shoe(c, x, y, d) { oval(c, x + d * 4, y, 13, 7, C.coral); rr(c, x + d * 4 - 13, y + 3, 26, 5, 2.5, '#fff'); }
    /** Standing child, feet at y. arms: [[elbow],[hand]] for left and right, relative to the shoulders. */
    function child(c, x, y, o) {
        o = o || {}; c.save(); c.translate(x, y);
        var L = o.legs || [[-11, -22, -12, 0], [11, -22, 12, 0]];
        L.forEach(function (l, i) { line(c, [[i ? 9 : -9, -46], [l[0], l[1]], [l[2], l[3] - 6]], 14, C.pants); if (o.bare && i === o.bare - 1) { oval(c, l[2] + 4, l[3] - 3, 12, 6, C.skin); } else shoe(c, l[2], l[3] - 5, 1); });
        rr(c, -23, -92, 46, 52, 17, C.shirt); rr(c, -23, -56, 46, 8, 3, C.shirtD);
        (o.arms || [[-32, -66, -30, -48], [32, -66, 30, -48]]).forEach(function (a, i) { var sx = i ? 20 : -20; line(c, [[sx, -82], [a[0], a[1]]], 13, C.shirtD); line(c, [[a[0], a[1]], [a[2], a[3]]], 10, C.skin); dot(c, a[2], a[3], 7.5, C.skin); });
        head(c, 0, -126, .92, o); c.restore();
    }
    function bubble(c, x, y, w, h, k, dir) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(ease(k), ease(k)); rr(c, -w / 2, -h / 2, w, h, h * .42, '#fff'); dot(c, dir * w * .36, h * .62, 6, '#fff'); dot(c, dir * w * .48, h * .85, 3.6, '#fff'); c.restore(); }
    function word(c, s, x, y, size, f, k) { c.save(); c.globalAlpha *= k === undefined ? 1 : Math.max(0, Math.min(1, k)); c.font = '800 ' + size + "px 'Baloo 2', Jakarta, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, x, y); c.restore(); }
    function wave(c, x, y, t, d, col) { for (var i = 0; i < 3; i++) { var r = 12 + ((t * 26 + i * 16) % 48); c.beginPath(); c.arc(x, y, r, d > 0 ? -.6 : Math.PI - .6, d > 0 ? .6 : Math.PI + .6); c.lineWidth = 3.5; c.lineCap = 'round'; c.globalAlpha = Math.max(0, 1 - r / 60); c.strokeStyle = col; c.stroke(); c.globalAlpha = 1; } }
    function note(c, x, y, s, col) { oval(c, x, y, s, s * .75, col, -.4); line(c, [[x + s * .85, y - 2], [x + s * .85, y - s * 3.2], [x + s * 2.1, y - s * 2.6]], s * .45, col); }
    function butterfly(c, x, y, s, t) { var f = .55 + .45 * Math.abs(Math.sin(t * 6)); c.save(); c.translate(x, y); c.scale(s, s); [-1, 1].forEach(function (d) { oval(c, d * 9 * f, -5, 9 * f, 9, '#ff9f45', d * .4); oval(c, d * 7 * f, 7, 6 * f, 6, '#ffc531', -d * .4); dot(c, d * 9 * f, -5, 3 * f, '#fff'); }); rr(c, -2, -9, 4, 20, 2, C.ink); c.restore(); }
    function ball(c, x, y, r, a) { dot(c, x, y, r, '#ff8a3d'); c.save(); c.beginPath(); c.arc(x, y, r, 0, P2); c.clip(); c.translate(x, y); c.rotate(a); line(c, [[-r, 0], [r, 0]], 2.5, '#b9521a'); c.beginPath(); c.arc(-r * 1.1, 0, r, -1, 1); c.moveTo(r * .45, r * .85); c.arc(r * 1.1, 0, r, 2.2, 4.1); c.lineWidth = 2.5; c.strokeStyle = '#b9521a'; c.stroke(); c.restore(); dot(c, x - r * .35, y - r * .4, r * .2, 'rgba(255,255,255,.7)'); }

    /* Rooms behind the scenes. Box: x -160..160, y 0 (top) .. 200 (floor at 178). */
    function room(c, half, wall, floor, extra) { c.fillStyle = wall; c.fillRect(-half, -400, half * 2, 1000); if (extra) extra(); c.fillStyle = floor; c.fillRect(-half, 178, half * 2, 800); }
    function windowBox(c, x, y, w, h, glass) { rr(c, x - 6, y - 6, w + 12, h + 12, 10, '#fff'); rr(c, x, y, w, h, 6, glass); c.fillStyle = '#fff'; c.fillRect(x + w / 2 - 2.5, y, 5, h); c.fillRect(x, y + h / 2 - 2.5, w, 5); }
    function outdoors(c, half) { var g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, '#9fdcff'); g.addColorStop(1, '#e8f7ff'); c.fillStyle = g; c.fillRect(-half, -400, half * 2, 1000); [[-120, 40, 1], [70, 28, .8], [210, 50, 1], [-250, 30, .9]].forEach(function (p) { [[0, 0, 15], [16, 4, 12], [-16, 4, 12]].forEach(function (b) { dot(c, p[0] + b[0] * p[2], p[1] + b[1] * p[2], b[2] * p[2], '#fff'); }); }); for (var x = -half; x < half + 80; x += 90) dot(c, x, 214, 74, '#a4dd9a'); c.fillStyle = '#7ecb79'; c.fillRect(-half, 178, half * 2, 800); }

    /* o: t seconds, on 0..1 (the thing happens), act 0..1 (the body answers), felt 0..1 (the brain knows), half width. */
    var SCENE = {
        pupil: function (c, o) {
            room(c, o.half, mixHex('#8d83c9', '#ffe9b8', o.on), mixHex('#6b62a8', '#eec98b', o.on), function () {
                windowBox(c, -146, 22, 92, 112, mixHex('#4b4a86', '#fff3b0', o.on)); if (o.on > .3) dot(c, -114, 58, 17, 'rgba(255,200,40,' + o.on + ')');
                var open = 46 * (1 - o.on * .75); [[-150, 1], [-50, -1]].forEach(function (p) { rr(c, p[1] > 0 ? p[0] : p[0] - open, 14, open, 132, 7, '#ef8f7d'); }); rr(c, -158, 8, 116, 8, 4, '#b65e4d');
                c.globalAlpha = o.on * .4; c.beginPath(); c.moveTo(-60, 30); c.lineTo(160, 60); c.lineTo(160, 200); c.lineTo(-60, 130); c.closePath(); c.fillStyle = '#fff7cf'; c.fill(); c.globalAlpha = 1;
            });
            rr(c, 28, 158, 70, 80, 26, C.shirt); head(c, 62, 104, 1.66, { pupil: o.act, eyes: -.5, lid: o.on * (1 - o.act) * .3, mouth: o.act > .8 ? 'big' : '' });
        },
        hot: function (c, o) {
            room(c, o.half, '#ffe7cf', '#e3b98f', function () { windowBox(c, 78, 20, 66, 62, '#bfe8fb'); rr(c, -146, 44, 70, 8, 4, '#c98f5f'); [[-134, '#7fd0c4'], [-112, '#ef8f7d'], [-92, '#ffd166']].forEach(function (p) { rr(c, p[0], 24, 15, 20, 4, p[1]); }); });
            var k = ease(o.act), hx = mix(46, 6, k), hy = mix(-58, -86, k);
            child(c, -34, 182, { arms: [[-32, -66, -30, -48], [mix(34, 32, k), mix(-66, -62, k), hx, hy]], eyes: .9, up: .5, mouth: o.on > .5 && o.act < .9 ? 'o' : o.act > .9 ? '' : '', tilt: -.07 * k });
            rr(c, 24, 134, 132, 12, 6, '#b97a4b'); rr(c, 42, 144, 9, 40, 3, '#9a6238'); rr(c, 132, 144, 9, 40, 3, '#9a6238');
            c.beginPath(); c.arc(76, 112, 11, -1.3, 1.3); c.lineWidth = 6; c.strokeStyle = '#ef5f4c'; c.stroke(); rr(c, 30, 94, 48, 40, 9, C.coral); oval(c, 54, 95, 23, 6, '#ffdccf'); rr(c, 38, 108, 6, 18, 3, 'rgba(255,255,255,.4)');
            for (var i = 0; i < 3; i++) { var u = (o.t * .5 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .75; curve(c, [42 + i * 12, 88 - u * 26], [48 + i * 12, 78 - u * 26], [42 + i * 12, 68 - u * 26], 4.5, '#fff'); c.globalAlpha = 1; }
            if (o.word) { bubble(c, -106, 34, 84, 42, o.felt, 1); word(c, T('Nóng!', 'Hot!'), -106, 35, 22, C.coral, o.felt * 2 - 1); }
        },
        knee: function (c, o) {
            room(c, o.half, '#dff1ea', '#b7d9c9', function () { rr(c, 70, 20, 74, 78, 8, '#fff'); [0, 1, 2, 3].forEach(function (i) { rr(c, 82, 32 + i * 16, 50 - i * 9, 7, 3, ['#ef5f4c', '#ffc531', '#19a99a', '#7657d6'][i]); }); });
            var swing = Math.sin(Math.min(1, o.act) * Math.PI) * 1.15 + (o.act >= 1 ? Math.max(0, Math.sin(o.t * 2.2)) * .06 : 0), kx = 10, ky = 128;
            rr(c, -84, 138, 78, 12, 6, '#8f7be0'); rr(c, -74, 148, 9, 36, 3, '#6d59c2'); rr(c, -24, 148, 9, 36, 3, '#6d59c2');
            rr(c, -66, 82, 46, 56, 17, C.shirt); line(c, [[-40, 130], [kx, ky]], 18, C.pants);
            var a = Math.PI / 2 - swing, fx = kx + Math.cos(a) * 44, fy = ky + Math.sin(a) * 44; line(c, [[kx, ky], [fx, fy]], 14, C.skin); c.save(); c.translate(fx, fy); c.rotate(-swing); shoe(c, 0, 2, 1); c.restore();
            line(c, [[-26, 92], [-14, 110], [-6, 122]], 11, C.skin); head(c, -42, 54, .88, { eyes: .8, up: .8, mouth: o.act > .3 ? 'big' : '' });
            var h = o.on < 1 ? ease(o.on) : 1 - ease(o.act) * .9, hx = mix(74, 29, h), hy = mix(96, 131, h); line(c, [[hx + 6, hy], [hx + 50, hy - 26]], 6, '#c98f5f'); c.save(); c.translate(hx, hy); c.rotate(-.5); rr(c, -7, -13, 16, 26, 7, '#ef8f7d'); c.restore();
            if (o.on > .9 && o.act < .4) { c.globalAlpha = 1 - o.act * 2.4; [-.9, -.3, .3].forEach(function (r) { line(c, [[24 + Math.cos(r) * 10, 116 + Math.sin(r) * 10], [24 + Math.cos(r) * 18, 116 + Math.sin(r) * 18]], 3, C.spark); }); c.globalAlpha = 1; }
        },
        blink: function (c, o) {
            outdoors(c, o.half); rr(c, 14, 160, 74, 80, 26, C.shirt); var lid = o.act < 1 ? ease(o.act * 1.6) : Math.max(0, 1 - (o.t % 3) * 3);
            head(c, 50, 104, 1.66, { lid: Math.max(lid, 0), eyes: -.7, mouth: o.act < .2 && o.on > .5 ? 'o' : '' });
            for (var i = 0; i < 4; i++) { var y = 50 + i * 26, s = (o.t * 50 + i * 40) % 90; curve(c, [-150 + s, y], [-130 + s, y - 8], [-104 + s, y], 3.5, 'rgba(255,255,255,.75)'); }
            var dx = mix(-140, 6, ease(o.on)) - ease(o.act) * 26, dy = mix(60, 110, ease(o.on)) + ease(o.act) * 60; [[0, 0, 4.5], [-9, -6, 3], [-8, 7, 2.4]].forEach(function (d) { dot(c, dx + d[0], dy + d[1], d[2], '#8b6f55'); });
        },
        gaze: function (c, o) {
            outdoors(c, o.half); var turn = Math.sin(o.t * 1.7) * o.on; rr(c, -36, 158, 72, 80, 26, C.shirt);
            head(c, 0, 116, 1.4, { look: turn, eyes: mix(turn * .9, -turn * 1.1, o.act), up: -.5, mouth: o.act > .6 ? 'big' : '' }); butterfly(c, 0, 27 + Math.sin(o.t * 2) * 3, 1.15, o.t);
            c.globalAlpha = o.on; [-1, 1].forEach(function (d) { c.beginPath(); c.arc(0, 108, 88, d > 0 ? -.45 : Math.PI - .35, d > 0 ? .35 : Math.PI + .45); c.lineWidth = 5; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke(); var a = d > 0 ? -.5 : Math.PI + .5, x = Math.cos(a) * 88, y = 108 + Math.sin(a) * 88; line(c, [[x + d * 9, y + 7], [x, y], [x - d * 9, y + 6]], 5, '#fff'); }); c.globalAlpha = 1;
        },
        music: function (c, o) {
            room(c, o.half, '#e5defb', '#c0b0ea', function () { [[-134, 30, '#ffc531'], [118, 34, '#ef8f7d']].forEach(function (p) { rr(c, p[0] - 4, p[1] - 4, 44, 50, 8, '#fff'); rr(c, p[0], p[1], 36, 42, 5, p[2]); }); });
            rr(c, -142, 116, 84, 58, 14, C.coral); line(c, [[-126, 116], [-120, 102], [-80, 102], [-74, 116]], 6, '#c94434'); dot(c, -100, 146, 20 + (o.on > .5 ? Math.sin(o.t * 9) * 1.2 : 0), '#ffd3c9'); dot(c, -100, 146, 9, C.ink);
            if (o.on > .2) wave(c, -66, 140, o.t, 1, C.violet);
            var b = o.felt > .5 ? Math.sin(o.t * 5) : 0; child(c, 30, 182, { tilt: b * .08, eyes: o.felt > .5 ? 0 : -.8, mouth: o.felt > .5 ? 'big' : '', lid: o.felt > .5 && b > .3 ? 1 : 0, arms: [[-34, -68, -38, -84 - b * 5], [34, -68, 38, -84 + b * 5]] });
            bubble(c, 116, 40, 78, 50, o.felt, -1); if (o.felt > .6) { note(c, 98, 50, 7, C.violet); note(c, 122, 46, 7, C.coral); }
        },
        touch: function (c, o) {
            room(c, o.half, '#ffeccb', '#dcb887'); child(c, -58, 182, { eyes: -.2, up: -1, mouth: o.felt > .6 ? 'big' : '', arms: [[-32, -66, -30, -48], [34, -58, 62, -44]] });
            rr(c, 0, 146, 150, 12, 6, '#b97a4b'); rr(c, 18, 156, 9, 30, 3, '#9a6238'); rr(c, 124, 156, 9, 30, 3, '#9a6238');
            c.beginPath(); c.moveTo(10, 146); c.quadraticCurveTo(-8, 92, 26, 82); c.lineTo(72, 82); c.quadraticCurveTo(104, 92, 88, 146); c.closePath(); c.fillStyle = '#5b9bd8'; c.fill(); line(c, [[20, 90], [78, 90]], 7, '#ffc531'); var w = o.on > .5 && o.felt < 1 ? Math.sin(o.t * 8) * 2 : 0; oval(c, 48 + w, 120, 24, 17, 'rgba(255,255,255,.2)'); if (o.on > .2) word(c, '?', 48 + w, 121, 30, '#fff', 1 - o.felt);
            bubble(c, 74, 34, 78, 58, o.felt, -1); if (o.felt > .7) { car(c, 74, 36); if (o.felt >= 1) car(c, 48, 122); }
        },
        step: function (c, o) {
            room(c, o.half, '#d9eefb', '#a9cde4', function () { windowBox(c, 84, 22, 60, 60, '#fff3c0'); }); oval(c, 0, 186, 130, 12, '#8fbbd8');
            [[22, 166, C.coral], [-116, 162, '#ffc531'], [-96, 166, '#19a99a']].forEach(function (b, i) { rr(c, b[0], b[1], i ? 18 : 22, i ? 18 : 15, 4, b[2]); if (!i) { rr(c, 25, 162, 6, 5, 2, '#c94434'); rr(c, 35, 162, 6, 5, 2, '#c94434'); } });
            var k = ease(o.act), down = 1 - ease(o.on), fx = mix(16, 30, k), fy = -16 - down * 22 - k * 30;
            child(c, 4, 184, { bare: 2, tilt: -.06 * k, eyes: .4, up: 1, mouth: o.on > .7 && o.act < .7 ? 'o' : '', legs: [[mix(-14, -9, k), -22, -11, 0], [mix(16, 27, k), mix(-32, -46, k), fx, fy]], arms: [[-38, mix(-68, -82, k), mix(-34, -58, k), mix(-48, -90, k)], [38, mix(-68, -82, k), mix(34, 58, k), mix(-48, -90, k)]] });
        },
        redlight: function (c, o) {
            outdoors(c, o.half); c.fillStyle = '#6f7396'; c.fillRect(-o.half, 178, o.half * 2, 800); for (var i = 0; i < 6; i++) rr(c, 34 + i * 34, 182, 20, 60, 3, '#fff'); c.fillStyle = '#d8d2c4'; c.fillRect(-o.half, 178, o.half + 22, 800); c.fillStyle = '#b9b2a2'; c.fillRect(20, 178, 6, 800);
            rr(c, 108, 60, 8, 122, 4, C.ink); rr(c, 92, 8, 40, 74, 12, C.ink); dot(c, 112, 28, 13, o.on > .5 ? '#ff5a4a' : '#5a3b52'); dot(c, 112, 60, 13, o.on > .5 ? '#2f5a4a' : '#4be08a'); if (o.on > .5) dot(c, 112, 28, 22, 'rgba(255,90,74,.28)');
            var k = ease(o.act), walk = Math.sin(o.t * 6) * 11 * (1 - k), x = mix(-66, -14, ease(o.on)) + (1 - k) * o.on * 5; child(c, x, 182, { eyes: .9, up: -.4, mouth: k > .9 ? '' : '', legs: [[-9 - walk * .5, -24, -11 - walk, -Math.max(0, walk) * .5], [11 + walk * .5, -24, 12 + walk, -Math.max(0, -walk) * .5]], arms: [[-30, -64, -28 + walk, -46], [30, -64, mix(30 - walk, 40, k), mix(-46, -76, k)]] });
        },
        call: function (c, o) {
            outdoors(c, o.half); c.save(); c.translate(-112, 66); c.scale(.62, .62); child2(c, 0, 182, o); c.restore(); if (o.on > .2) wave(c, -84, 96, o.t, 1, C.coral); if (o.word) { bubble(c, -52, 34, 60, 38, o.on, -1); word(c, T('Ơi!', 'Hey!'), -52, 35, 20, C.coral, o.on * 2 - 1); }
            var k = ease(o.act); child(c, 66, 184, { look: mix(.9, -.9, k), eyes: mix(.6, -.7, k), mouth: k > .7 ? 'big' : '', arms: [[-34, -66, mix(-30, -46, k), mix(-48, -96, k)], [32, -66, 30, -48]] });
        },
        catch: function (c, o) {
            outdoors(c, o.half); var k = ease(o.act), u = o.act >= 1 ? 1 : mix(ease(o.on) * .55, 1, o.act), bx = mix(-150, 66, u), by = mix(120, 104, u) - Math.sin(u * Math.PI) * 80;
            child(c, 66, 184, { look: -.4 * (1 - k), eyes: -.6, up: k > .8 ? .3 : -.7, mouth: k > .9 ? 'big' : '', arms: [[mix(-32, -34, k), mix(-64, -62, k), mix(-30, -15, k), mix(-48, -76, k)], [mix(32, 34, k), mix(-64, -62, k), mix(30, 15, k), mix(-48, -76, k)]] });
            ball(c, bx, by + (k >= 1 ? 4 : 0), 18, u * 9); if (k >= 1) { dot(c, 50, 110, 7.5, C.skin); dot(c, 82, 110, 7.5, C.skin); }
        },
    };
    SCENE.ouch = SCENE.hot;
    function car(c, x, y) { rr(c, x - 22, y - 5, 44, 15, 6, C.coral); rr(c, x - 12, y - 16, 24, 14, 6, C.coral); rr(c, x - 8, y - 12, 16, 8, 3, '#cdeeff'); dot(c, x - 11, y + 11, 6, C.ink); dot(c, x + 11, y + 11, 6, C.ink); }
    /* The friend: other hair and shirt, one arm up. */
    function child2(c, x, y, o) { var keep = [C.hair, C.shirt, C.shirtD, C.skin]; C.hair = '#8a4b2d'; C.shirt = '#ffc531'; C.shirtD = '#e0a312'; C.skin = '#e9b184'; child(c, x, y, { eyes: .8, mouth: o.on > .3 ? 'big' : '', arms: [[-32, -66, -30, -48], [36, -92, 46, -118 + Math.sin(o.t * 7) * 6 * o.on]] }); C.hair = keep[0]; C.shirt = keep[1]; C.shirtD = keep[2]; C.skin = keep[3]; }
    function mixHex(a, b, k) { var o = '#'; for (var i = 1; i < 7; i += 2) o += Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), Math.max(0, Math.min(1, k)))).toString(16).padStart(2, '0'); return o; }

    /** One scene filling a box of the canvas. */
    function scene(c, id, x, y, w, h, o) {
        var s = Math.min(w / 304, h / 206); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x + w / 2, y + h - 206 * s); c.scale(s, s); o.half = w / 2 / s + 2; o.word = id === 'ouch' || id === 'call';
        SCENE[id](c, o); c.restore();
    }

    /** The child as a soft diagram, with the lines learned so far. For the home screen. */
    var MAP = { eye: [-17, -108], cornea: [-13, -102], ear: [-47, -106], balance: [-42, -98], hand: [-84, -8], foot: [-22, 116], stretch: [-17, 56], stem: [0, -84], cord: [0, -8], see: [30, -140], hear: [-32, -134], feel: [10, -158], move: [-12, -158], iris: [17, -108], lid: [22, -116], gazer: [25, -102], arm: [58, -34], neck: [9, -68], thigh: [19, 50], leg: [-15, 86], leg2: [19, 88] };
    function body(c, x, y, s, t, known) {
        c.save(); c.translate(x, y); c.scale(s, s); oval(c, 0, 130, 62, 9, 'rgba(45,42,90,.13)');
        [[12, '#fff', '#fff', '#fff'], [0, '#ffe3cd', '#a9ded6', '#b9c0ec']].forEach(function (p) {
            var e = p[0], f = p[1], sh = p[2], pt = p[3], k = e / 2;
            line(c, [[-15, 40], [-18, 104]], 21 + e, f); line(c, [[15, 40], [18, 104]], 21 + e, f); oval(c, -23, 118, 18 + k, 10 + k, e ? f : '#ffc3ba'); oval(c, 23, 118, 18 + k, 10 + k, e ? f : '#ffc3ba');
            line(c, [[-28, -46], [-58, -26], [-82, -8]], 16 + e, f); line(c, [[28, -46], [58, -26], [82, -8]], 16 + e, f); line(c, [[-26, -47], [-48, -32]], 23 + e, sh); line(c, [[26, -47], [48, -32]], 23 + e, sh);
            line(c, [[0, -76], [0, -56]], 17 + e, f); rr(c, -33 - k, 6 - k, 66 + e, 30 + e, 12, pt); line(c, [[-16, 26], [-17, 58]], 27 + e, pt); line(c, [[16, 26], [17, 58]], 27 + e, pt); rr(c, -33 - k, -62 - k, 66 + e, 78 + e, 23, sh);
            dot(c, -49, -104, 9 + k, f); dot(c, 49, -104, 9 + k, f); oval(c, 0, -118, 50 + k, 52 + k, f);
        });
        [[-28, -138, 15], [-10, -153, 17], [13, -153, 17], [30, -138, 15], [1, -138, 17]].forEach(function (b) { dot(c, b[0], b[1], b[2], '#ddd3fb'); }); line(c, [[0, -126], [0, 10]], 8, '#ddd3fb'); for (var i = 0; i < 7; i++) rr(c, -7, -58 + i * 9.5, 14, 6, 3, '#cbbdf6');
        var n = 0, late = [];
        Nerve.CASE_IDS.forEach(function (id) {
            if (known.indexOf(id) < 0) return; Nerve.CASES[id].routes.forEach(function (r) {
                var path = []; for (var i = 1; i < r.via.length; i++) { // gentle bends, all through the neck
                    var a = MAP[r.via[i - 1]], b = MAP[r.via[i]], q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (Math.abs(a[0] - b[0]) > 30 && a[1] > -90 ? -10 : 0)], col = Nerve.NODES[r.via[i - 1]] === 'sense' ? C.sky : Nerve.NODES[r.via[i]] === 'act' ? C.coral : C.violet;
                    if (a[1] > -90 !== b[1] > -90 && Math.abs(a[0]) + Math.abs(b[0]) > 9) q = [0, -72]; curve(c, a, q, b, 2.4, col);
                    for (var j = 0; j < 12; j++) { var u = j / 12, v = 1 - u; path.push([v * v * a[0] + 2 * u * v * q[0] + u * u * b[0], v * v * a[1] + 2 * u * v * q[1] + u * u * b[1]]); }
                }
                late.push(function () { r.via.forEach(function (v) { dot(c, MAP[v][0], MAP[v][1], 3.6, '#fff'); dot(c, MAP[v][0], MAP[v][1], 2.5, TONE[Nerve.NODES[v]][0]); }); }); var at = Math.floor((t * 22 + n++ * 13) % (path.length + 14)); if (at < path.length) late.push(function () { dot(c, path[at][0], path[at][1], 6.5, 'rgba(255,197,49,.4)'); dot(c, path[at][0], path[at][1], 3.8, C.spark); });
            });
        });
        face(c, 0, -106, 40, { blink: t % 4 < .14 && t > 1 }); late.forEach(function (f) { f(); }); c.restore();
    }

    window.NerveArt = { C: C, TONE: TONE, dot: dot, oval: oval, rr: rr, line: line, curve: curve, mix: mix, ease: ease, face: face, token: token, spark: spark, scene: scene, body: body, head: head, butterfly: butterfly, word: word, brainSpot: SPOT, eyeball: eyeball };
})();
