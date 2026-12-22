/** Đội Bạch Cầu · every picture, drawn by code (docs/nghiep-vu/89-bao-ve-co-the.md). Game9K's own drawings; real germs and cells have no faces. */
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

    // ─── The team ───
    /** A soft cell edge: k bumps that move with time. */
    function blob(c, r, t, k, amp, sx, sy) { c.beginPath(); for (var i = 0; i <= 40; i++) { var a = i / 40 * TAU, q = r * (1 + amp * Math.sin(a * k + t * 2.1) + amp * 0.7 * Math.sin(a * (k + 2) - t * 1.6)); c.lineTo(Math.cos(a) * q * (sx || 1), Math.sin(a) * q * (sy || 1)); } c.closePath(); }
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
        // complement: proteins that settle on germs
        complement: function (c) { ball(c, 0, 0, 46, ['#fffbe0', '#ffe37a', '#f7b92b'], '#a86a00', 5); [[-17, -12, 13], [16, -15, 11], [-4, 17, 14], [23, 14, 8.5], [-26, 13, 7]].forEach(function (p, i) { ball(c, p[0], p[1], p[2], i % 2 ? ['#d8fff4', '#59d6b7', '#1f9c80'] : ['#ffe4d3', '#ff9a6b', '#e2603a'], i % 2 ? '#0f6b57' : '#983515', 3); shine(c, p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, p[2] * 0.26, p[2] * 0.17); }); shine(c, -18, -34, 13, 4.4, -0.35); },
        stem: function (c, m) { ball(c, 0, 0, 46, ['#f2ffe4', '#b6ec8f', '#62bf58'], '#2c7a3a', 5); c.save(); c.translate(0, -34); [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 5, -17, s * 24, -19, s * 26, -10); c.bezierCurveTo(s * 20, 3, s * 8, 4, 0, 0); c.fillStyle = '#8fe07a'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = '#2c7a3a'; c.stroke(); }); c.restore(); shine(c, -20, -18, 9, 5); face(c, 0, 6, 1.35, m || 'happy', '#174a22'); },
        net: function (c) { c.lineCap = 'round'; c.strokeStyle = '#fff'; web(c, 47, 4.4); c.save(); c.translate(0, -3); c.scale(0.6, 0.6); TEAM.neutrophil(c); c.restore(); },
    };
    function web(c, r, w) { c.lineWidth = w; for (var i = 0; i < 8; i++) { var a = i * TAU / 8 + 0.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } [0.36, 0.68, 1].forEach(function (q) { c.beginPath(); for (var i = 0; i <= 8; i++) { var a = i * TAU / 8 + 0.2, b = a - TAU / 16; if (i) c.quadraticCurveTo(Math.cos(b) * r * q * 0.8, Math.sin(b) * r * q * 0.8, Math.cos(a) * r * q, Math.sin(a) * r * q); else c.moveTo(Math.cos(a) * r * q, Math.sin(a) * r * q); } c.stroke(); }); }

    // ─── Organs ───
    var ORGAN = {
        lungs: function (c, m) {
            c.lineCap = 'round'; [['#a33d63', 15], ['#ffc7d4', 8]].forEach(function (s) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(0, -48); c.lineTo(0, -20); c.moveTo(0, -20); c.quadraticCurveTo(-4, -8, -18, -5); c.moveTo(0, -20); c.quadraticCurveTo(4, -8, 18, -5); c.stroke(); });
            [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(9, -14); c.bezierCurveTo(14, -40, 32, -36, 41, -8); c.bezierCurveTo(50, 18, 51, 42, 38, 44); c.bezierCurveTo(26, 45, 12, 36, 9, 26); c.closePath(); c.fillStyle = grad(c, 28, 6, 46, ['#ffe0e6', '#ff9db2', '#ee6c8c']); c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#a33d63'; c.stroke(); c.beginPath(); c.moveTo(11, 12); c.quadraticCurveTo(26, 10, 45, 22); c.lineWidth = 2.6; c.strokeStyle = 'rgba(163,61,99,.42)'; c.stroke(); shine(c, 25, -22, 6, 3.4, 1); c.restore(); });
            face(c, -26, 8, 0.78, m); face(c, 26, 8, 0.78, m);
        },
        gut: function (c, m) { c.beginPath(); c.moveTo(-14, -48); c.bezierCurveTo(-10, -30, -8, -26, -2, -24); c.bezierCurveTo(4, -46, 42, -44, 44, -8); c.bezierCurveTo(46, 30, 16, 46, -12, 38); c.bezierCurveTo(-24, 34, -28, 28, -36, 40); c.lineTo(-48, 28); c.bezierCurveTo(-40, 10, -26, 12, -20, 4); c.bezierCurveTo(-14, -8, -24, -24, -30, -44); c.closePath(); c.fillStyle = grad(c, 6, 0, 56, ['#ffe9cf', '#ffb27d', '#ec7d4e']); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = '#a2431f'; c.stroke(); shine(c, 20, -30, 11, 4.6, 0.3); face(c, 11, 2, 1.3, m); },
        kidneys: function (c, m) { [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); c.lineCap = 'round'; c.beginPath(); c.moveTo(9, 4); c.quadraticCurveTo(4, 22, 6, 46); c.lineWidth = 10; c.strokeStyle = '#a3642a'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffdc8f'; c.stroke(); c.beginPath(); c.moveTo(12, -2); c.bezierCurveTo(16, -10, 4, -22, 14, -34); c.bezierCurveTo(28, -48, 50, -28, 49, 0); c.bezierCurveTo(48, 30, 28, 44, 15, 32); c.bezierCurveTo(5, 22, 16, 10, 12, -2); c.closePath(); c.fillStyle = grad(c, 30, -4, 44, ['#ffd9d2', '#f08f83', '#cc5a5a']); c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#8c3140'; c.stroke(); shine(c, 28, -28, 8, 4, 0.2); c.restore(); }); face(c, -30, 2, 0.8, m); face(c, 30, 2, 0.8, m); },
        liver: function (c, m) { ell(c, -8, 30, 9, 14, 0.2); c.fillStyle = grad(c, -8, 30, 14, ['#e9ffb0', '#a5d84a', '#6ca520']); c.fill(); c.lineWidth = 3.6; c.strokeStyle = '#4c7a12'; c.stroke(); c.beginPath(); c.moveTo(-46, -4); c.bezierCurveTo(-48, -36, -14, -40, 6, -32); c.bezierCurveTo(24, -28, 42, -28, 49, -20); c.bezierCurveTo(46, -2, 26, 8, 10, 12); c.bezierCurveTo(-4, 26, -22, 40, -36, 34); c.bezierCurveTo(-46, 28, -46, 12, -46, -4); c.closePath(); c.fillStyle = grad(c, -8, -4, 58, ['#f0bb93', '#c97250', '#96432f']); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = '#662417'; c.stroke(); c.beginPath(); c.moveTo(12, -30); c.quadraticCurveTo(8, -14, 12, 10); c.lineWidth = 3; c.strokeStyle = 'rgba(102,36,23,.4)'; c.stroke(); shine(c, -24, -25, 12, 4.6, -0.3); face(c, -15, 1, 1.25, m, '#3d1022'); },
        heart: function (c, m) { c.lineCap = 'round'; [['#8f2747', 19], ['#ff9fb0', 11]].forEach(function (s) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(-4, -18); c.bezierCurveTo(-6, -48, 22, -48, 22, -28); c.stroke(); }); [['#2f4f9e', 14], ['#8fb4ff', 7]].forEach(function (s) { c.lineWidth = s[1]; c.strokeStyle = s[0]; c.beginPath(); c.moveTo(-23, -16); c.lineTo(-24, -42); c.stroke(); }); c.beginPath(); c.moveTo(4, 47); c.bezierCurveTo(-34, 34, -48, 6, -40, -12); c.bezierCurveTo(-32, -28, -12, -28, -2, -16); c.bezierCurveTo(10, -30, 38, -26, 42, -6); c.bezierCurveTo(46, 18, 26, 36, 4, 47); c.closePath(); c.fillStyle = grad(c, 0, 6, 54, ['#ffd0d6', '#ff7d8f', '#e2475f']); c.fill(); c.lineWidth = 4.4; c.lineJoin = 'round'; c.strokeStyle = '#8f2747'; c.stroke(); shine(c, -24, -12, 9, 5); face(c, 1, 8, 1.35, m); },
        brain: function (c, m) { c.beginPath(); c.moveTo(14, 22); c.lineTo(17, 47); c.lineTo(28, 47); c.lineTo(32, 20); c.closePath(); c.fillStyle = '#c987bd'; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#8b3a7c'; c.stroke(); c.beginPath(); c.moveTo(-34, 22); c.bezierCurveTo(-52, 16, -52, -6, -38, -12); c.bezierCurveTo(-38, -32, -18, -40, -6, -32); c.bezierCurveTo(8, -46, 30, -36, 32, -24); c.bezierCurveTo(50, -20, 53, 4, 42, 12); c.bezierCurveTo(40, 30, 20, 34, 8, 28); c.bezierCurveTo(-6, 38, -26, 34, -34, 22); c.closePath(); c.fillStyle = grad(c, 0, -2, 54, ['#ffe3f1', '#ffaed3', '#e27fb5']); c.fill(); c.lineWidth = 4.4; c.strokeStyle = '#8b3a7c'; c.stroke(); c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(139,58,124,.5)'; c.beginPath(); [[-38, -12, -28, -14, -26, -4], [-6, -32, -10, -24, -2, -20], [32, -24, 24, -26, 20, -18], [42, 12, 34, 12, 34, 4], [-20, -30, -24, -20, -16, -18], [8, -36, 14, -30, 10, -24]].forEach(function (p) { c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); }); c.stroke(); shine(c, -24, -25, 8, 4, -0.4); face(c, 1, 5, 1.35, m); },
    };

    // ─── Where it happens: quiet in the middle, richer at the edges ───
    var LAND = {
        lungs: { sky: ['#cfeffb', '#e3e7fd', '#ffd9e2'], cell: ['#fff0f3', '#ffb9c8', '#f4849f'], line: '#b2456b', ink: '#37456f' },
        gut: { sky: ['#fff3cf', '#ffe0b8', '#ffc39c'], cell: ['#fff6df', '#ffcf94', '#f59d5b'], line: '#ab5520', ink: '#6b3412' },
        kidneys: { sky: ['#d3f7ee', '#d5edf7', '#f6d7d0'], cell: ['#f1fff9', '#a9e6d3', '#5dbfa6'], line: '#23766a', ink: '#1c4d55' },
        liver: { sky: ['#fbeac6', '#f7d6b0', '#e9ae88'], cell: ['#fff1dc', '#eeb082', '#cc7750'], line: '#7f3a20', ink: '#5b2c16' },
        heart: { sky: ['#ffe5e3', '#ffd0d6', '#ffaebb'], cell: ['#fff0ee', '#ffb1ae', '#f0797e'], line: '#a13550', ink: '#6b1f3e' },
        brain: { sky: ['#e2defe', '#e6d8fb', '#fcd3ea'], cell: ['#f8f1ff', '#cdb5f7', '#a07fe0'], line: '#5e3aa8', ink: '#40286f' },
    };
    function alpha(hex, a) { return 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + a + ')'; }
    /** Paints the whole field once per organ and size; w, h in picture points, u = points per unit. */
    function land(c, id, w, h, u, wallY) {
        var L = LAND[id], g = c.createLinearGradient(0, 0, 0, h), n, i, seed = 7; L.sky.forEach(function (s, i) { g.addColorStop(i / 2, s); }); c.fillStyle = g; c.fillRect(0, 0, w, h);
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        function edge() { var q = rnd(); return q * q * (3 - 2 * q); } c.lineCap = c.lineJoin = 'round';
        var white = 'rgba(255,255,255,', tint = L.cell[2];
        if (id === 'lungs') for (n = 0; n < 9; n++) { // clusters of alveoli
            var sx = n % 2 ? w - rnd() * w * 0.12 : rnd() * w * 0.12, sy = (n + 0.4) / 9 * wallY; for (i = 0; i < 9; i++) { var a = i * 2.4, d = Math.sqrt(i) * 6.2 * u, r = (4.4 + rnd() * 2.4) * u; ell(c, sx + Math.cos(a) * d, sy + Math.sin(a) * d, r); c.fillStyle = i % 2 ? white + '.34)' : 'rgba(255,176,196,.26)'; c.fill(); c.lineWidth = u * 0.5; c.strokeStyle = white + '.62)'; c.stroke(); shine2(c, sx + Math.cos(a) * d - r * 0.35, sy + Math.sin(a) * d - r * 0.4, r * 0.26); }
        } else if (id === 'gut') [0, 1].forEach(function (side) { // villi reach in from both sides
            for (n = 0; n < 9; n++) { var y = (n + 0.3) / 9 * wallY, len = (13 + rnd() * 9) * u, r = 6.4 * u, x = side ? w : 0, s = side ? -1 : 1; c.beginPath(); c.moveTo(x - s * r, y); c.quadraticCurveTo(x + s * len * 0.6, y - 4 * u, x + s * len, y + 2 * u); c.lineWidth = r * 2; c.strokeStyle = 'rgba(247,150,98,.24)'; c.stroke(); c.lineWidth = r * 1.5; c.strokeStyle = 'rgba(255,238,205,.55)'; c.stroke(); c.lineWidth = r * 0.35; c.strokeStyle = 'rgba(240,120,90,.28)'; c.stroke(); }
        }); else if (id === 'kidneys') for (n = 0; n < 6; n++) { // looping tubules
            var x0 = n % 2 ? w : 0, s0 = n % 2 ? -1 : 1, y0 = (n + 0.2) / 6 * wallY, q = 9 * u; c.beginPath(); c.moveTo(x0 - s0 * q, y0); c.bezierCurveTo(x0 + s0 * q * 3.4, y0 - q, x0 + s0 * q * 3, y0 + q * 1.6, x0 + s0 * q * 1.2, y0 + q); c.bezierCurveTo(x0 - s0 * q * 0.4, y0 + q * 0.6, x0 + s0 * q * 0.6, y0 + q * 2.6, x0 - s0 * q, y0 + q * 2.2); c.lineWidth = 5.4 * u; c.strokeStyle = 'rgba(64,170,150,.24)'; c.stroke(); c.lineWidth = 3.8 * u; c.strokeStyle = white + '.6)'; c.stroke(); c.lineWidth = u; c.strokeStyle = 'rgba(255,196,110,.5)'; c.stroke();
        } else if (id === 'liver') { var R = 14 * u, k = 0; for (var hy = 0; hy < wallY + R; hy += R * 1.5) { for (var hx = k++ % 2 ? R * 0.87 : 0; hx < w + R; hx += R * 1.74) { var mid = 1 - Math.min(1, Math.abs(hx / w - 0.5) * 2.1), f = 0.5 - mid * 0.32; c.beginPath(); for (i = 0; i < 6; i++) c.lineTo(hx + Math.cos(i * TAU / 6 + TAU / 12) * R * 0.93, hy + Math.sin(i * TAU / 6 + TAU / 12) * R * 0.93); c.closePath(); c.fillStyle = 'rgba(255,240,212,' + f * 0.75 + ')'; c.fill(); c.lineWidth = u * 0.8; c.strokeStyle = 'rgba(196,108,66,' + f * 0.6 + ')'; c.stroke(); for (i = 0; i < 12; i++) { c.beginPath(); c.moveTo(hx + Math.cos(i * TAU / 12) * R * 0.24, hy + Math.sin(i * TAU / 12) * R * 0.24); c.lineTo(hx + Math.cos(i * TAU / 12) * R * 0.7, hy + Math.sin(i * TAU / 12) * R * 0.7); c.lineWidth = u * 0.9; c.strokeStyle = 'rgba(214,128,84,' + f * 0.34 + ')'; c.stroke(); } ell(c, hx, hy, R * 0.15); c.fillStyle = 'rgba(150,120,210,' + f + ')'; c.fill(); } }
        } else if (id === 'heart') for (n = -4; n < 16; n++) { // branched, striped muscle fibres
            var by = n / 12 * wallY * 1.3; c.beginPath(); c.moveTo(-u * 4, by); c.bezierCurveTo(w * 0.3, by + 16 * u, w * 0.7, by - 12 * u, w + u * 4, by + 8 * u); c.lineWidth = 7 * u; c.strokeStyle = n % 2 ? 'rgba(255,240,238,.42)' : 'rgba(245,120,135,.15)'; c.stroke(); c.save(); c.setLineDash([u * 0.7, u * 2.6]); c.lineWidth = 5.6 * u; c.strokeStyle = 'rgba(225,80,105,.10)'; c.lineCap = 'butt'; c.stroke(); c.restore();
        } else for (n = 0; n < 9; n++) { // neurons
            var nx = n % 2 ? w * (0.86 + rnd() * 0.14) : w * rnd() * 0.14, ny = (n + 0.5) / 9 * wallY, col = n % 3 ? 'rgba(150,120,225,' : 'rgba(238,120,180,'; for (i = 0; i < 7; i++) { var na = i * TAU / 7 + rnd(), nl = (11 + rnd() * 9) * u, ex = nx + Math.cos(na) * nl, ey = ny + Math.sin(na) * nl; c.beginPath(); c.moveTo(nx, ny); c.quadraticCurveTo(nx + Math.cos(na + 0.5) * nl * 0.6, ny + Math.sin(na + 0.5) * nl * 0.6, ex, ey); c.lineWidth = 1.7 * u; c.strokeStyle = col + '.3)'; c.stroke(); ell(c, ex, ey, 1.5 * u); c.fillStyle = 'rgba(255,214,120,.7)'; c.fill(); } ell(c, nx, ny, 5 * u); c.fillStyle = col + '.42)'; c.fill(); ell(c, nx, ny, 2 * u); c.fillStyle = white + '.75)'; c.fill();
        }
        // a soft pool of light where the game is played
        g = c.createRadialGradient(w / 2, wallY * 0.5, 0, w / 2, wallY * 0.5, Math.max(w, wallY) * 0.62); g.addColorStop(0, white + '.62)'); g.addColorStop(0.55, white + '.28)'); g.addColorStop(1, white + '0)'); c.fillStyle = g; c.fillRect(0, 0, w, wallY);
        // under the wall: the organ's own tissue
        g = c.createLinearGradient(0, wallY, 0, h); g.addColorStop(0, L.cell[1]); g.addColorStop(1, tint); c.fillStyle = g; c.fillRect(0, wallY + 3 * u, w, h);
        for (i = 0; i < 40; i++) { ell(c, rnd() * w, wallY + (6 + rnd() * 26) * u, (1 + rnd() * 2.4) * u); c.fillStyle = white + '.16)'; c.fill(); }
    }
    function shine2(c, x, y, r) { ell(c, x, y, r, r * 0.6, -0.6); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); }
    /** One cell of the wall: a column with cilia-like fringe, a nucleus and a face. w, h in points. */
    function wallCell(c, id, w, h, mood) {
        var L = LAND[id], tired = mood === 'sleep', r = Math.min(w, h) * 0.32; c.save(); c.lineCap = 'round';
        if (!tired && (id === 'lungs' || id === 'gut' || id === 'kidneys')) { // cilia of the airways, microvilli of gut and kidney
            c.lineWidth = w * 0.045; c.strokeStyle = L.line; for (var i = 1; i < 8; i++) { c.beginPath(); c.moveTo(w * i / 8, h * 0.05); c.lineTo(w * i / 8, -h * 0.07); c.stroke(); } }
        c.beginPath(); c.roundRect(w * 0.035, 0, w * 0.93, h, [r, r, r * 0.6, r * 0.6]); var g = c.createLinearGradient(0, 0, 0, h); (tired ? ['#e9e5ee', '#c8c1d4', '#a59db6'] : L.cell).forEach(function (s, i) { g.addColorStop(i / 2, s); }); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2, w * 0.05); c.strokeStyle = tired ? '#7b7291' : L.line; c.stroke();
        ell(c, w * 0.5, h * 0.8, w * 0.2, h * 0.1); c.fillStyle = tired ? 'rgba(90,80,120,.28)' : alpha(L.line, 0.38); c.fill();
        c.beginPath(); c.roundRect(w * 0.17, h * 0.08, w * 0.4, h * 0.07, h * 0.035); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
        face(c, w * 0.5, h * 0.4, Math.min(w / 44, h / 40), mood, tired ? '#5b5273' : L.ink); c.restore();
    }

    function draw(c, id, len, mood) { c.save(); c.scale(len / 100, len / 100); (GERM[id] || TEAM[id] || ORGAN[id])(c, mood); c.restore(); }
    function icon(canvas, id, o) {
        o = o || {}; var c = canvas.getContext('2d'), w = canvas.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); c.save(); c.translate(w / 2, w / 2);
        if (id === 'macrophage') macrophage(c, w * 0.44, { t: 1 }); else if (id === 'wall') { c.translate(-w * 0.36, -w * 0.34); wallCell(c, o.land || 'lungs', w * 0.72, w * 0.78, 'happy'); } else draw(c, id, w * (o.size || 0.84), o.mood || (GERM[id] ? 'sly' : 'happy'));
        c.restore(); if (o.ghost) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(70,56,120,.25)'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over'; }
    }
    /** Pictures kept once painted: dozens are on the screen, sixty times a second. */
    var kept = {}, names = [];
    function sprite(id, px, mood) { px = Math.max(8, Math.ceil(px / 4) * 4); var key = id + px + (mood || ''); if (kept[key]) return kept[key]; if (names.length > 90) delete kept[names.shift()]; var k = document.createElement('canvas'); k.width = k.height = Math.ceil(px * 1.36); var c = k.getContext('2d'); c.translate(k.width / 2, k.height / 2); draw(c, id, px, mood); names.push(key); return kept[key] = k; }
    function put(c, id, x, y, len, angle, dpr, mood) { var s = sprite(id, len * dpr, mood), w = len * 1.36; c.save(); c.translate(x, y); if (angle) c.rotate(angle); c.drawImage(s, -w / 2, -w / 2, w, w); c.restore(); }
    window.TeamArt = { draw: draw, icon: icon, put: put, macrophage: macrophage, wallCell: wallCell, land: land, web: web, face: face, LAND: LAND, GERMS: Object.keys(GERM), ORGANS: Object.keys(ORGAN) };
})();
