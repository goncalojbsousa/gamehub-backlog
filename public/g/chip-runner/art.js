/** Chip run-and-gun · every picture, drawn by code (docs/nghiep-vu/93-chip-runner.md). Game9K's own drawings; real germs, cells and organs have no faces.
 * The germs, white cells and organs met before are the same characters as in Chip Và Đội Bạch Cầu (public/g/immune-team/art.js), so the games read as one series. */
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
        // a rod with long flagella on every side
        salmonella: function (c, m) {
            [[-36, 16, 2.5], [-14, 24, 1.9], [18, 24, 1.1], [40, 10, 0.35], [28, -22, -0.9], [-20, -24, -2.1]].forEach(function (f) { wavy(c, f[0], f[1], f[2], 27, 4.2, 3, '#a81f6a'); });
            c.beginPath(); c.roundRect(-44, -25, 88, 50, 25); var g = c.createLinearGradient(0, -25, 0, 25); g.addColorStop(0, '#ffd0ea'); g.addColorStop(0.45, '#f765b4'); g.addColorStop(1, '#c42a80'); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = '#7a1049'; c.stroke(); c.beginPath(); c.roundRect(-30, -19, 50, 7, 3.5); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); [[24, 8, 4], [34, -2, 2.8], [15, 15, 2.6]].forEach(function (p) { ell(c, p[0], p[1], p[2]); c.fillStyle = 'rgba(122,16,73,.3)'; c.fill(); }); face(c, -10, 3, 1.1, m, '#4a0a2e');
        },
        // the swarming form: a long rod wrapped in flagella
        proteus: function (c, m) {
            for (var i = 0; i < 9; i++) { wavy(c, -40 + i * 10, 16, 1.9 - i * 0.09, 25, 3.4, 2.4, '#0b7a4e'); wavy(c, -40 + i * 10, -16, -1.9 + i * 0.09, 23, 3.4, 2.4, '#0b7a4e'); }
            c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(0, -14, 34, 4); c.lineCap = 'round'; c.lineWidth = 38; c.strokeStyle = '#07573a'; c.stroke(); c.lineWidth = 30; c.strokeStyle = '#27c281'; c.stroke(); c.beginPath(); c.moveTo(-32, -2); c.quadraticCurveTo(0, -20, 32, -3); c.lineWidth = 7; c.strokeStyle = 'rgba(210,255,225,.75)'; c.stroke(); face(c, -20, 3, 0.95, m, '#063a26');
        },
        // a short rod deep inside a very thick capsule
        klebsiella: function (c, m) {
            c.beginPath(); c.roundRect(-53, -42, 106, 84, 42); var g = c.createRadialGradient(0, 0, 16, 0, 0, 56); g.addColorStop(0, 'rgba(240,232,255,.35)'); g.addColorStop(0.75, 'rgba(206,190,240,.55)'); g.addColorStop(1, 'rgba(160,140,214,.85)'); c.fillStyle = g; c.fill(); c.lineWidth = 3.4; c.strokeStyle = '#6b56a8'; c.stroke(); shine(c, -28, -30, 14, 4, -0.35);
            c.beginPath(); c.roundRect(-34, -22, 68, 44, 22); g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, '#e3d2ff'); g.addColorStop(0.5, '#8f6fe0'); g.addColorStop(1, '#5a3cb0'); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = '#2f1c70'; c.stroke(); face(c, 0, 2, 1.08, m, '#1f1150');
        },
        // a smooth ball of flat plates
        dengue: function (c, m) {
            ball(c, 0, 0, 43, ['#fff0c9', '#ff9b52', '#d64a1c'], '#7d2208', 4.4); c.save(); ell(c, 0, 0, 41); c.clip(); c.lineWidth = 2.4; c.strokeStyle = 'rgba(125,34,8,.38)'; for (var i = 0; i < 6; i++) { var a = i * TAU / 6 + 0.26; c.beginPath(); c.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); c.lineTo(Math.cos(a + TAU / 6) * 20, Math.sin(a + TAU / 6) * 20); c.moveTo(Math.cos(a) * 20, Math.sin(a) * 20); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.lineTo(Math.cos(a + 0.5) * 44, Math.sin(a + 0.5) * 44); c.stroke(); } c.restore(); shine(c, -17, -26, 11, 6); face(c, 0, 2, 1.35, m, '#4a1203');
        },
        // two halves that face each other like a coffee bean
        meningo: function (c, m) {
            [-1, 1].forEach(function (s) { for (var i = 0; i < 5; i++) { var a = -1 + i * 0.5; c.beginPath(); c.moveTo(s * (20 + Math.cos(a) * 20), Math.sin(a) * 34); c.lineTo(s * (20 + Math.cos(a) * 36), Math.sin(a) * 48); c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = '#8a4a1c'; c.stroke(); } c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(5, -30); c.bezierCurveTo(30, -46, 50, -20, 48, 2); c.bezierCurveTo(48, 26, 26, 44, 5, 30); c.bezierCurveTo(12, 12, 12, -12, 5, -30); c.closePath(); c.fillStyle = grad(c, 26, -2, 40, ['#ffe9c4', '#e8a25a', '#b0652a']); c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#5e2f0c'; c.stroke(); shine(c, 24, -23, 8, 4.4, 0.3); c.restore(); }); face(c, -26, 2, 0.86, m, '#3b1a04'); face(c, 27, 2, 0.86, m, '#3b1a04');
        },
        // a small ball with a pebbled coat
        jev: function (c, m) {
            ball(c, 0, 0, 42, ['#dffbff', '#58c4f5', '#1f73c9'], '#0f3f80', 4.4); c.save(); ell(c, 0, 0, 40); c.clip(); for (var i = 0; i < 26; i++) { var a = i * 2.4, d = 8 * Math.sqrt(i + 1); ell(c, Math.cos(a) * d, Math.sin(a) * d, 3); c.fillStyle = 'rgba(15,63,128,.2)'; c.fill(); } c.restore(); shine(c, -16, -25, 10, 6); face(c, 0, 2, 1.35, m, '#08264f');
        },
    };

    // ─── The team ───
    /** A soft cell edge: k bumps that move with time. */
    function blob(c, r, t, k, amp, sx, sy) { c.beginPath(); for (var i = 0; i <= 80; i++) { var a = i / 80 * TAU, q = r * (1 + amp * Math.sin(a * k + t * 2.1) + amp * 0.7 * Math.sin(a * (k + 2) - t * 1.6)); c.lineTo(Math.cos(a) * q * (sx || 1), Math.sin(a) * q * (sy || 1)); } c.closePath(); }
    var SKIN = [{ a: ['#ffffff', '#fff1d6', '#f6c98f'], line: '#a8612a', core: ['#cdb0ff', '#9a72e6', '#6b45bd'] }, { a: ['#ffffff', '#d6fbe9', '#83d8b4'], line: '#1f7a5c', core: ['#ffc4dd', '#ef7fb0', '#bf4a82'] }];
    /** The macrophage. o: t time, open 0..1 mouth, chew, look {x,y} -1..1, dizzy, skin, vx, vy */
    function macrophage(c, r, o) {
        var k = SKIN[o.skin || 0], sp = Math.min(1, Math.sqrt((o.vx || 0) * (o.vx || 0) + (o.vy || 0) * (o.vy || 0)) / 90), an = Math.atan2(o.vy || 0, o.vx || 0), pulse = o.chew > 0 ? 1 + 0.12 * Math.sin(o.chew * 28) : 1;
        c.save(); c.scale(r / 50, r / 50); ell(c, 0, 46, 38, 9); c.fillStyle = 'rgba(50,30,80,.16)'; c.fill();
        c.save(); c.rotate(an); c.scale(1 + sp * 0.1, 1 - sp * 0.08); c.rotate(-an); c.scale(pulse, 2 - pulse);
        blob(c, 48, o.t || 0, 5, 0.045); c.fillStyle = grad(c, 0, 0, 54, k.a); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = k.line; c.stroke();
        // the kidney-shaped nucleus and the little vesicles of a macrophage
        c.save(); c.translate(19, -19); c.rotate(0.6); c.beginPath(); c.moveTo(-15, 2); c.bezierCurveTo(-19, -16, 17, -18, 17, 1); c.bezierCurveTo(17, 12, 6, 12, 3, 4); c.bezierCurveTo(0, -1, -4, 0, -5, 5); c.bezierCurveTo(-8, 11, -14, 9, -15, 2); c.closePath(); c.fillStyle = grad(c, 0, -2, 20, k.core); c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1; c.restore();
        [[-27, 18, 5], [-14, 32, 4], [29, 15, 5.4], [18, 30, 3.8], [-34, -4, 3.6], [-22, -27, 4]].forEach(function (p, i) { ell(c, p[0], p[1] + Math.sin((o.t || 0) * 2 + i) * 1.3, p[2]); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = k.line + '55'; c.stroke(); });
        shine(c, -22, -31, 12, 5.4);
        var lx = (o.look ? o.look.x : 0) * 3.4, ly = (o.look ? o.look.y : 0) * 3.4, open = o.chew > 0 ? 0.25 + 0.25 * Math.sin(o.chew * 40) : o.open || 0;
        [-13, 13].forEach(function (e) {
            ell(c, e, -8, 9.4, 11); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke();
            if (o.dizzy) { c.beginPath(); c.moveTo(e - 4, -12); c.lineTo(e + 4, -4); c.moveTo(e + 4, -12); c.lineTo(e - 4, -4); c.lineCap = 'round'; c.lineWidth = 3; c.stroke(); return; }
            ell(c, e + lx, -7 + ly, 5.4, 6.3); c.fillStyle = INK; c.fill(); ell(c, e + lx + 2, -9.6 + ly, 2.1); c.fillStyle = '#fff'; c.fill();
        });
        [-27, 27].forEach(function (e) { ell(c, e, 6, 5.4, 3.4); c.fillStyle = 'rgba(255,112,122,.5)'; c.fill(); });
        c.lineCap = c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = INK;
        if (open > 0.05) { ell(c, 0, 17, 13 + open * 6, 4 + open * 14); c.fillStyle = '#8c1f4c'; c.fill(); c.save(); c.clip(); ell(c, 0, 23 + open * 10, 11, 8); c.fillStyle = '#ff7f9b'; c.fill(); c.restore(); ell(c, 0, 17, 13 + open * 6, 4 + open * 14); c.stroke(); }
        else { c.beginPath(); c.arc(0, 8, 9, 0.35, Math.PI - 0.35); c.stroke(); }
        c.restore(); c.restore();
    }
    var TEAM = {
        // plasma cell: an egg shape, the nucleus to one side with its "clock face"
        plasma: function (c, m) { ell(c, 0, 0, 46, 39, -0.25); c.fillStyle = grad(c, 0, 0, 50, ['#eef3ff', '#a9c1ff', '#6b86e8']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#33489f'; c.stroke(); ball(c, 17, -12, 17, ['#e3ccff', '#a273ea', '#6d43bd'], '#4b2a93', 3); for (var i = 0; i < 8; i++) { var a = i * TAU / 8; ell(c, 17 + Math.cos(a) * 11, -12 + Math.sin(a) * 11, 3.3); c.fillStyle = '#5a32a8'; c.fill(); } shine(c, -20, -24, 11, 5); face(c, -10, 7, 1.05, m || 'happy', '#1d2a66'); },
        // neutrophil: a nucleus of several lobes joined by thin strands, fine grains
        neutrophil: function (c, m) { blob(c, 45, 1, 6, 0.03); c.fillStyle = grad(c, 0, 0, 50, ['#ffffff', '#ffe3ea', '#ffaec2']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#a83f63'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#7a4bc4'; c.beginPath(); c.moveTo(-22, -20); c.lineTo(0, -29); c.lineTo(23, -19); c.stroke(); [[-22, -20, 11], [0, -28, 11.5], [23, -18, 11]].forEach(function (p) { ball(c, p[0], p[1], p[2], ['#dcc3ff', '#a57bea', '#7a4bc4'], '#5b34a1', 2.4); }); for (var i = 0; i < 16; i++) { var a = i * 2.4, d = 17 + i % 4 * 6; ell(c, Math.cos(a) * d, 8 + Math.sin(a) * d * 0.8, 1.9); c.fillStyle = 'rgba(214,78,126,.55)'; c.fill(); } face(c, 0, 8, 1.2, m || 'happy', '#4d1538'); },
        antibody: function (c) { c.lineCap = 'round'; function y() { c.beginPath(); c.moveTo(0, 44); c.lineTo(0, 4); c.moveTo(-3, 2); c.lineTo(-27, -34); c.moveTo(3, 2); c.lineTo(27, -34); } y(); c.lineWidth = 25; c.strokeStyle = '#a15a00'; c.stroke(); y(); c.lineWidth = 14; c.strokeStyle = '#ffc52e'; c.stroke(); c.beginPath(); c.moveTo(-20, 0); c.lineTo(-41, -28); c.moveTo(20, 0); c.lineTo(41, -28); c.lineWidth = 13; c.strokeStyle = '#a15a00'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#fff0a8'; c.stroke(); },
        glu: function (c) { ell(c, 0, 0, 44); c.fillStyle = grad(c, 0, 0, 48, ['#ffffff', '#ffe0e8', '#ff9db5']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#a02548'; c.stroke(); c.save(); c.scale(0.62, 0.62); TEAM.life(c); c.restore(); },
        life: function (c) { c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-52, 6, -42, -38, -18, -36); c.bezierCurveTo(-6, -35, 0, -24, 0, -20); c.bezierCurveTo(0, -24, 6, -35, 18, -36); c.bezierCurveTo(42, -38, 52, 6, 0, 40); c.closePath(); c.fillStyle = grad(c, 0, 0, 48, ['#ffc9d2', '#ff5f7d', '#d92a50']); c.fill(); c.lineWidth = 6; c.strokeStyle = '#7f1233'; c.stroke(); shine(c, -19, -20, 9, 6); },
        shield: function (c) { ball(c, 0, 0, 44, ['rgba(255,255,255,.95)', 'rgba(150,230,255,.75)', 'rgba(40,150,225,.85)'], '#0f5f9c', 6); shine(c, -15, -22, 12, 7); c.beginPath(); c.arc(0, 0, 31, 0.4, 1.5); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); },
        igg: function (c) { TEAM.antibody(c); },
        iga: function (c) { [-1, 1].forEach(function (s) { c.save(); c.translate(0, s * 21); c.scale(0.6, 0.6 * -s); if (s > 0) c.scale(1, 1); c.translate(0, -8); TEAM.antibody(c); c.restore(); }); ball(c, 0, 0, 8, ['#fff', '#7be0c8', '#1f9c80'], '#0f6b57', 3); },
        igm: function (c) { for (var i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5); c.translate(0, -27); c.scale(0.45, 0.45); TEAM.antibody(c); c.restore(); } ball(c, 0, 0, 12, ['#fff', '#7be0c8', '#1f9c80'], '#0f6b57', 3); },
        jump: function (c) { c.lineCap = c.lineJoin = 'round'; [['#1b3f86', 22], ['#fff', 12]].forEach(function (s) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(-26, 2); c.lineTo(0, -26); c.lineTo(26, 2); c.moveTo(-26, 32); c.lineTo(0, 4); c.lineTo(26, 32); c.stroke(); }); },
        bubble: function (c) { ball(c, 0, 0, 42, ['#fff', '#ff9df0', '#b52bc9'], '#5e0f73', 8); shine(c, -14, -18, 12, 8); },
        stone: function (c) { c.beginPath(); [[-38, 6], [-24, -32], [8, -42], [38, -18], [40, 18], [12, 40], [-24, 34]].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.closePath(); c.fillStyle = grad(c, 0, 0, 46, ['#fffdf0', '#e3d3a4', '#a88b52']); c.fill(); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = '#5c4518'; c.stroke(); c.beginPath(); c.moveTo(-24, -32); c.lineTo(-4, -6); c.lineTo(38, -18); c.moveTo(-4, -6); c.lineTo(12, 40); c.lineWidth = 3.4; c.strokeStyle = 'rgba(92,69,24,.55)'; c.stroke(); },
    };
    function web(c, r, w) { c.lineWidth = w; for (var i = 0; i < 8; i++) { var a = i * TAU / 8 + 0.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } [0.36, 0.68, 1].forEach(function (q) { c.beginPath(); for (var i = 0; i <= 8; i++) { var a = i * TAU / 8 + 0.2, b = a - TAU / 16; if (i) c.quadraticCurveTo(Math.cos(b) * r * q * 0.8, Math.sin(b) * r * q * 0.8, Math.cos(a) * r * q, Math.sin(a) * r * q); else c.moveTo(Math.cos(a) * r * q, Math.sin(a) * r * q); } c.stroke(); }); }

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



    // ─── Chip and little Đậu, running (the pose of docs/brand/chip-fox, redrawn in parts so every limb moves) ───
    var FUR = [{ a: '#F97316', b: '#FFF7ED', scarf: '#2563EB' }, { a: '#EA580C', b: '#FFF7ED', scarf: '#14B8A6', hat: true }], LINE = '#1E1B4B', heads = {};
    /**
     * What the player's Chip wears (G9K.chip(), docs/nghiep-vu/138 B). Hats, glasses and the backpack are the Garage's own pictures,
     * in the same 200-unit space as this head; scarves and the parka are drawn here, because they move. null: Chip as always.
     */
    var worn = null, WIDE = [0, -4, 204, 160], HEAD = [30, 0, 140, 136], NECK = { 'scarf-winter': { scarf: '#DC2626', trim: '#fff', dash: [8, 7] }, 'scarf-voyage': { scarf: '#4338CA', trim: '#FBBF24' }, parka: { scarf: '#FFF7ED', coat: '#0D9488' } };
    function wear(look, done) {
        var it = look && look.items || {}, next = { neck: NECK[it.neck] || {} }, wait = 1;
        function ready() { if (--wait) return; worn = next.head || next.face || next.back || next.neck.scarf ? next : null; heads = {}; if (done) done(); }
        function get(slot, id) {
            if (typeof id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(id)) return; wait++;
            var i = new Image(); i.onload = function () { next[slot] = i; ready(); }; i.onerror = ready; i.src = '/brand/chip-items/' + id + '.svg'; // one that does not come is simply not worn
        }
        get('head', it.head); get('face', it.face); get('back', it.back); if (it.back === 'backpack') get('strap', 'backpack-strap'); ready();
    }
    function item(c, img, dx) { if (img) c.drawImage(img, 6 + (dx || 0), 0, 196, 206); }
    function path(c, d, fill, w, line) { var p = path.kept[d] || (path.kept[d] = new Path2D(d)); if (fill) { c.fillStyle = fill; c.fill(p); } if (w) { c.lineWidth = w; c.strokeStyle = line || LINE; c.stroke(p); } } path.kept = {};
    /** The head looks to the right: eyes, nose and cheeks move over, the far side gets narrower. mood: '', 'blink', 'ouch', 'glad' */
    function head(c, k, mood) {
        var f = FUR[k]; c.lineJoin = c.lineCap = 'round';
        path(c, 'M50 70Q46 40 42 10Q67.3 27.6 88 42Z', f.a, 5); path(c, 'M54.5 60.8Q52.8 45.1 51 29.3Q63.2 37.4 75.4 45.4Z', f.b); path(c, 'M44.9 31.6Q43.4 20.8 42 10Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z', '#7C2D12', 5); path(c, 'M150 70Q154 40 158 10Q132.7 27.6 112 42Z', f.a, 5); path(c, 'M145.5 60.8Q147.3 45.1 149 29.3Q136.8 37.4 124.6 45.4Z', f.b); path(c, 'M155.1 31.6Q156.6 20.8 158 10Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z', '#7C2D12', 5);
        path(c, 'M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z', f.a); path(c, 'M62 104C72 90 92 88 112 101C128 90 146 91 153 102C150 112 151 115 160 118C144 125 123 129 100 129C77 129 58 126 44 119C54 116 58 112 62 104Z', f.b); path(c, 'M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z', null, 5);
        if (f.hat) { path(c, 'M58 54Q58 10 100 8Q142 10 142 54Z', '#14B8A6', 5); c.beginPath(); c.roundRect(52, 43, 96, 15, 7); c.fillStyle = '#5ee0cd'; c.fill(); c.lineWidth = 5; c.strokeStyle = LINE; c.stroke(); } else { ell(c, 91, 60, 6.5, 4, -0.24); c.fillStyle = f.b; c.fill(); ell(c, 133, 60, 6, 4, 0.24); c.fill(); }
        [[91, 82], [133, 82]].forEach(function (e) {
            c.strokeStyle = LINE; if (mood === 'blink' || mood === 'glad') { c.beginPath(); c.arc(e[0], e[1] + (mood === 'glad' ? 4 : -2), 8, mood === 'glad' ? Math.PI + 0.2 : 0.2, mood === 'glad' ? -0.2 : Math.PI - 0.2); c.lineWidth = 5; c.stroke(); return; } if (mood === 'ouch') { c.beginPath(); c.moveTo(e[0] - 7, e[1] - 7); c.lineTo(e[0] + 6, e[1]); c.lineTo(e[0] - 7, e[1] + 7); c.lineWidth = 5; c.stroke(); return; }
            ell(c, e[0], e[1], 9.5, 12.5); c.fillStyle = LINE; c.fill(); c.fillStyle = '#FBBF24'; star4(c, e[0] + 3, e[1] - 4, 6); ell(c, e[0] - 3, e[1] + 5, 2.4); c.fillStyle = '#fff'; c.fill();
        });
        ell(c, 74, 101, 8, 5); c.fillStyle = 'rgba(251,113,133,.85)'; c.fill(); ell(c, 149, 99, 6, 4.6); c.fill(); path(c, 'M106 96Q113 92 120 96Q117 102 113 103Q109 102 106 96Z', LINE); c.beginPath(); if (mood === 'glad') { c.moveTo(103, 106); c.quadraticCurveTo(113, 121, 123, 106); c.closePath(); c.fillStyle = '#b3263f'; c.fill(); } else { c.moveTo(104, 105); c.quadraticCurveTo(108.5, 111, 113, 105); c.quadraticCurveTo(117.5, 111, 122, 105); } c.lineWidth = 3.6; c.strokeStyle = LINE; c.stroke();
        if (k === 0 && worn) { item(c, worn.face, 12); item(c, worn.head); } // the eyes look 12 units to the right here
    }
    function star4(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.28, y - r * 0.28, x + r, y); c.quadraticCurveTo(x + r * 0.28, y + r * 0.28, x, y + r); c.quadraticCurveTo(x - r * 0.28, y + r * 0.28, x - r, y); c.quadraticCurveTo(x - r * 0.28, y - r * 0.28, x, y - r); c.fill(); }
    /** A helmet or a headband's knot reaches past the bare head. */
    function headBox(k) { return k === 0 && worn && (worn.head || worn.face) ? WIDE : HEAD; }
    function headPic(k, mood, px) { var q = Math.ceil(px / 6) * 6, key = k + mood + q; if (heads[key]) return heads[key]; var n = document.createElement('canvas'), b = headBox(k); n.width = Math.ceil(b[2] * q / 100); n.height = Math.ceil(b[3] * q / 100); var c = n.getContext('2d'); c.scale(q / 100, q / 100); c.translate(-b[0], -b[1]); head(c, k, mood); return (heads[key] = n); }
    /**
     * One runner; (0,0) is between the feet, u is a tile. o: dir, run (distance), vx, vy, ground, aim (radians), kick 0..1, mood, t, dpr, still.
     * Drawn 1.95 tiles tall with the ears.
     */
    function runner(c, u, o) {
        var f = FUR[o.id || 0], w = o.id ? null : worn, scarf = w && w.neck.scarf || f.scarf, coat = w && w.neck.coat, k = u * 1.95 / 190, ph = o.run * 2.35, go = Math.min(1, Math.abs(o.vx) / 4), air = !o.ground, t = o.t || 0, bob = air || !go ? 0 : Math.abs(Math.sin(ph)) * 7 * go, idle = !go && !air ? Math.sin(t * 3.2) * 1.6 : 0, lean = (air ? 0.06 : 0.13) * go, sw = Math.sin(ph) * go, kick = (o.kick || 0) * 9;
        c.save(); c.scale(k * o.dir, k); c.translate(-100, -198); c.lineJoin = c.lineCap = 'round';
        function limb(x, y, a, len, fill, hand, bend) { var mx = x + Math.sin(a) * len * 0.55, my = y + Math.cos(a) * len * 0.55, b = a - (bend || 0), ex = mx + Math.sin(b) * len * 0.5, ey = my + Math.cos(b) * len * 0.5; [[LINE, 23], [fill, 14.5]].forEach(function (s) { c.beginPath(); c.moveTo(x, y); c.lineTo(mx, my); c.lineTo(ex, ey); c.lineWidth = s[1]; c.strokeStyle = s[0]; c.stroke(); }); if (hand) { ell(c, ex + (hand === 2 ? 4 : 0), ey + 2, hand === 2 ? 12.5 : 9, hand === 2 ? 8.6 : 9); c.fillStyle = '#7C2D12'; c.fill(); c.lineWidth = 4.4; c.strokeStyle = LINE; c.stroke(); } }
        var la = air ? (o.vy > 0 ? 0.75 : 0.2) : sw * 1.05, lb = air ? (o.vy > 0 ? -0.55 : -0.5) : -sw * 1.05;
        c.translate(0, -bob); c.translate(100, 170); c.rotate(lean); c.translate(-100, -170);
        // tail behind
        c.save(); c.translate(76, 168); c.rotate((air ? (o.vy > 0 ? 0.3 : -0.35) : 0) + Math.sin(t * 5 + ph) * 0.1); c.scale(-1, 1); path(c, 'M-4 6C28 16 64 -4 64 -42C64 -60 54 -72 44 -70C36 -68 36 -58 40 -48C44 -28 28 -10 0 -8Z', f.a, 5); path(c, 'M64 -42C64 -60 54 -72 44 -70C36 -68 36 -58 40 -48C46 -50 54 -50 64 -42Z', f.b, 5); c.restore();
        var st = air ? 6 : 12 - go * 8; limb(98 - st, 168, lb, 32, shade(f.a), 2, air ? -0.9 : lb < 0 ? 0 : -0.5 * go); limb(84, 142 + idle * 0.5, 0.35 - sw * 0.7, 26, shade(coat || f.a), 1, -0.7); if (w) { c.save(); c.translate(0, idle * 0.6); item(c, w.back); c.restore(); }
        ell(c, 100, 155 + idle * 0.6, 32, 29); c.fillStyle = coat || f.a; c.fill(); c.lineWidth = 5; c.strokeStyle = LINE; c.stroke(); if (coat) { c.beginPath(); c.moveTo(112, 132); c.quadraticCurveTo(122, 158, 112, 180); c.lineWidth = 3.4; c.stroke(); } else { ell(c, 109, 161 + idle * 0.6, 18, 19); c.fillStyle = f.b; c.fill(); }
        if (w) { c.save(); c.translate(0, idle * 0.6); item(c, w.strap); c.restore(); }
        limb(102 + st, 169, la, 32, f.a, 2, air ? -0.9 : la < 0 ? 0 : -0.5 * go);
        // scarf: two ends that fly behind
        c.save(); c.translate(70, 132 + idle); if (!coat) [0, 1].forEach(function (i) { var w = Math.sin(t * 11 + i * 1.6) * (3 + go * 5), a = go * 16 + (air ? o.vy * 0.9 : 0); c.beginPath(); c.moveTo(6, -4 + i * 5); c.quadraticCurveTo(-16, 2 + i * 7 - a * 0.4 + w, -34 - go * 8, 16 + i * 9 - a - w); c.lineTo(-31 - go * 8, 27 + i * 9 - a - w); c.quadraticCurveTo(-12, 13 + i * 7 - a * 0.3 + w, 8, 8 + i * 5); c.closePath(); c.fillStyle = i ? scarf : shade(scarf); c.fill(); c.lineWidth = 4.4; c.strokeStyle = LINE; c.stroke(); }); c.restore();
        path(c, 'M62 122Q100 142 140 122L142 135Q100 154 60 135Z', scarf, 5); if (w && w.neck.trim) { c.save(); if (w.neck.dash) c.setLineDash(w.neck.dash); path(c, 'M63 129Q100 148 140 129', null, 3.4, w.neck.trim); c.restore(); } c.fillStyle = '#FBBF24'; star4(c, 118, 138, 8);
        // head
        var px = 100 * k * (o.dpr || 1), pic = headPic(o.id || 0, o.mood || '', Math.max(18, px)); c.save(); c.translate(100, 128); c.rotate(-lean * 0.8 - (air ? o.vy * 0.006 : 0)); c.translate(-100, -128 + idle - bob * 0.12); var hb = headBox(o.id || 0); c.drawImage(pic, hb[0], hb[1], hb[2], hb[3]); c.restore();
        // the launcher: a toy tube with a Y-shaped mouth, turned to its target
        c.save(); c.translate(122, 150 + idle); c.rotate(-o.aim || 0); c.translate(-kick, 0); c.beginPath(); c.roundRect(-14, -10, 46, 20, 9); c.fillStyle = '#5fe3d0'; c.fill(); c.lineWidth = 5; c.strokeStyle = LINE; c.stroke(); c.beginPath(); c.roundRect(-8, -6, 30, 5, 2.5); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); [[LINE, 17], ['#ffc52e', 8]].forEach(function (s) { c.beginPath(); c.moveTo(34, 0); c.lineTo(40, 0); c.lineTo(52, -11); c.moveTo(40, 0); c.lineTo(52, 11); c.lineWidth = s[1]; c.strokeStyle = s[0]; c.stroke(); }); [[LINE, 21], [coat || f.a, 13]].forEach(function (s) { c.beginPath(); c.moveTo(-18, -4); c.lineTo(-2, 9); c.lineWidth = s[1]; c.strokeStyle = s[0]; c.stroke(); }); ell(c, 1, 10, 8.4); c.fillStyle = '#7C2D12'; c.fill(); c.lineWidth = 4.4; c.strokeStyle = LINE; c.stroke(); c.restore();
        c.restore();
    }
    function shade(hex) { var n = parseInt(hex.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(v * 0.8); }).join(',') + ')'; }

    // ─── Six places. sky: far light; far, mid: things in the distance; top, side, deep, line: the tissue; pit: what lies in the gaps ───
    var LAND = {
        lungs: { sky: ['#3f8fd6', '#9bd6f7', '#fbe3ea'], far: 'rgb(255,255,255)', mid: ['#f5a9c0', '#d9728f'], top: ['#ffd3de', '#ff9ab4'], side: '#e8688c', deep: '#7c2450', line: '#7a1f46', pit: ['rgba(224,247,255,.95)', '#5fb4de'], plat: ['#fff3f6', '#ffb3c6'] },
        stomach: { sky: ['#b4472a', '#f59a56', '#ffe2a0'], far: 'rgb(255,240,190)', mid: ['#f0884f', '#c9552c'], top: ['#ffe0b0', '#ffb36b'], side: '#ee8145', deep: '#7c2a12', line: '#7a2a0e', pit: ['#f2ff8f', '#9cc91a'], plat: ['#fff6dc', '#ffcb86'] },
        kidneys: { sky: ['#0d5f73', '#35a8a6', '#c9f4d6'], far: 'rgb(220,255,240)', mid: ['#2f9f9a', '#16737a'], top: ['#ffd8c9', '#f79b86'], side: '#dd6a60', deep: '#641f3a', line: '#631b30', pit: ['#fff2a6', '#e9b83c'], plat: ['#fff2ea', '#ffb8a2'] },
        liver: { sky: ['#4d1d3c', '#b2553f', '#ffd08a'], far: 'rgb(255,214,150)', mid: ['#a34a3a', '#742c30'], top: ['#f7c39a', '#d98256'], side: '#b45a3c', deep: '#451527', line: '#43131c', pit: ['#d3f56a', '#5f9e1c'], plat: ['#ffe9cf', '#eda873'] },
        heart: { sky: ['#6d1038', '#d63d62', '#ffc0a8'], far: 'rgb(255,200,190)', mid: ['#c23558', '#8c1b42'], top: ['#ffc2c2', '#ff7f8c'], side: '#dd4763', deep: '#570b2c', line: '#560a28', pit: ['#ffe6a0', '#f0a83c'], plat: ['#ff9c98', '#e2444f'] },
        brain: { sky: ['#1b1650', '#5b3fb0', '#f0a5d8'], far: 'rgb(210,190,255)', mid: ['#7d57cc', '#4a319a'], top: ['#ecd3ff', '#b993f2'], side: '#8d63d6', deep: '#2b1766', line: '#291360', pit: ['#6b7cff', '#2a1f86'], plat: ['#f6ecff', '#cdb0fa'] },
    };
    /** Shapes that stand in the distance, one tile of picture w wide, h high; drawn twice at the seam. near: 0 far, 1 nearer */
    function backdrop(id, w, h, u, near) {
        var n = document.createElement('canvas'), L = LAND[id]; n.width = Math.ceil(w); n.height = Math.ceil(h); var c = n.getContext('2d'), i, base = h; c.lineCap = c.lineJoin = 'round';
        function twice(x, r, f) { [-w, 0, w].forEach(function (d) { if (x + d + r > 0 && x + d - r < w) { c.save(); c.translate(x + d, 0); f(); c.restore(); } }); }
        function fillOf(y0, y1) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, L.mid[0]); g.addColorStop(1, L.mid[1]); return near ? g : L.far; }
        var count = near ? 5 : 6, f0 = fillOf(h * 0.35, h);
        for (i = 0; i < count; i++) twiceShape(i);
        function twiceShape(i) {
            var x = (i + 0.5 + (i * 0.37 % 0.4)) * w / count, tall = h * ((near ? 0.34 : 0.55) + (i * 0.41 % 1) * 0.22), y = base - tall, r = u * (near ? 1.5 : id === 'brain' ? 1.15 : id === 'liver' ? 1.35 : 2.2);
            if (id === 'lungs') twice(x, r * 2.4, function () { // bunches of air sacs on their stalks
                c.fillStyle = f0; c.strokeStyle = f0; c.lineWidth = r * 0.42; c.beginPath(); c.moveTo(0, base); c.quadraticCurveTo(r * 0.4, base - tall * 0.5, 0, y); c.stroke(); [[0, -0.2, 1], [-0.95, 0.35, 0.8], [0.95, 0.3, 0.82], [-0.55, 1.1, 0.72], [0.6, 1.1, 0.75], [0, 0.6, 0.8]].forEach(function (p) { ell(c, p[0] * r, y + p[1] * r, p[2] * r * 0.82); c.fillStyle = f0; c.fill(); if (near) { c.lineWidth = u * 0.06; c.strokeStyle = 'rgba(122,31,70,.35)'; c.stroke(); ell(c, p[0] * r - r * 0.24, y + p[1] * r - r * 0.28, r * 0.2, r * 0.12, -0.6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); } }); });
            else if (id === 'stomach') twice(x, r * 2.4, function () { // soft folds of the wall
                c.beginPath(); c.moveTo(-r * 1.9, base); c.bezierCurveTo(-r * 1.7, y + tall * 0.3, -r * 1.1, y, 0, y); c.bezierCurveTo(r * 1.1, y, r * 1.7, y + tall * 0.3, r * 1.9, base); c.closePath(); c.fillStyle = f0; c.fill(); if (near) { c.lineWidth = u * 0.07; c.strokeStyle = 'rgba(122,42,14,.35)'; c.stroke(); c.beginPath(); c.moveTo(-r * 0.7, y + r * 0.5); c.quadraticCurveTo(-r * 1.1, y + r * 1.1, -r * 1.15, y + r * 2); c.lineWidth = u * 0.16; c.strokeStyle = 'rgba(255,240,200,.35)'; c.stroke(); } });
            else if (id === 'kidneys') twice(x, r * 2.2, function () { // looping tubules
                [[near ? 'rgba(6,60,66,.45)' : 'transparent', r * 0.72], [f0, r * 0.56], [near ? 'rgba(220,255,244,.3)' : 'transparent', r * 0.12]].forEach(function (s, j) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(-r * 0.9 - (j === 2 ? r * 0.12 : 0), base); c.lineTo(-r * 0.9 - (j === 2 ? r * 0.12 : 0), y + r); c.arc(-r * 0.35, y + r * 0.9, r * 0.55, Math.PI, 0); c.lineTo(r * 0.2, base - tall * 0.35); c.arc(r * 0.75, base - tall * 0.35, r * 0.55, Math.PI, 0, true); c.lineTo(r * 1.3, y + r * 0.2); c.stroke(); }); if (near) { ball(c, r * 1.3, y, r * 0.62, ['#c9fff0', '#48bdb0', '#1b7f83'], 'rgba(6,60,66,.5)', u * 0.06); } });
            else if (id === 'liver') { for (var row = 0; row < 5; row++) twice(x + (row % 2) * r * 1.5, r * 2, (function (row) { return function () { var cy = base - r * 0.6 - row * r * 1.45, j; if (cy < y - r) return; c.beginPath(); for (j = 0; j < 6; j++) c.lineTo(Math.cos(j * TAU / 6 + 0.52) * r * 0.92, cy + Math.sin(j * TAU / 6 + 0.52) * r * 0.92); c.closePath(); c.fillStyle = f0; c.fill(); if (near) { c.lineWidth = u * 0.09; c.strokeStyle = 'rgba(67,19,28,.4)'; c.stroke(); for (j = 0; j < 6; j++) { c.beginPath(); c.moveTo(Math.cos(j * TAU / 6) * r * 0.26, cy + Math.sin(j * TAU / 6) * r * 0.26); c.lineTo(Math.cos(j * TAU / 6) * r * 0.62, cy + Math.sin(j * TAU / 6) * r * 0.62); c.lineWidth = u * 0.07; c.strokeStyle = 'rgba(255,214,150,.28)'; c.stroke(); } ell(c, 0, cy, r * 0.17); c.fillStyle = 'rgba(255,190,150,.55)'; c.fill(); } }; })(row)); }
            else if (id === 'heart') twice(x, r * 2.6, function () { // muscle strands that branch
                [[near ? 'rgba(86,10,40,.4)' : 'transparent', 0.98], [f0, 0.8]].forEach(function (s) { c.strokeStyle = s[0]; c.lineWidth = r * s[1]; c.beginPath(); c.moveTo(-r * 0.5, base); c.bezierCurveTo(-r * 0.2, base - tall * 0.4, r * 0.7, base - tall * 0.6, r * 0.2, y - h * 0.2); c.moveTo(r * 0.2, base - tall * 0.52); c.bezierCurveTo(-r * 0.5, base - tall * 0.8, -r * 0.9, y, -r * 1.2, y - h * 0.3); c.stroke(); }); if (near) { c.lineWidth = u * 0.06; c.strokeStyle = 'rgba(255,205,200,.35)'; for (var j = 1; j < 9; j++) { var q = base - tall * 0.09 * j; c.beginPath(); c.moveTo(-r * 0.3 + j * r * 0.05, q); c.lineTo(r * 0.14 + j * r * 0.05, q - r * 0.1); c.stroke(); } } });
            else twice(x, r * 3, function () { // nerve cells with their branches
                c.strokeStyle = f0; for (var j = 0; j < 7; j++) { var a = j * TAU / 7 + i, len = r * (1.5 + (j * 0.43 % 1) * 1); c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(Math.cos(a) * len * 0.6 + r * 0.2, y + Math.sin(a) * len * 0.6 - r * 0.2, Math.cos(a) * len, y + Math.sin(a) * len); c.stroke(); c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(Math.cos(a) * len, y + Math.sin(a) * len); c.lineTo(Math.cos(a + 0.35) * len * 1.35, y + Math.sin(a + 0.35) * len * 1.35); c.moveTo(Math.cos(a) * len, y + Math.sin(a) * len); c.lineTo(Math.cos(a - 0.3) * len * 1.3, y + Math.sin(a - 0.3) * len * 1.3); c.stroke(); } c.lineWidth = r * 0.34; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(r * 0.6, y + tall * 0.5, 0, base); c.stroke(); ell(c, 0, y, r * 0.66, r * 0.6); c.fillStyle = f0; c.fill(); if (near) { ell(c, 0, y, r * 0.27); c.fillStyle = 'rgba(255,214,250,.75)'; c.fill(); } });
        }
        if (near) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.34; c.fillStyle = id === 'brain' ? L.sky[1] : L.sky[2]; c.fillRect(0, 0, w, h); } // haze: what is far away is paler
        return n;
    }
    /** A piece of the ground, `n` tiles from column x0. The picture reaches from 4 tiles above zero to `deep` tiles below. */
    var UP = 4;
    function ground(id, cols, x0, n, u, deep) {
        var k = document.createElement('canvas'), L = LAND[id], o = u * 0.6, H = (UP + deep) * u; k.width = Math.ceil(n * u + 2 * o); k.height = Math.ceil(H); var c = k.getContext('2d'), i, x; c.translate(o, UP * u); c.lineJoin = c.lineCap = 'round';
        function at(q) { var v = cols[q]; return v === undefined ? (q < 0 ? cols[0] : null) : v; }
        function outline(open, up) { // runs of ground with the same or another height, corners rounded; `up` lifts the line
            var q = x0 - 2; c.beginPath(); while (q < x0 + n + 2) { if (at(q) === null) { q++; continue; } var s = q; while (q < x0 + n + 2 && at(q) !== null) q++; var a = (s - x0) * u, b = (q - x0) * u, r = u * 0.34, cut = at(s - 1) === null; if (s === x0 - 2) cut = false; var endCut = at(q) === null && q < x0 + n + 2; c.moveTo(a - (cut ? 0 : u), deep * u + u); c.lineTo(a - (cut ? 0 : u), -at(s) * u - up + (cut ? r : 0)); if (cut) c.quadraticCurveTo(a, -at(s) * u - up, a + r, -at(s) * u - up); for (var j = s + 1; j < q; j++) if (at(j) !== at(j - 1)) { var xx = (j - x0) * u, y1 = -at(j - 1) * u - up, y2 = -at(j) * u - up, z = Math.min(r, Math.abs(y2 - y1) / 2), d = Math.sign(y2 - y1); if (d < 0) { c.lineTo(xx, y1); c.lineTo(xx, y2 + z); c.quadraticCurveTo(xx, y2, xx + z, y2); } else { c.lineTo(xx - z, y1); c.quadraticCurveTo(xx, y1, xx, y1 + z); c.lineTo(xx, y2); } } c.lineTo(b + (endCut ? -r : u), -at(q - 1) * u - up); if (endCut) c.quadraticCurveTo(b, -at(q - 1) * u - up, b, -at(q - 1) * u - up + r); c.lineTo(b + (endCut ? 0 : u), deep * u + u); if (!open) c.closePath(); }
        }
        outline(false, 0); var g = c.createLinearGradient(0, -2 * u, 0, Math.min(deep, 5) * u); g.addColorStop(0, L.side); g.addColorStop(0.45, L.side); g.addColorStop(1, L.deep); c.fillStyle = g; c.fill(); c.save(); c.clip();
        // the cells of the tissue, larger and darker with depth
        for (i = -2; i <= n + 1; i++) { var h = at(x0 + i); if (h === null || h > 6) continue; for (var row = 0; row < Math.min(7, deep + h); row++) { var s = (x0 + i) * 7 + row * 13, cx = (i + 0.5 + (row % 2) * 0.5) * u, cy = -h * u + (row + 1.02) * u * 0.95; c.globalAlpha = Math.max(0.1, 0.5 - row * 0.07); cell(c, id, cx, cy, u * (0.43 + (s * 0.17 % 0.06)), L, s); } } c.globalAlpha = 1;
        // the soft top layer, lit from above
        outline(true, 0); c.lineWidth = u * 0.72; c.strokeStyle = L.top[1]; c.stroke(); outline(true, 0); c.lineWidth = u * 0.4; c.strokeStyle = L.top[0]; c.stroke(); outline(true, -u * 0.07); c.lineWidth = u * 0.07; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); c.restore();
        outline(true, 0); c.lineWidth = u * 0.09; c.strokeStyle = L.line; c.stroke();
        for (i = 0; i < n; i++) { h = at(x0 + i); if (h !== null && h < 7) tuft(c, id, (i + 0.5) * u, -h * u, u, L, x0 + i); }
        k.off = o; return k;
    }
    function cell(c, id, x, y, r, L, s) {
        c.lineWidth = r * 0.12; c.strokeStyle = 'rgba(255,255,255,.4)'; c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath();
        if (id === 'liver') { for (var i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * TAU / 6 + 0.52) * r * 1.05, y + Math.sin(i * TAU / 6 + 0.52) * r * 1.05); c.closePath(); } else if (id === 'heart') c.roundRect(x - r * 1.05, y - r * 0.62, r * 2.1, r * 1.24, r * 0.4); else if (id === 'kidneys' || id === 'stomach') c.roundRect(x - r * 0.95, y - r * 0.95, r * 1.9, r * 1.9, r * 0.5); else c.ellipse(x, y, r, r * 0.92, s, 0, TAU);
        c.fill(); c.stroke(); ell(c, x + (s % 3 - 1) * r * 0.16, y + r * 0.08, r * 0.34, r * 0.3); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill();
    }
    /** What grows on the surface; kept low so nothing to jump on is hidden. */
    function tuft(c, id, x, y, u, L, n) {
        var i, q = n * 0.618 % 1; c.lineCap = 'round'; if (id === 'lungs' && n % 3) { for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * u * 0.17, y); c.quadraticCurveTo(x + i * u * 0.17, y - u * 0.15, x + i * u * 0.17 + u * 0.09, y - u * (0.2 + (i + n) % 2 * 0.05)); c.lineWidth = u * 0.075; c.strokeStyle = L.line; c.stroke(); c.lineWidth = u * 0.035; c.strokeStyle = L.top[0]; c.stroke(); } }
        else if (id === 'stomach' && n % 2) { [-0.24, 0.16].forEach(function (d, j) { var h = u * (0.3 + (q + j * 0.3) % 1 * 0.16); c.beginPath(); c.moveTo(x + d * u - u * 0.12, y + 2); c.lineTo(x + d * u - u * 0.12, y - h); c.arc(x + d * u, y - h, u * 0.12, Math.PI, 0); c.lineTo(x + d * u + u * 0.12, y + 2); c.fillStyle = L.top[1]; c.fill(); c.lineWidth = u * 0.06; c.strokeStyle = L.line; c.stroke(); }); }
        else if (id === 'brain' && n % 4 === 1) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - u * 0.1, y - u * 0.3, x + u * 0.12, y - u * 0.5); c.moveTo(x, y - u * 0.2); c.lineTo(x - u * 0.22, y - u * 0.42); c.lineWidth = u * 0.1; c.strokeStyle = L.line; c.stroke(); c.lineWidth = u * 0.045; c.strokeStyle = '#ffd6fb'; c.stroke(); ell(c, x + u * 0.12, y - u * 0.52, u * 0.08); c.fillStyle = '#fff3a8'; c.fill(); ell(c, x - u * 0.22, y - u * 0.44, u * 0.06); c.fill(); }
        else if ((id === 'kidneys' || id === 'heart' || id === 'liver') && n % 3 === 1) { ell(c, x, y - u * 0.02, u * (0.2 + q * 0.12), u * 0.13); c.fillStyle = L.top[0]; c.fill(); c.lineWidth = u * 0.06; c.strokeStyle = L.line; c.stroke(); }
    }
    /** One platform, its top at y 0, from x 0 to w tiles. */
    function plat(c, id, w, u, o) {
        var L = LAND[id], h = u * 0.5, W = w * u, g; c.lineJoin = 'round';
        if (id === 'heart') { // a red cell, seen from its side: thick rim, thin middle
            c.beginPath(); c.moveTo(u * 0.3, 0); c.quadraticCurveTo(W / 2, u * 0.05, W - u * 0.3, 0); c.bezierCurveTo(W + u * 0.12, 0, W + u * 0.12, h * 1.3, W - u * 0.3, h * 1.3); c.quadraticCurveTo(W / 2, h * 0.95, u * 0.3, h * 1.3); c.bezierCurveTo(-u * 0.12, h * 1.3, -u * 0.12, 0, u * 0.3, 0); c.closePath(); g = c.createLinearGradient(0, 0, 0, h * 1.3); g.addColorStop(0, '#ff8f86'); g.addColorStop(0.5, '#e8414c'); g.addColorStop(1, '#a3152f'); c.fillStyle = g; c.fill(); c.lineWidth = u * 0.09; c.strokeStyle = L.line; c.stroke(); c.beginPath(); c.moveTo(u * 0.34, u * 0.13); c.quadraticCurveTo(W / 2, u * 0.18, W - u * 0.5, u * 0.13); c.lineWidth = u * 0.09; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,225,215,.8)'; c.stroke(); return;
        }
        c.beginPath(); c.roundRect(0, 0, W, h, [u * 0.18, u * 0.18, u * 0.3, u * 0.3]); g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, L.plat[0]); g.addColorStop(0.4, L.plat[1]); g.addColorStop(1, L.side); c.fillStyle = g; c.fill(); c.lineWidth = u * 0.09; c.strokeStyle = L.line; c.stroke();
        c.beginPath(); c.moveTo(u * 0.2, u * 0.12); c.lineTo(W - u * 0.3, u * 0.12); c.lineWidth = u * 0.07; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); for (var i = 0; i < w; i++) { ell(c, (i + 0.5) * u, u * 0.31, u * 0.12, u * 0.09); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); }
        if (o && o.nerve) { c.beginPath(); c.roundRect(-u * 0.06, -u * 0.06, W + u * 0.12, h + u * 0.12, u * 0.25); c.lineWidth = u * 0.08; c.strokeStyle = '#fff3a0'; c.stroke(); }
    }
    /** An air sac that bounces. squash 0..1 */
    function spring(c, u, squash) { var k = 1 - squash * 0.4; c.save(); c.scale(1 + squash * 0.25, k); ball(c, -u * 0.36, -u * 0.26, u * 0.36, ['#fff', '#ffc4d4', '#ee6f94'], '#7a1f46', u * 0.08); ball(c, u * 0.36, -u * 0.26, u * 0.36, ['#fff', '#ffc4d4', '#ee6f94'], '#7a1f46', u * 0.08); ball(c, 0, -u * 0.36, u * 0.46, ['#ffffff', '#ffd3df', '#f7839f'], '#7a1f46', u * 0.09); shine(c, -u * 0.14, -u * 0.56, u * 0.14, u * 0.08); c.restore(); }
    /** A whole crowd: small ones behind in their slime, the biggest in front. o: t, tell 0..1, shell, hurt, mood, put(id, x, y, len, angle, mood) */
    var SLIME = { pneumo: ['rgba(255,205,220,.62)', '#d6486e'], hpylori: ['rgba(214,250,140,.6)', '#6ea21c'], proteus: ['rgba(150,245,200,.55)', '#0b7a4e'], klebsiella: ['rgba(218,204,255,.62)', '#6b56a8'], staph: ['rgba(255,226,140,.6)', '#c9780e'], meningo: ['rgba(255,214,170,.6)', '#a35a22'] };
    function crowd(c, id, r, o) {
        var S = SLIME[id], i, a, q, shake = o.tell > 0 ? Math.sin(o.t * 60) * r * 0.045 * o.tell : 0; c.save(); c.translate(shake, 0); if (o.tell > 0) { ell(c, 0, 0, r * (1.25 + 0.2 * o.tell)); c.fillStyle = 'rgba(255,90,140,' + 0.3 * o.tell + ')'; c.fill(); }
        blob(c, r * 1.12, o.t, 6, 0.04); c.fillStyle = S[0]; c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = S[1]; c.stroke(); var n = o.n === undefined ? 8 : o.n;
        for (i = 0; i < n; i++) { a = i * TAU / n + o.t * 0.35; q = r * (0.78 + 0.05 * Math.sin(o.t * 3 + i)); o.put(id, Math.cos(a) * q, Math.sin(a) * q, r * 0.68, Math.sin(o.t * 2 + i) * 0.3, 'sly'); }
        o.put(id, 0, 0, r * 1.5 * (o.hurt > 0 ? 1.05 : 1), Math.sin(o.t * 1.6) * 0.06, o.hurt > 0 ? 'oops' : o.mood || 'sly');
        if (o.shell > 0) { ell(c, 0, 0, r * 1.22); var g = c.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.25); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(0.6, 'rgba(196,180,250,.4)'); g.addColorStop(1, 'rgba(120,96,200,.85)'); c.fillStyle = g; c.fill(); c.lineWidth = r * 0.1; c.strokeStyle = '#4b3896'; c.stroke(); } c.restore();
    }
    /** A mat of bacteria stuck to the ground. (0,0) is its middle, r its half width. */
    function film(c, look, r, o) { c.beginPath(); c.moveTo(-r * 1.25, r); c.bezierCurveTo(-r * 1.2, -r * 0.2, -r * 0.6, -r * (0.95 + 0.06 * Math.sin(o.t * 3)), 0, -r * (0.9 + 0.05 * Math.sin(o.t * 2.3))); c.bezierCurveTo(r * 0.6, -r, r * 1.2, -r * 0.2, r * 1.25, r); c.closePath(); var S = SLIME[look] || ['rgba(170,205,255,.62)', '#3565bf']; c.fillStyle = S[0]; c.fill(); c.lineWidth = r * 0.11; c.strokeStyle = S[1]; c.stroke(); o.put(look, -r * 0.58, r * 0.42, r * 0.86, 0.2, 'sly'); o.put(look, r * 0.6, r * 0.44, r * 0.86, -0.2, 'sly'); o.put(look, 0, -r * 0.12, r * 1.05, 0, o.mood); shine(c, -r * 0.5, -r * 0.5, r * 0.2, r * 0.09, -0.6); }

    function draw(c, id, len, mood) { c.save(); c.scale(len / 100, len / 100); (GERM[id] || TEAM[id] || ORGAN[id])(c, mood); c.restore(); }
    function icon(canvas, id, o) { o = o || {}; var c = canvas.getContext('2d'), w = canvas.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); c.save(); c.translate(w / 2, w / 2); if (id === 'mac') macrophage(c, w * 0.42, { t: 1 }); else draw(c, id === 'neu' ? 'neutrophil' : id, w * 0.86, o.mood || (GERM[id] ? 'sly' : 'happy')); c.restore(); if (o.ghost) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(70,56,120,.25)'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over'; } }
    /** Pictures kept once painted: dozens are on the screen, sixty times a second. */
    var kept = {}, names = [];
    function sprite(id, px, mood) { px = Math.max(8, Math.ceil(px / 4) * 4); var key = id + px + (mood || ''); if (kept[key]) return kept[key]; if (names.length > 110) delete kept[names.shift()]; var k = document.createElement('canvas'); k.width = k.height = Math.ceil(px * 1.36); var c = k.getContext('2d'); c.translate(k.width / 2, k.height / 2); draw(c, id, px, mood); names.push(key); return (kept[key] = k); }
    /** Draws a kept picture with its middle at (x,y), `len` wide on screen. */
    function put(c, id, x, y, len, angle, dpr, mood, flip) { var s = sprite(id, len * dpr, mood), w = len * 1.36; c.save(); c.translate(x, y); if (angle) c.rotate(angle); if (flip) c.scale(-1, 1); c.drawImage(s, -w / 2, -w / 2, w, w); c.restore(); }
    window.RunnerArt = { wear: wear, UP: UP, LAND: LAND, SLIME: SLIME, draw: draw, icon: icon, put: put, runner: runner, macrophage: macrophage, web: web, backdrop: backdrop, ground: ground, plat: plat, spring: spring, crowd: crowd, film: film, ball: ball, GERMS: Object.keys(GERM), TEAM: Object.keys(TEAM), ORGANS: Object.keys(ORGAN) };
})();
