/* The looking lab: seven small scenes to play with. Each: { control, draw(c, w, h, state) } in a 360 x 230 box. */
(function () {
    'use strict';
    var A = window.NerveArt, N = window.Nerve, C = A.C, mix = A.mix, dot = A.dot, oval = A.oval, rr = A.rr, line = A.line, word = A.word, P2 = Math.PI * 2;
    function text(c, s, x, y, size, col, al) { c.font = '700 ' + size + 'px Jakarta, system-ui, sans-serif'; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillStyle = col || C.ink; c.fillText(s, x, y); }

    function fibre(c, y, x0, x1, wrapped) {
        line(c, [[x0, y], [x1, y]], 9, '#8ccbf3'); if (wrapped) for (var x = x0 + 8; x < x1 - 20; x += 34) rr(c, x, y - 11, 28, 22, 10, '#fff4d8'), rr(c, x + 5, y - 8, 18, 5, 3, '#fff');
        oval(c, x0 - 4, y, 17, 17, C.sky); A.face(c, x0 - 4, y - 2, 13);
    }
    var ROOM = {
        race: {
            button: ['Thả tín hiệu', 'Send the signals'], press: function (s) { s.go = 0; },
            draw: function (c, s, dt) {
                if (s.go === undefined) s.go = -1; if (s.go >= 0) s.go = Math.min(3, s.go + dt);
                var x0 = 34, x1 = 330, d = s.go < 0 ? 0 : s.go, fast = Math.min(1, d), slow = d / 100;
                text(c, T('Có bao myelin · 100 m/giây', 'With myelin · 100 m/s'), 180, 26, 15); fibre(c, 62, x0, x1, true);
                text(c, T('Không có bao · 1 m/giây', 'Without myelin · 1 m/s'), 180, 118, 15); fibre(c, 154, x0, x1, false);
                if (s.go >= 0) { var hop = fast < 1 ? Math.abs(Math.sin(fast * 27)) * 12 : 0; A.spark(c, mix(x0 + 16, x1, fast), 62 - hop, 10, d); A.spark(c, mix(x0 + 16, x1, slow), 154, 10, d); }
                text(c, s.go < 0 ? T('Sợi dây dài 1 mét', 'The fibre is 1 metre long') : T('Có bao: ', 'Wrapped: ') + num(Math.round(fast * 100)) + ' cm   ·   ' + T('Không bao: ', 'Bare: ') + num(Math.round(slow * 100)) + ' cm', 180, 206, 16);
            },
        },
        synapse: {
            button: ['Gửi tín hiệu', 'Send a signal'], press: function (s) { if (!(s.go < 3)) s.go = 0; },
            draw: function (c, s, dt) {
                if (s.go === undefined) s.go = 9; s.go += dt; var g = s.go;
                line(c, [[180, -10], [180, 40]], 26, '#8ccbf3'); c.beginPath(); c.moveTo(166, 30); c.bezierCurveTo(150, 60, 96, 52, 96, 84); c.quadraticCurveTo(96, 104, 120, 104); c.lineTo(240, 104); c.quadraticCurveTo(264, 104, 264, 84); c.bezierCurveTo(264, 52, 210, 60, 194, 30); c.closePath(); c.fillStyle = '#8ccbf3'; c.fill();
                rr(c, 70, 152, 220, 90, 26, '#ffb8aa'); for (var i = 0; i < 7; i++) { var rx = 104 + i * 25, lit = g > 1.7 + i * .03 && g < 2.7; rr(c, rx - 7, 144, 5, 15, 2.5, lit ? C.spark : C.coral); rr(c, rx + 2, 144, 5, 15, 2.5, lit ? C.spark : C.coral); }
                for (i = 0; i < 6; i++) { var vx = 118 + i * 25, k = Math.max(0, Math.min(1, (g - .5 - (i % 3) * .06) / .5)), vy = mix(76 - (i % 2) * 14, 97, g < 3 ? k : 0); if (k < 1 || g > 3) { dot(c, vx, vy, 10, '#fff'); [[-3, -2], [3, -3], [0, 3]].forEach(function (p) { dot(c, vx + p[0], vy + p[1], 2.6, C.violet); }); }
                    if (g > 1 && g < 2.9) for (var j = 0; j < 4; j++) { var m = Math.max(0, Math.min(1, (g - 1 - j * .07) / .7)); c.globalAlpha = g > 2.3 ? Math.max(0, (2.9 - g) / .6) : 1; dot(c, vx + (j - 1.5) * 6 * (m + .4), mix(106, 141, m), 3, C.violet); c.globalAlpha = 1; } }
                if (g < .5) A.spark(c, 180, mix(-6, 66, g / .5), 11, g); if (g > 1.8 && g < 2.8) A.spark(c, 180, mix(170, 222, (g - 1.8)), 11, g);
                line(c, [[316, 106], [316, 143]], 3, C.ink); line(c, [[309, 106], [323, 106]], 3, C.ink); line(c, [[309, 143], [323, 143]], 3, C.ink); text(c, '20–50 nm', 316, 88, 15); text(c, T('Dây tới', 'Sender'), 44, 78, 15); text(c, T('Bên nhận', 'Receiver'), 36, 128, 15);
            },
        },
        pupil: {
            slider: [['Tối', 'Dark'], ['Sáng', 'Bright']], at: .2,
            draw: function (c, s) {
                s.show = s.show === undefined ? s.at : s.show + (s.at - s.show) * .06; var d = N.pupilWidth(s.show), v = s.at;
                rr(c, 6, 6, 170, 218, 22, 'rgb(' + [mix(58, 255, v), mix(54, 240, v), mix(104, 190, v)].map(Math.round) + ')'); dot(c, 91, 104, 72, '#fff'); dot(c, 91, 104, 53, '#8a5a34'); for (var i = 0; i < 28; i++) { var a = i / 28 * P2; line(c, [[91 + Math.cos(a) * 38, 104 + Math.sin(a) * 38], [91 + Math.cos(a) * 50, 104 + Math.sin(a) * 50]], 2.5, '#b98352'); }
                dot(c, 91, 104, d / 12 * 53, '#1e1a35'); dot(c, 108, 84, 7, '#fff'); rr(c, 24, 188, 134, 28, 14, '#fff'); text(c, T('Đồng tử ', 'Pupil ') + num(Math.round(d * 10) / 10) + ' mm', 91, 202, 14);
                rr(c, 186, 6, 168, 218, 22, '#efeafd'); var rod = v < .35 ? 1 : v < .6 ? .5 : .25, cone = v < .25 ? .15 : v < .5 ? .6 : 1; // which cells do most of the work: an illustration
                for (i = 0; i < 3; i++) cell(c, 212 + i * 22, 100, rod, 0); ['#ef5f4c', '#36b37e', '#2f94dd'].forEach(function (col, k) { cell(c, 286 + k * 24, 100, cone, col); });
                text(c, T('Que', 'Rods'), 234, 174, 16); text(c, T('Nón', 'Cones'), 310, 174, 16); text(c, v < .3 ? T('Que làm việc chính', 'Rods do most') : v < .55 ? T('Cả hai cùng làm', 'Both work') : T('Nón làm việc chính', 'Cones do most'), 270, 202, 15);
            },
        },
        lens: {
            slider: [['Gần', 'Near'], ['Xa', 'Far']], at: .85,
            draw: function (c, s) {
                s.show = s.show === undefined ? s.at : s.show + (s.at - s.show) * .1; var f = s.show, bx = mix(150, 28, f), cx = 268, cy = 112, r = 74, bulge = mix(20, 11, f), lx = 212;
                dot(c, cx, cy, r + 6, '#e8dff5'); dot(c, cx, cy, r, '#fff8f0'); c.beginPath(); c.arc(cx - 58, cy, 32, Math.PI * .62, Math.PI * 1.38); c.lineWidth = 6; c.strokeStyle = '#a9dbf6'; c.stroke(); c.beginPath(); c.arc(cx, cy, r, -1.15, 1.15); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#ff9f8d'; c.stroke();
                var slack = 1 - f; [-1, 1].forEach(function (d) { oval(c, lx + 2, cy + d * (r - 14 - slack * 5), 9 + slack * 3, 9, '#e98a7b'); A.curve(c, [lx, cy + d * 32], [lx + slack * 9, cy + d * 42], [lx + 2, cy + d * (r - 24 - slack * 4)], 2.5, C.ink); });
                c.globalAlpha = .75; [-1, 1].forEach(function (d) { line(c, [[bx + 10, cy], [lx, cy + d * 20], [cx + r - 4, cy]], 3, C.spark); }); c.globalAlpha = 1;
                oval(c, lx, cy, bulge, 32, 'rgba(127,205,245,.85)'); oval(c, lx - bulge * .3, cy - 12, bulge * .25, 8, 'rgba(255,255,255,.8)'); A.butterfly(c, bx, cy, mix(1.5, .8, f), .3); dot(c, cx + r - 3, cy, 5, C.coral);
                text(c, T('Thuỷ tinh thể: ', 'Lens: ') + (f < .4 ? T('phồng', 'round') : f < .7 ? T('hơi phồng', 'a little round') : T('dẹt', 'flat')), 110, 206, 16); text(c, T('Võng mạc', 'Retina'), 300, 206, 15);
            },
        },
        cochlea: {
            slider: [['Trầm', 'Low'], ['Cao', 'High']], at: .5, button: ['Nghe thử, rất khẽ', 'Listen, very softly'], press: function (s) { tone(N.pitch(s.at), s); },
            draw: function (c, s, dt, t) {
                var hz = N.pitch(s.at), p = N.cochleaPlace(hz), turns = 2.6, cx = 180, cy = 104, pts = []; for (var i = 0; i <= 150; i++) { var u = i / 150, a = Math.PI * .5 + u * turns * P2, r = mix(84, 12, Math.pow(u, .8)); pts.push([cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r]); }
                line(c, pts, 24, '#c9b8f5'); line(c, pts, 15, '#efeafd'); pts.forEach(function (q, i) { if (i % 3) return; var near = Math.exp(-Math.pow((i / 150 - p) * 14, 2)), j = Math.sin(t * 24 + i) * near * 3; dot(c, q[0], q[1] + j, 2.4 + near * 6, near > .15 ? C.spark : '#a990ea'); });
                text(c, num(hz < 100 ? Math.round(hz) : hz < 1000 ? Math.round(hz / 10) * 10 : Math.round(hz / 100) * 100) + ' Hz', 350, 24, 19, C.ink, 'right'); text(c, T('Đáy', 'Base'), 118, 200, 15); text(c, T('Đỉnh', 'Tip'), 180, 104, 15);
                if (s.quiet) text(c, s.quiet, 180, 222, 14);
            },
        },
        skin: {
            slider: [['Rộng', 'Wide'], ['Gần', 'Close']], at: 0,
            draw: function (c, s, dt, t) {
                s.show = s.show === undefined ? 0 : s.show + (s.at - s.show) * .1; var mm = 90 * Math.pow(6, s.show), ox = 116, oy = mix(34, 118 - .53 * mm, s.show); // pixels in one millimetre
                c.save(); c.beginPath(); c.roundRect(6, 6, 348, 218, 20); c.clip(); c.fillStyle = '#ffd9b8'; c.fillRect(0, 0, 360, 230); c.fillStyle = '#d8efff'; c.fillRect(0, 0, 360, oy);
                c.beginPath(); c.moveTo(-9, oy); for (var x = 0; x <= 360; x += 6) c.lineTo(x, oy + .45 * mm + Math.sin((x - ox) / mm * 14) * .06 * mm); c.lineTo(369, oy); c.lineTo(-9, oy); c.closePath(); c.fillStyle = '#f7b98f'; c.fill();
                var m = [ox, oy + .53 * mm], len = .12 * mm, wid = .03 * mm; [0, 1.35].forEach(function (d) { var X = m[0] + d * mm; line(c, [[X, m[1] + len * .4], [X + .05 * mm, m[1] + 2.4 * mm]], Math.max(1.6, .008 * mm), C.sky); oval(c, X, m[1], wid / 2 + 1, len / 2, '#2f94dd'); for (var i = -2; i <= 2; i++) line(c, [[X - wid * .4, m[1] + i * len * .16], [X + wid * .4, m[1] + i * len * .16 + 1]], Math.max(.6, .003 * mm), '#d6eeff'); });
                var q = [ox + 1.05 * mm, oy + 1.4 * mm], shake = Math.sin(t * 18) * 1; for (var i = 6; i > 0; i--) oval(c, q[0] + shake, q[1], .5 * mm * i / 6, .3 * mm * i / 6, i % 2 ? '#cdbdf6' : '#e8e0fc', .3); line(c, [[q[0] - .38 * mm, q[1] - .1 * mm], [q[0] + .5 * mm, q[1] + .15 * mm], [q[0] + .9 * mm, q[1] + .9 * mm]], Math.max(2, .012 * mm), C.violet);
                c.restore(); if (s.show < .45) { tag(c, 'Pacini', q[0], q[1] - .42 * mm - 10, C.violet); } tag(c, 'Meissner', Math.max(52, m[0] - 10 - len), m[1] - len / 2 - 16, C.sky);
                var bar = s.show < .5 ? 1 : .1; line(c, [[24, 208], [24 + bar * mm, 208]], 5, C.ink); text(c, num(bar) + ' mm', 24, 193, 15, C.ink, 'left');
            },
        },
        brain: {
            tap: true,
            draw: function (c, s) {
                var on = s.area || 'move'; line(c, [[196, 150], [204, 236]], 26, on === 'stem' ? C.spark : '#b9a5f0'); [0, 1, 2].forEach(function (i) { oval(c, 252, 154 + i * 12, 38 - i * 5, 10, on === 'small' ? C.spark : i % 2 ? '#c3b0f3' : '#a990ea'); });
                [[92, 104, 44], [122, 66, 46], [176, 50, 46], [232, 62, 46], [272, 100, 40], [226, 112, 46], [160, 118, 52], [120, 130, 30]].forEach(function (b) { dot(c, b[0], b[1], b[2], '#d3c6f8'); });
                [[[70, 86], [104, 70], [118, 100]], [[128, 40], [140, 68], [120, 84]], [[196, 26], [186, 62], [170, 88]], [[232, 40], [244, 72], [222, 92]], [[262, 78], [250, 104], [286, 112]], [[96, 132], [150, 104], [208, 126]], [[126, 152], [160, 134], [196, 146]]].forEach(function (q) { A.curve(c, q[0], q[1], q[2], 3.5, '#b7a4ee'); });
                patch(c, [[164, 14], [152, 52], [146, 88]], on === 'move' ? C.coral : 'rgba(239,95,76,.35)'); patch(c, [[192, 14], [180, 52], [174, 88]], on === 'feel' ? C.sky : 'rgba(47,148,221,.35)');
                oval(c, 288, 106, 20, 26, on === 'see' ? C.spark : 'rgba(255,197,49,.4)'); oval(c, 172, 126, 30, 13, on === 'hear' ? '#19a99a' : 'rgba(25,169,154,.35)', -.12); A.face(c, 98, 104, 30);
                text(c, T('Trước', 'Front'), 25, 104, 15); text(c, T('Sau', 'Back'), 336, 104, 15);
            },
            hit: function (x, y) { var best = null, d = 1e9; [['move', 152, 48], ['feel', 184, 48], ['see', 288, 106], ['hear', 172, 126], ['small', 252, 166], ['stem', 200, 196]].forEach(function (p) { var q = Math.hypot(x - p[1], y - p[2]); if (q < d) { d = q; best = p[0]; } }); return d < 60 ? best : null; },
        },
    };
    function tag(c, s, x, y, col) { c.font = '700 15px Jakarta, system-ui, sans-serif'; var w = c.measureText(s).width + 16; x = Math.max(w / 2 + 10, Math.min(350 - w / 2, x)); y = Math.max(22, y); rr(c, x - w / 2, y - 12, w, 24, 12, '#fff'); text(c, s, x, y + 1, 15, col); }
    function patch(c, p, col) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.quadraticCurveTo(p[1][0] - 8, p[1][1], p[2][0], p[2][1]); c.lineWidth = 19; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
    function cell(c, x, y, k, cone) { c.globalAlpha = .35 + .65 * k; if (cone) { c.beginPath(); c.moveTo(x - 4, 44); c.lineTo(x + 4, 44); c.lineTo(x + 9, 88); c.lineTo(x - 9, 88); c.closePath(); c.fillStyle = cone; c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = cone; c.fill(); c.stroke(); } else rr(c, x - 6, 30, 12, 60, 6, C.violet); oval(c, x, 110, 9, 13, '#fff'); A.face(c, x, 107, 9); line(c, [[x, 124], [x, 152]], 4, cone || C.violet); c.globalAlpha = 1; }

    /* A short, very soft tone, and only at pitches a small speaker can carry. */
    var audio = null;
    function tone(hz, s) {
        s.quiet = ''; if (hz < 150 || hz > 8000) { s.quiet = T('Loa nhỏ khó phát âm này, nên game không phát.', 'Small speakers cannot carry this note, so it stays silent.'); return; }
        if (!FX.soundOn()) { s.quiet = T('Tiếng đang tắt.', 'The sound is off.'); return; }
        try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .08); g.gain.setValueAtTime(.035, t + .5); g.gain.linearRampToValueAtTime(0, t + .7); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .72); } catch (e) { /* no sound here */ }
    }
    window.NerveLab = ROOM;
})();
