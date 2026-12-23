/** Tuần Tra Tế Bào · every picture, drawn by code (docs/nghiep-vu/90-cell-patrol.md). Game9K's own drawings; real cells have no faces and no cards. */
(function () {
    'use strict';
    var TAU = Math.PI * 2, INK = '#2a1650';
    function ell(c, x, y, a, b, r) { c.beginPath(); c.ellipse(x, y, a, b === undefined ? a : b, r || 0, 0, TAU); }
    function grad(c, x, y, r, stops) { var g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r); stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); }); return g; }
    function ball(c, x, y, r, stops, line, w) { ell(c, x, y, r); c.fillStyle = grad(c, x, y, r * 1.05, stops); c.fill(); if (line) { c.lineWidth = w || 4; c.strokeStyle = line; c.stroke(); } }
    function shine(c, x, y, a, b, r) { ell(c, x, y, a, b, r === undefined ? -0.5 : r); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(); }
    function blob(c, r, t, k, amp) { c.beginPath(); for (var i = 0; i <= 44; i++) { var a = i / 44 * TAU, q = r * (1 + amp * Math.sin(a * k + t * 2.1) + amp * 0.7 * Math.sin(a * (k + 2) - t * 1.6)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }
    function eye(c, x, y, r, lx, ly, k) { ell(c, x, y, r, r * 1.12); c.fillStyle = '#fff'; c.fill(); c.lineWidth = r * 0.26; c.strokeStyle = INK; c.stroke(); ell(c, x + (lx || 0) * r * 0.35, y + (ly || 0) * r * 0.35, r * (k || 0.55)); c.fillStyle = INK; c.fill(); ell(c, x + (lx || 0) * r * 0.35 + r * 0.2, y + (ly || 0) * r * 0.35 - r * 0.22, r * 0.2); c.fillStyle = '#fff'; c.fill(); }
    function blush(c, x, y, r) { [-x, x].forEach(function (e) { ell(c, e, y, r * 1.5, r); c.fillStyle = 'rgba(255,90,130,.42)'; c.fill(); }); }
    function smile(c, x, y, r, a) { c.beginPath(); c.arc(x, y, r, a || 0.3, Math.PI - (a || 0.3)); c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
    function grin(c, x, y, w, h) { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + h * 2, x + w, y); c.closePath(); c.fillStyle = '#7c1c4c'; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); }

    // ─── Things people read at a glance: the card, the mask, the brake ───
    function card(c, x, y, k, strange) {
        c.save(); c.translate(x, y); c.scale(k, k); c.rotate(-0.08); c.beginPath(); c.roundRect(-19, -13, 38, 26, 6); c.fillStyle = strange ? '#38b6ff' : '#fff6e0'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = strange ? '#0b3f7d' : '#7a4a21'; c.stroke();
        if (strange) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = i * TAU / 10 - TAU / 4, r = i % 2 ? 4 : 9.4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#fff36b'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#0b3f7d'; c.stroke(); }
        else { c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-14, -1, -7, -11, 0, -4); c.bezierCurveTo(7, -11, 14, -1, 0, 8); c.fillStyle = '#ff6d8d'; c.fill(); }
        c.restore();
    }
    function mask(c, y, k) { c.save(); c.translate(0, y); c.scale(k, k); c.beginPath(); c.moveTo(-41, -8); c.quadraticCurveTo(0, -19, 41, -8); c.quadraticCurveTo(39, 13, 21, 13); c.quadraticCurveTo(7, 13, 0, 4); c.quadraticCurveTo(-7, 13, -21, 13); c.quadraticCurveTo(-39, 13, -41, -8); c.closePath(); c.fillStyle = '#4a2a12'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#2b1505'; c.stroke(); [-17, 17].forEach(function (x) { ell(c, x, -1, 8.4, 7.4); c.fillStyle = '#fff'; c.fill(); ell(c, x + 3, 0, 4.4); c.fillStyle = INK; c.fill(); }); c.restore(); }
    function paddle(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(0.12); c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, 36); c.lineWidth = 9; c.strokeStyle = '#5a1020'; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#ffd9b0'; c.stroke(); ell(c, 0, 0, 19); c.fillStyle = '#f0303f'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); ell(c, 0, 0, 21.4); c.lineWidth = 2.6; c.strokeStyle = '#5a1020'; c.stroke(); c.beginPath(); c.roundRect(-11, -3.6, 22, 7.4, 3); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    function strange(c, stops, line, n) { // a lumpy cell with a nucleus that is too big
        c.beginPath(); for (var i = 0; i <= 40; i++) { var a = i / 40 * TAU, q = 43 * (1 + 0.075 * Math.sin(a * n + 1) + 0.035 * Math.sin(a * 3)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = grad(c, 0, 0, 50, stops); c.fill(); c.lineWidth = 4.6; c.strokeStyle = line; c.stroke();
        ell(c, 12, -16, 21, 18, 0.3); c.fillStyle = 'rgba(60,10,90,.2)'; c.fill(); shine(c, -20, -27, 10, 5);
    }

    // ─── Pictures about (0,0), 100 units across ───
    var ART = {
        card: function (c) { strange(c, ['#f0c8ff', '#c06af0', '#7e33c4'], '#43156f', 7); eye(c, -14, -8, 11, 0.4, 0.5); eye(c, 13, -10, 8, -0.4, 0.4); card(c, 0, 24, 1.12, true); },
        hidden: function (c) { strange(c, ['#ffe6a8', '#ffa63d', '#dd6a12'], '#7a3204', 6); mask(c, -6, 1.02); smile(c, 5, 16, 8, 0.5); },
        brake: function (c) { strange(c, ['#ffd0dc', '#f2689a', '#b52a66'], '#651039', 8); eye(c, -20, -12, 9, 0.6, 0.1); eye(c, 2, -14, 9, 0.6, 0.1); c.beginPath(); c.moveTo(-16, 12); c.lineTo(0, 10); c.lineWidth = 3.4; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); paddle(c, 24, 6, 0.98); },
        self: function (c) { ball(c, 0, 0, 43, ['#f2fff0', '#9fe9b9', '#4db98a'], '#17614a', 4.4); shine(c, -18, -26, 11, 5.4); [-13, 13].forEach(function (x) { ell(c, x, -8, 4.6, 5.8); c.fillStyle = INK; c.fill(); ell(c, x + 1.6, -10, 1.8); c.fillStyle = '#fff'; c.fill(); }); blush(c, 23, 1, 3.4); smile(c, 0, -2, 9, 0.35); card(c, 0, 25, 0.95, false); },
        t: function (c) { // T cell: round, with receptors all around that read cards
            for (var i = 0; i < 11; i++) { var a = i * TAU / 11, x = Math.cos(a), y = Math.sin(a); c.lineCap = 'round'; c.beginPath(); c.moveTo(x * 36, y * 36); c.lineTo(x * 45, y * 45); c.lineWidth = 6; c.strokeStyle = '#0c4a86'; c.stroke(); ell(c, x * 46, y * 46, 4.4); c.fillStyle = '#fff36b'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#0c4a86'; c.stroke(); }
            ball(c, 0, 0, 37, ['#e4f8ff', '#55c3ff', '#1b7ddb'], '#0c4a86', 4.4); shine(c, -14, -21, 9, 5); eye(c, -12, -3, 8.6, 0, -0.5); eye(c, 12, -3, 8.6, 0, -0.5); smile(c, 0, 9, 8, 0.4); blush(c, 23, 8, 3); },
        nk: function (c) { // NK cell: larger, with grains inside; a headband so it is known without colour
            ball(c, 0, 0, 44, ['#fff0dc', '#ff9b52', '#e0561a'], '#7d2605', 4.4); [[-26, 17], [-14, 28], [2, 32], [17, 27], [29, 15], [-31, 3], [32, 0]].forEach(function (p) { ell(c, p[0], p[1], 3.4); c.fillStyle = 'rgba(125,38,5,.5)'; c.fill(); });
            c.save(); ell(c, 0, 0, 43); c.clip(); c.beginPath(); c.moveTo(-50, -20); c.quadraticCurveTo(0, -31, 50, -20); c.lineWidth = 13; c.strokeStyle = '#3a1a6b'; c.stroke(); c.restore(); c.beginPath(); c.moveTo(38, -21); c.lineTo(53, -29); c.moveTo(39, -19); c.lineTo(54, -14); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = '#3a1a6b'; c.stroke(); shine(c, -17, -36, 8, 3); eye(c, -13, -3, 9.4, 0, -0.5); eye(c, 13, -3, 9.4, 0, -0.5); smile(c, 0, 11, 9, 0.4); },
        antibody: function (c) { c.lineCap = 'round'; function y() { c.beginPath(); c.moveTo(0, 42); c.lineTo(0, 4); c.moveTo(-3, 2); c.lineTo(-26, -33); c.moveTo(3, 2); c.lineTo(26, -33); } y(); c.lineWidth = 25; c.strokeStyle = '#0c6b55'; c.stroke(); y(); c.lineWidth = 14; c.strokeStyle = '#4ff0b8'; c.stroke(); y(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); },
        virus: function (c, m) { // adenovirus: twenty faces, a fibre with a knob at each corner
            for (var i = 0; i < 6; i++) { var a = i * TAU / 6 + TAU / 12, x = Math.cos(a), y = Math.sin(a); c.beginPath(); c.moveTo(x * 32, y * 32); c.lineTo(x * 45, y * 45); c.lineWidth = 4.6; c.lineCap = 'round'; c.strokeStyle = '#3d6b00'; c.stroke(); ball(c, x * 46, y * 46, 5.6, ['#fbffd0', '#d6f04a', '#93bd12'], '#3d6b00', 2.4); }
            function hex(r) { c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6 + TAU / 12) * r, Math.sin(i * TAU / 6 + TAU / 12) * r); c.closePath(); } hex(36); c.fillStyle = grad(c, 0, 0, 38, ['#f6ffc4', '#b7e534', '#6fae0c']); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = '#3d6b00'; c.stroke();
            c.beginPath(); for (i = 0; i < 3; i++) { a = i * TAU / 3 - TAU / 4; c.moveTo(Math.cos(a) * 21, Math.sin(a) * 21); c.lineTo(Math.cos(a + TAU / 3) * 21, Math.sin(a + TAU / 3) * 21); [-1, 0, 1].forEach(function (q) { c.moveTo(Math.cos(a) * 21, Math.sin(a) * 21); c.lineTo(Math.cos(a + q * TAU / 6) * 35, Math.sin(a + q * TAU / 6) * 35); }); } c.lineWidth = 2; c.strokeStyle = 'rgba(61,107,0,.4)'; c.stroke(); eye(c, -9, 0, 7.4, 0.3, 0.2); eye(c, 10, 0, 7.4, -0.3, 0.2); ell(c, 1, 13, 3.4, 2.6); c.fillStyle = INK; c.fill(); },
        puff: function (c) { ball(c, 0, 0, 42, ['rgba(255,255,255,.95)', 'rgba(226,170,255,.92)', 'rgba(150,70,220,.92)'], '#fff', 4); ell(c, 0, 0, 46); c.lineWidth = 3; c.strokeStyle = '#6a23ad'; c.stroke(); c.lineCap = c.lineJoin = 'round'; function z(x, y, r) { c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y - r); c.lineTo(x - r, y + r); c.lineTo(x + r, y + r); } c.strokeStyle = '#4a1484'; c.lineWidth = 7; z(-7, 6, 12); c.stroke(); c.lineWidth = 5; z(18, -17, 6.5); c.stroke(); },
        crumb: function (c) { ball(c, -8, 5, 28, ['#fbe4ff', '#d79bf5', '#9a55cf'], '#5b2391', 5); ball(c, 21, -15, 16, ['#ffeccc', '#ffbf74', '#e58a35'], '#8a4204', 4); shine(c, -16, -7, 8, 4); },
        macrophage: function (c) { macrophage(c, 45, { t: 1 }); },
    };
    // ─── The big ones: silly, never frightening ───
    var SKIN = { silly: [['#f3d2ff', '#b56bf0', '#7530bd'], '#3f1268'], masked: [['#ffe9b8', '#ffad4a', '#dc7016'], '#74300a'], stopper: [['#ffd6e2', '#f36f9f', '#b82c69'], '#650f3a'], copycat: [['#d2fbff', '#4fd0e0', '#168a9f'], '#064654'], tricks: [['#ffd9f3', '#cf6be6', '#5a37c9'], '#26105e'] };
    /** o: t time, kind (what it does now), shake, sad 0..1 (how much is cleared), swell 0..1 (about to puff), shut (changing its trick), down */
    function boss(c, id, r, o) {
        var k = SKIN[id], t = o.t || 0, sw = 1 + (o.swell || 0) * 0.13; c.save(); c.scale(r / 50 * sw, r / 50 * (2 - sw < 0.9 ? 0.95 : 1)); if (o.shake) c.translate(Math.sin(t * 90) * 2.4, 0);
        blob(c, 47, t * 0.7, 6, 0.05); c.fillStyle = grad(c, 0, 0, 56, k[0]); c.fill(); c.lineWidth = 4; c.strokeStyle = k[1]; c.stroke();
        [[-30, 16, 6], [-24, 30, 4], [33, -4, 5], [30, 22, 6.4], [-36, -8, 4]].forEach(function (p) { ell(c, p[0], p[1], p[2]); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(40,10,70,.25)'; c.stroke(); }); shine(c, -22, -32, 12, 5.4);
        var lx = Math.sin(t * 0.9) * 0.6, big = o.down || o.shake, y = -6;
        if (o.kind === 'hidden' && !o.down) mask(c, y, 0.94); else { eye(c, -14, y, 12.4, lx, big ? 0 : 0.3, big ? 0.28 : 0.52); eye(c, 14, y - 2, 9.6, -lx, big ? 0 : 0.2, big ? 0.28 : 0.55); if (id === 'copycat') eye(c, 1, y - 20, 6, lx, 0.2); }
        if (o.down) { ell(c, 0, 17, 5, 6); c.fillStyle = INK; c.fill(); }
        else if (o.swell > 0) { ell(c, 0, 16, 6 + o.swell * 3, 6 + o.swell * 3); c.fillStyle = '#7c1c4c'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
        else { grin(c, 0, 12, 14, 9); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-6.4, 12, 6, 7.4, 1.6); c.roundRect(0.6, 12, 6, 6.4, 1.6); c.fill(); c.lineWidth = 1.6; c.stroke(); if (id === 'silly') { ell(c, 7, 24, 5, 6.6, -0.3); c.fillStyle = '#ff7f9b'; c.fill(); c.lineWidth = 2; c.stroke(); } }
        blush(c, 29, 7, 3.6);
        // one funny thing each
        if (id === 'silly') { c.beginPath(); c.moveTo(-3, -46); c.quadraticCurveTo(-10, -62, 2, -60); c.moveTo(2, -46); c.quadraticCurveTo(12, -60, 14, -52); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = k[1]; c.stroke(); }
        if (id === 'masked') { c.save(); c.translate(0, -44); c.rotate(-0.1); ell(c, 0, 4, 27, 6); c.fillStyle = '#4b3a78'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#22143f'; c.stroke(); c.beginPath(); c.moveTo(-15, 3); c.quadraticCurveTo(-15, -17, -4, -14); c.quadraticCurveTo(0, -11, 5, -14); c.quadraticCurveTo(16, -16, 15, 3); c.closePath(); c.fillStyle = '#6a55a3'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(0, 5, 15, 0); c.lineWidth = 4; c.strokeStyle = '#ffc52e'; c.stroke(); c.restore(); }
        if (id === 'stopper') { c.save(); c.translate(0, -45); c.beginPath(); c.arc(0, 4, 20, Math.PI, 0); c.closePath(); c.fillStyle = '#2f5fd0'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#122a68'; c.stroke(); c.beginPath(); c.roundRect(-24, 1, 48, 7, 3.4); c.fillStyle = '#1e3f96'; c.fill(); c.stroke(); ell(c, 0, -6, 5); c.fillStyle = '#ffc52e'; c.fill(); c.restore(); }
        if (id === 'copycat') { c.save(); c.beginPath(); c.moveTo(-36, -28); c.quadraticCurveTo(0, -46, 36, -28); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#ff5f7c'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
        if (id === 'tricks') { c.save(); c.translate(4, -45); c.rotate(0.12); c.beginPath(); c.roundRect(-15, -26, 30, 28, 4); c.fillStyle = '#2b2150'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#120a2c'; c.stroke(); ell(c, 0, 3, 25, 5.4); c.fillStyle = '#2b2150'; c.fill(); c.stroke(); c.beginPath(); c.rect(-14, -8, 28, 6); c.fillStyle = '#ff5fa8'; c.fill(); c.restore(); }
        if (!o.down) { if (o.kind === 'card') card(c, 24, 33, 0.95, true); if (o.kind === 'brake') paddle(c, 32, 24, 0.95); }
        if (o.shut > 0) { ell(c, 0, 0, 53); c.fillStyle = 'rgba(255,255,255,' + Math.min(0.5, o.shut * 0.5) + ')'; c.fill(); }
        c.restore();
    }
    var SUIT = [{ a: ['#ffffff', '#fff0cf', '#f5bf7c'], line: '#94501c', core: ['#d9c0ff', '#a27bea', '#6b45bd'] }, { a: ['#ffffff', '#d2fbe6', '#76d3ab'], line: '#17694f', core: ['#ffc4dd', '#ef7fb0', '#bf4a82'] }];
    /** The macrophage: soft arms, a kidney-shaped nucleus. o: t, open 0..1, chew, look {x,y}, dizzy, suit, vx, vy */
    function macrophage(c, r, o) {
        var k = SUIT[o.suit || 0], t = o.t || 0, sp = Math.min(1, Math.sqrt((o.vx || 0) * (o.vx || 0) + (o.vy || 0) * (o.vy || 0)) / 90), an = Math.atan2(o.vy || 0, o.vx || 0), q = o.chew > 0 ? 1 + 0.1 * Math.sin(o.chew * 28) : 1;
        c.save(); c.scale(r / 50, r / 50); c.save(); c.rotate(an); c.scale(1 + sp * 0.1, 1 - sp * 0.08); c.rotate(-an); c.scale(q, 2 - q);
        c.lineCap = 'round'; for (var i = 0; i < 7; i++) { var a = i * TAU / 7 + 0.3 + Math.sin(t * 1.7 + i) * 0.12, len = 51 + Math.sin(t * 2.6 + i * 2) * 5; [[17, k.line], [9, k.a[1]]].forEach(function (s) { c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a) * len, Math.sin(a) * len); c.lineWidth = s[0]; c.strokeStyle = s[1]; c.stroke(); }); }
        blob(c, 45, t, 5, 0.035); c.fillStyle = grad(c, 0, 0, 52, k.a); c.fill(); c.lineWidth = 4.2; c.strokeStyle = k.line; c.stroke();
        c.save(); c.translate(-18, -23); c.rotate(-0.5); c.beginPath(); c.moveTo(-14, 2); c.bezierCurveTo(-18, -15, 16, -17, 16, 1); c.bezierCurveTo(16, 11, 6, 11, 3, 4); c.bezierCurveTo(0, -1, -4, 0, -5, 5); c.bezierCurveTo(-8, 10, -13, 8, -14, 2); c.closePath(); c.fillStyle = grad(c, 0, -2, 20, k.core); c.globalAlpha *= 0.85; c.fill(); c.restore();
        [[28, 20, 4.6], [17, 33, 3.6], [-30, 14, 4.4], [-18, 31, 4], [31, -14, 3.6]].forEach(function (p, i) { ell(c, p[0], p[1] + Math.sin(t * 2 + i), p[2]); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = k.line + '66'; c.stroke(); }); shine(c, 18, -31, 11, 5, 0.5);
        var L = o.look || { x: 0, y: -0.4 }; if (o.dizzy) { c.lineWidth = 3.4; c.strokeStyle = INK; [-13, 13].forEach(function (e) { c.beginPath(); c.arc(e, -7, 8, 0.2, Math.PI - 0.2); c.stroke(); }); } else { eye(c, -13, -7, 10, L.x, L.y); eye(c, 13, -7, 10, L.x, L.y); } blush(c, 28, 7, 3.4);
        var open = o.chew > 0 ? 0.3 + 0.3 * Math.sin(o.chew * 40) : o.open || 0; if (open > 0.05) { ell(c, 0, 18, 12 + open * 6, 4 + open * 12); c.fillStyle = '#7c1c4c'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); ell(c, 0, 22 + open * 6, 8, 4); c.fillStyle = '#ff7f9b'; c.fill(); } else smile(c, 0, 10, 8.4, 0.35);
        c.restore(); c.restore();
    }

    // ─── Where it happens: deep tissue at night, brighter in the middle ───
    var LAND = [['#152a6b', '#3b2a8c', '#0f6d86', '#6fe0ff'], ['#33175f', '#7a2f6f', '#b3553f', '#ffc77a'], ['#3b1150', '#8c2560', '#4c2a93', '#ff9cc4'], ['#0b3350', '#0f6673', '#2b3f97', '#8dffe0'], ['#1a1250', '#5b2796', '#a32b78', '#ffd66e']];
    function land(c, n, w, h, u) {
        var L = LAND[n], seed = 11 + n * 5, i; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        var g = c.createLinearGradient(0, 0, w * 0.3, h); g.addColorStop(0, L[0]); g.addColorStop(0.55, L[1]); g.addColorStop(1, L[2]); c.fillStyle = g; c.fillRect(0, 0, w, h);
        g = c.createRadialGradient(w / 2, h * 0.28, 0, w / 2, h * 0.28, Math.max(w, h) * 0.55); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        // quiet neighbours: soft cells packed along the edges
        for (i = 0; i < 54; i++) { var side = rnd(), x = side < 0.5 ? rnd() * rnd() * w * 0.3 : w - rnd() * rnd() * w * 0.3, y = rnd() * h, r = (6 + rnd() * 8) * u; c.save(); c.translate(x, y); blob(c, r, i, 5, 0.06); c.fillStyle = 'rgba(255,255,255,.05)'; c.fill(); c.lineWidth = u * 0.7; c.strokeStyle = 'rgba(255,255,255,.1)'; c.stroke(); ell(c, r * 0.1, 0, r * 0.35); c.fillStyle = L[3]; c.globalAlpha = 0.12; c.fill(); c.restore(); }
        // small vessels
        c.lineCap = 'round'; for (i = 0; i < 4; i++) { var y0 = h * (0.12 + i * 0.27), d = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(-10, y0); c.bezierCurveTo(w * 0.3, y0 + d * h * 0.14, w * 0.62, y0 - d * h * 0.12, w + 10, y0 + d * h * 0.05); c.lineWidth = u * 7; c.strokeStyle = 'rgba(255,255,255,.035)'; c.stroke(); c.lineWidth = u * 0.6; c.strokeStyle = 'rgba(255,255,255,.07)'; c.stroke(); }
        for (i = 0; i < 90; i++) { ell(c, rnd() * w, rnd() * h, (0.2 + rnd() * 0.6) * u); c.fillStyle = L[3]; c.globalAlpha = 0.1 + rnd() * 0.3; c.fill(); } c.globalAlpha = 1;
    }
    function draw(c, id, len) { c.save(); c.scale(len / 100, len / 100); if (SKIN[id]) boss(c, id, 44, { t: 1, kind: { silly: 'card', masked: 'hidden', stopper: 'brake', copycat: 'card', tricks: 'hidden' }[id] }); else ART[id](c); c.restore(); }
    function icon(canvas, id, o) { o = o || {}; var c = canvas.getContext('2d'), w = canvas.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); c.save(); c.translate(w / 2, w * (SKIN[id] ? 0.56 : 0.5)); draw(c, id, w * (o.size || (SKIN[id] ? 0.84 : 0.88))); c.restore(); if (o.ghost) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(60,40,110,.28)'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over'; } }
    /** Pictures kept once painted: dozens are on the screen, sixty times a second. */
    var kept = {}, names = [];
    function put(c, id, x, y, len, angle, dpr) {
        var px = Math.max(8, Math.ceil(len * dpr / 4) * 4), key = id + px, s = kept[key]; if (!s) { if (names.length > 70) delete kept[names.shift()]; s = kept[key] = document.createElement('canvas'); s.width = s.height = Math.ceil(px * 1.24); var q = s.getContext('2d'); q.translate(s.width / 2, s.height / 2); draw(q, id, px); names.push(key); }
        var w = len * 1.24; c.save(); c.translate(x, y); if (angle) c.rotate(angle); c.drawImage(s, -w / 2, -w / 2, w, w); c.restore();
    }
    window.PatrolArt = { draw: draw, icon: icon, put: put, boss: boss, macrophage: macrophage, land: land, SKIN: SKIN, LAND: LAND };
})();
