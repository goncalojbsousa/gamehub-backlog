/** Chip Du Lịch Trong Bụng · the body on a canvas: a friendly diagram, never a real picture. Game9K's own drawing. */
(function (root) {
    'use strict';
    var A = root.MealArt, P = root.MealCore, TAU = Math.PI * 2, INK = '#4a2545';
    /** The way down in a 360 × 390 picture (y from -42). The person faces us, so their left is on our right. */
    var LINES = {
        mouth: [[162, 34], [178, 37], [189, 50]],
        gullet: [[189, 50], [190, 70], [191, 88], [204, 106]],
        stomach: [[204, 106], [226, 112], [244, 126], [236, 146], [208, 153], [180, 148]],
        duodenum: [[180, 148], [152, 145], [131, 160], [131, 186], [138, 211]],
        small: [[138, 211], [160, 219], [232, 218], [250, 230], [232, 242], [130, 242], [112, 254], [130, 266], [232, 266], [250, 278], [232, 290], [150, 290], [84, 291]],
        large: [[84, 291], [72, 262], [73, 216], [96, 196], [180, 200], [264, 196], [287, 216], [287, 268], [272, 308], [226, 319], [184, 322], [180, 346]],
    };
    var SIZE = { mouth: 7.6, gullet: 7.2, stomach: 8.4, duodenum: 6.6, small: 6.9, large: 7.6 }, WIDE = { mouth: 9, gullet: 4, stomach: 17, duodenum: 6.2, small: 4.4, large: 6.5 };
    function curve(pts) { // Catmull-Rom, then even steps along it
        var out = [], i, k; for (i = 0; i < pts.length - 1; i++) { var a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (k = 0; k < 14; k++) { var t = k / 14, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(function (j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); })); } }
        out.push(pts[pts.length - 1]); var len = [0]; for (i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
        return { pts: out, len: len, all: len[len.length - 1] };
    }
    var WAY = {}; Object.keys(LINES).forEach(function (k) { WAY[k] = curve(LINES[k]); });
    function on(way, f) { var d = Math.max(0, Math.min(1, f)) * way.all, i = 1; while (i < way.len.length - 1 && way.len[i] < d) i++; var a = way.pts[i - 1], b = way.pts[i], q = (d - way.len[i - 1]) / (way.len[i] - way.len[i - 1] || 1); return { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
    /** Where the tap targets and juices are. */
    var ORGAN = { mouth: [180, 30, 34, 24], stomach: [220, 128, 46, 34], bile: [92, 112, 50, 32], pancreas: [214, 176, 46, 13], small: [182, 254, 74, 44], large: [180, 200, 118, 122] };
    var FROM = { amylase: [212, 176], pepsin: [238, 108], bile: [134, 142], trypsin: [205, 176], lipase: [198, 176] };

    root.MealScene = function (canvas, still, names) {
        names = names || {};
        var c = canvas.getContext('2d'), back = document.createElement('canvas'), W = 0, H = 0, dpr = 1, k = 1, ox = 0, oy = 0, t = 0, key = '', state = null, sprites = {}, bits = [], flights = [], drops = [], chew = 0, gulp = 0, squeeze = {}, pointAt = null, slow = 0, cut = 1, hero = 0;
        function resize() {
            var r = canvas.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2.5, root.devicePixelRatio || 1) * cut;
            canvas.width = back.width = Math.max(1, Math.round(W * dpr)); canvas.height = back.height = Math.max(1, Math.round(H * dpr));
            k = Math.min(W / 322, H / 378); ox = W / 2 - 180 * k; oy = H / 2 - 150 * k; key = ''; sprites = {};
        }
        function world(q) { q.setTransform(dpr * k, 0, 0, dpr * k, ox * dpr, oy * dpr); }
        function px(x, y) { return { x: ox + x * k, y: oy + y * k }; }
        function sprite(kind, step) { // each piece is drawn once, then copied
            var id = kind + step; if (sprites[id]) return sprites[id];
            var s = document.createElement('canvas'), n = Math.ceil(26 * k * dpr); s.width = s.height = n * 2; var q = s.getContext('2d'); q.translate(n, n); q.scale(n / 1.75, n / 1.75); q.scale(1 / 10, 1 / 10); A.piece(q, kind, step, 10, 0.4, ''); sprites[id] = s; return s;
        }
        function drawPiece(kind, step, x, y, r, turn) { c.save(); c.translate(x, y); c.rotate(turn || 0); c.drawImage(sprite(kind, step), -r * 1.75, -r * 1.75, r * 3.5, r * 3.5); c.restore(); }
        function trace(q, way) { q.beginPath(); way.pts.forEach(function (p) { q.lineTo(p[0], p[1]); }); }
        function tube(q, way, w, wall, inside) { q.lineCap = 'round'; q.lineJoin = 'round'; [[INK, w + 4], [wall, w + 1.5], [inside, w - 6]].forEach(function (s) { q.strokeStyle = s[0]; q.lineWidth = s[1]; trace(q, way); q.stroke(); }); }
        function pancreas(q) { q.beginPath(); q.moveTo(150, 170); q.bezierCurveTo(158, 158, 176, 172, 196, 167); q.bezierCurveTo(222, 160, 252, 158, 262, 168); q.bezierCurveTo(262, 180, 232, 180, 206, 184); q.bezierCurveTo(182, 188, 152, 188, 150, 170); q.closePath(); }
        /** Everything that stands still; drawn again only when a helper wakes up. */
        function paintBack() {
            var q = back.getContext('2d'), n = state.n, g; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, back.width, back.height);
            g = q.createLinearGradient(0, 0, 0, back.height); g.addColorStop(0, '#8fd8d2'); g.addColorStop(1, '#4fb3b5'); q.fillStyle = g; q.fillRect(0, 0, back.width, back.height);
            q.setTransform(dpr, 0, 0, dpr, 0, 0); q.fillStyle = 'rgba(255,255,255,.13)'; for (var i = 0; i < 16; i++) { q.beginPath(); q.arc((i * 137 + 40) % (W + 60) - 30, (i * 211 + 60) % (H + 60) - 30, 12 + (i * 29) % 44, 0, TAU); q.fill(); }
            world(q); q.lineJoin = 'round'; q.lineCap = 'round';
            // The child: shirt, shoulders, head. A round friendly shape, the same for everyone.
            q.fillStyle = 'rgba(20,80,86,.18)'; q.beginPath(); q.ellipse(180, 352, 150, 16, 0, 0, TAU); q.fill();
            q.beginPath(); q.moveTo(160, 60); q.lineTo(200, 60); q.bezierCurveTo(204, 82, 250, 74, 292, 88); q.bezierCurveTo(330, 102, 324, 210, 326, 262); q.bezierCurveTo(328, 330, 300, 350, 180, 350); q.bezierCurveTo(60, 350, 32, 330, 34, 262); q.bezierCurveTo(36, 210, 30, 102, 68, 88); q.bezierCurveTo(110, 74, 156, 82, 160, 60); q.closePath();
            g = q.createLinearGradient(0, 60, 0, 350); g.addColorStop(0, '#ffe7d1'); g.addColorStop(1, '#ffd2b2'); q.fillStyle = g; q.fill(); q.lineWidth = 3.4; q.strokeStyle = INK; q.stroke();
            q.save(); q.clip(); q.fillStyle = 'rgba(255,255,255,.4)'; q.beginPath(); q.ellipse(92, 108, 66, 22, -0.3, 0, TAU); q.fill(); q.restore();
            [[133, 14], [227, 14]].forEach(function (p) { A.blob(q, p[0], p[1], 9, 11, '#ffd2b2', INK, 3); });
            q.beginPath(); q.ellipse(180, 13, 48, 46, 0, 0, TAU); g = q.createRadialGradient(165, -4, 6, 180, 13, 52); g.addColorStop(0, '#fff0e2'); g.addColorStop(1, '#ffd2b2'); q.fillStyle = g; q.fill(); q.stroke();
            q.beginPath(); q.moveTo(132, 8); q.bezierCurveTo(126, -50, 234, -50, 228, 8); q.bezierCurveTo(222, -10, 206, -16, 190, -15); q.bezierCurveTo(176, -8, 146, -12, 132, 8); q.closePath(); q.fillStyle = '#5b3345'; q.fill(); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.28)'; q.lineWidth = 4; q.beginPath(); q.arc(180, 6, 38, 3.75, 4.35); q.stroke();
            // Large intestine: a row of pouches behind the coil.
            var way = WAY.large, steps = Math.round(way.all / 14); [[INK, 15.4], ['#f7b08c', 13.4]].forEach(function (s, j) { q.fillStyle = s[0]; for (var i = 0; i <= steps; i++) { var p = on(way, i / steps); q.beginPath(); q.arc(p.x, p.y, i > steps - 2 ? s[1] - 4 : s[1], 0, TAU); q.fill(); } if (j) { q.strokeStyle = '#ffdcc4'; q.lineWidth = 16; trace(q, way); q.stroke(); q.strokeStyle = 'rgba(214,112,76,.35)'; q.lineWidth = 1.6; for (i = 1; i < steps; i++) { p = on(way, (i + 0.5) / steps); q.beginPath(); q.moveTo(p.x + Math.sin(p.a) * 13, p.y - Math.cos(p.a) * 13); q.lineTo(p.x + Math.sin(p.a) * 8, p.y - Math.cos(p.a) * 8); q.moveTo(p.x - Math.sin(p.a) * 13, p.y + Math.cos(p.a) * 13); q.lineTo(p.x - Math.sin(p.a) * 8, p.y + Math.cos(p.a) * 8); q.stroke(); } } });
            // Pancreas, behind the stomach.
            var on2 = n.trypsin || n.lipase; pancreas(q); q.fillStyle = on2 ? '#ffd36b' : '#eadfce'; q.fill(); q.strokeStyle = INK; q.lineWidth = 2.6; q.stroke(); q.strokeStyle = 'rgba(160,100,10,.3)'; q.lineWidth = 1.5; [170, 184, 238, 250].forEach(function (x) { q.beginPath(); q.arc(x, 174, 5, 0.4, 2.6); q.stroke(); });
            tube(q, WAY.duodenum, 24, '#f79a86', '#ffe0d2');
            tube(q, WAY.small, 18.5, '#f79a86', '#ffe0d2');
            // Villi along the wall of the small intestine.
            q.strokeStyle = '#f0806f'; q.lineWidth = 2.1; way = WAY.small; steps = Math.round(way.all / 5.2); for (i = 1; i < steps; i++) { var v = on(way, i / steps), sx = Math.sin(v.a), sy = Math.cos(v.a); q.beginPath(); q.moveTo(v.x + sx * 8, v.y - sy * 8); q.lineTo(v.x + sx * 4.8, v.y - sy * 4.8); q.moveTo(v.x - sx * 8, v.y + sy * 8); q.lineTo(v.x - sx * 4.8, v.y + sy * 4.8); q.stroke(); }
            // Liver with the gallbladder.
            q.save(); q.beginPath(); q.moveTo(44, 124); q.bezierCurveTo(40, 88, 96, 82, 164, 98); q.bezierCurveTo(162, 116, 128, 124, 110, 136); q.bezierCurveTo(82, 152, 46, 150, 44, 124); q.closePath(); g = q.createLinearGradient(50, 86, 100, 150); g.addColorStop(0, n.bile ? '#e59a80' : '#e6d5cb'); g.addColorStop(1, n.bile ? '#bb5f49' : '#cdb9ae'); q.fillStyle = g; q.fill(); q.lineWidth = 2.8; q.strokeStyle = INK; q.stroke(); q.fillStyle = 'rgba(255,255,255,.32)'; q.beginPath(); q.ellipse(76, 102, 20, 5, -0.2, 0, TAU); q.fill(); q.restore();
            A.drop(q, 128, 139, 8.5, n.bile ? '#9ccb3f' : '#d8d9c4'); q.lineWidth = 2.2; q.strokeStyle = INK; q.stroke();
            tube(q, WAY.gullet, 15, '#f79a86', '#ffe0d2');
            // Names, where there is room for letters of 14 pixels.
            if (k > 1.3) { q.font = '800 ' + 14 / k + "px Jakarta, system-ui, sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; [['gullet', 236, 78], ['liver', 68, 160], ['stomach', 292, 98], ['pancreas', 292, 171], ['small', 142, 317], ['large', 80, 317]].forEach(function (l) { var s = names[l[0]]; if (!s) return; var w = q.measureText(s).width + 12 / k; A.round(q, l[1] - w / 2, l[2] - 11 / k, w, 22 / k, 11 / k); q.fillStyle = 'rgba(255,255,255,.82)'; q.fill(); q.fillStyle = INK; q.fillText(s, l[1], l[2] + 0.5 / k); }); q.textBaseline = 'alphabetic'; }
        }
        function stomach(q, s) { q.save(); q.translate(220, 128); q.scale(1 + s * 0.03, 1 - s * 0.035); q.translate(-220, -128); q.beginPath(); q.moveTo(196, 88); q.bezierCurveTo(200, 98, 206, 101, 214, 96); q.bezierCurveTo(236, 86, 268, 96, 268, 124); q.bezierCurveTo(268, 158, 236, 172, 204, 168); q.bezierCurveTo(192, 166, 186, 161, 176, 160); q.lineTo(174, 137); q.bezierCurveTo(186, 134, 194, 138, 198, 130); q.bezierCurveTo(204, 118, 190, 106, 184, 92); q.closePath(); }
        function wave(x, y, r) { bits.push({ x: x, y: y, vx: 0, vy: 0, r: r, life: 0.4, ring: 1, col: '#fff' }); }
        function burst(x, y, col, n) { if (still) return; for (var i = 0; i < n; i++) { var a = Math.random() * TAU, s = 18 + Math.random() * 40; bits.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 12, r: 1.4 + Math.random() * 1.8, life: 0.45 + Math.random() * 0.3, col: col }); } if (bits.length > 160) bits.splice(0, bits.length - 160); }
        /** Where a piece is drawn. */
        function place(p) {
            var z = P.zoneOf(Math.max(0, p.u)), s = P.SPAN[z], f = (Math.max(0, p.u) - s[0]) / (s[1] - s[0]), q = on(WAY[z], f), w = WIDE[z], l = p.lane, wob = Math.sin(t * 2.2 + p.id * 1.7);
            if (z === 'stomach') { var edge = Math.min(1, Math.min(f, 1 - f) * 5); w *= edge; l = l * 0.7 + wob * 0.35; } else l += wob * 0.12;
            if (p.u < 0) { var away = Math.min(1, -p.u / 0.04); q = { x: 162 - away * 40, y: 34 - Math.sin(away * 2.6) * 22, a: 0 }; w = 0; }
            return { x: q.x + Math.sin(q.a) * w * l, y: q.y - Math.cos(q.a) * w * l, r: SIZE[z], z: z, a: q.a };
        }
        /** Keeps the pieces apart: they push each other gently, stay inside their place, and shrink a little in a crowd. */
        function layOut(list, dt) {
            var spots = list.map(function (p) { var q = place(p); q.p = p; q.bx = q.x; q.by = q.y; q.x += p.ox || 0; q.y += p.oy || 0; return q; }), many = {}, ease = Math.min(1, dt * 9);
            spots.forEach(function (q) { many[q.z] = (many[q.z] || 0) + 1; });
            spots.forEach(function (q) { var fit = { stomach: 11, duodenum: 10 }[q.z]; q.want = q.r * (fit && many[q.z] > fit ? Math.max(0.66, Math.sqrt(fit / many[q.z])) : 1); q.r = q.p.size = q.p.size ? q.p.size + (q.want - q.p.size) * ease : q.want; });
            for (var turn = 0; turn < 5; turn++) {
                for (var i = 0; i < spots.length; i++) for (var j = i + 1; j < spots.length; j++) { var a = spots[i], b = spots[j]; if (a.p.u < 0 || b.p.u < 0 || Math.abs(a.p.u - b.p.u) > 0.2) continue; var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, gap = (a.r + b.r) * 0.96 - d; if (gap <= 0) continue; dx *= gap / d / 2; dy *= gap / d / 2; a.x -= dx; a.y -= dy; b.x += dx; b.y += dy; }
                spots.forEach(function (q) {
                    if (q.z === 'stomach') { var ex = (q.x - 229) / (37 - q.r), ey = (q.y - 131) / (38 - q.r), e = Math.hypot(ex, ey), f = (q.p.u - P.SPAN.stomach[0]) / (P.SPAN.stomach[1] - P.SPAN.stomach[0]); if (f > 0.16 && f < 0.8 && e > 1) { q.x = 229 + ex / e * (37 - q.r); q.y = 131 + ey / e * (38 - q.r); } else if (f <= 0.16 || f >= 0.8) { q.x = q.bx + Math.max(-5, Math.min(5, q.x - q.bx)); q.y = q.by + Math.max(-5, Math.min(5, q.y - q.by)); } return; }
                    var s = Math.sin(q.a), c2 = Math.cos(q.a), mx = q.x - q.bx, my = q.y - q.by, along = Math.max(-7, Math.min(7, mx * c2 + my * s)), side = Math.max(-2, Math.min(2, mx * s - my * c2)); q.x = q.bx + along * c2 + side * s; q.y = q.by + along * s - side * c2;
                });
            }
            spots.forEach(function (q) { var p = q.p, tx = q.x - q.bx, ty = q.y - q.by; p.ox = (p.ox || 0) + (tx - (p.ox || 0)) * ease; p.oy = (p.oy || 0) + (ty - (p.oy || 0)) * ease; q.x = q.bx + p.ox; q.y = q.by + p.oy; });
            return spots;
        }
        function draw(dt) {
            if (!W) resize(); if (!W) return;
            var s = state, id = P.IDS.map(function (x) { return s.n[x] ? 1 : 0; }).join('') + canvas.width; if (id !== key) { key = id; paintBack(); }
            c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); world(c); c.lineJoin = 'round'; c.lineCap = 'round';
            var blink = t % 4.2 > 4.05, eating = s.pieces.some(function (p) { return p.u > -0.05 && p.u < P.SPAN.mouth[1]; });
            // face
            [-1, 1].forEach(function (d) { if (blink) { c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(180 + d * 19, 6, 5, 0.3, 2.8); c.stroke(); } else { A.blob(c, 180 + d * 19, 6, 5, 6.4, INK); A.blob(c, 178.6 + d * 19, 3.4, 1.9, 2.2, '#fff'); } A.blob(c, 180 + d * 33, 19, 6.5, 4, 'rgba(255,110,110,.35)'); });
            var open = eating ? 10 + Math.abs(Math.sin(t * 9)) * 5 : 8; c.beginPath(); c.ellipse(180, 32, 27, open, 0, 0, TAU); c.fillStyle = '#8c2f45'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); A.blob(c, 180, 32 + open, 17, 7, '#ff8d92'); c.fillStyle = '#fff'; A.round(c, 158, 32 - open - 3, 44, 7, 3); c.fill(); c.restore();
            // a wave runs down the tubes
            c.globalAlpha = 0.42; c.strokeStyle = '#fff'; ['gullet', 'duodenum', 'small', 'large'].forEach(function (z, i) { var w = [9, 13, 12, 17][i], gap = [1, 1, 5, 4][i]; c.lineWidth = [5, 6, 6, 8][i]; for (var j = 0; j < gap; j++) { var q = on(WAY[z], (t * [0.55, 0.3, 0.05, 0.035][i] + j / gap) % 1), a = Math.sin(q.a) * w / 2, b = Math.cos(q.a) * w / 2; c.beginPath(); c.moveTo(q.x + a, q.y - b); c.lineTo(q.x - a, q.y + b); c.stroke(); } }); c.globalAlpha = 1;
            // stomach, with its juice
            var sq = still ? 0 : Math.sin(t * 2.1) * (0.6 + (squeeze.pepsin || 0) * 2); stomach(c, sq); var g = c.createRadialGradient(222, 108, 8, 226, 128, 60), up = s.n.pepsin; g.addColorStop(0, up ? '#ffd4c9' : '#efe4dc'); g.addColorStop(1, up ? '#f28f86' : '#d5c4bb'); c.fillStyle = g; c.fill(); c.save(); c.clip();
            if (up) { c.fillStyle = 'rgba(255,214,102,.62)'; c.beginPath(); c.moveTo(160, 190); for (var x = 160; x <= 280; x += 8) c.lineTo(x, 127 + Math.sin(x * 0.09 + t * 2.4) * 2.6); c.lineTo(280, 190); c.closePath(); c.fill(); for (var b = 0; b < 5; b++) A.blob(c, 196 + b * 15, 164 - ((t * 11 + b * 9) % 34), 1.7 + b % 2, 1.7 + b % 2, 'rgba(255,255,255,.7)'); }
            c.restore(); c.restore(); stomach(c, sq); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke(); c.restore();
            // faces of the organs, asleep until woken
            A.face(c, 246, 112, 12, up ? '' : 'z', blink); A.face(c, 88, 119, 13, s.n.bile ? '' : 'z', blink); A.face(c, 218, 172, 8.5, s.n.trypsin || s.n.lipase ? '' : 'z', blink);
            if (s.n.bacteria) for (var i = 0; i < Math.min(9, 3 + Math.floor(s.n.bacteria / 6)); i++) { var bp = on(WAY.large, 0.08 + i * 0.1 + Math.sin(t * 0.7 + i) * 0.012); c.save(); c.translate(bp.x + Math.sin(i * 5) * 5, bp.y + Math.cos(i * 3) * 5); c.rotate(i * 1.3 + Math.sin(t + i) * 0.4); c.strokeStyle = i % 3 ? '#4f9e3d' : '#7a62c4'; c.lineWidth = 3.4; c.beginPath(); if (i % 3) { c.moveTo(0, 4.5); c.lineTo(0, 0); c.lineTo(-3.4, -3.6); c.moveTo(0, 0); c.lineTo(3.4, -3.6); } else { c.moveTo(-4, 0); c.lineTo(4, 0); } c.stroke(); c.restore(); }
            // what the food is doing
            var shown = s.pieces.slice().sort(function (a, b) { return a.u - b.u; });
            layOut(shown, dt).forEach(function (q) { var p = q.p, pop = p.pop > 0 ? 1 + p.pop * 0.9 : 1; if (p.pop > 0) p.pop -= dt * 2.4; if (p.id === hero) { c.globalAlpha = 0.85; A.blob(c, q.x, q.y, q.r * 1.55, q.r * 1.55, 'rgba(255,255,255,.75)', '#7c4fd0', 2); c.globalAlpha = 1; } drawPiece(p.k, p.step, q.x, q.y, q.r * pop * (p.id === hero ? 1.12 : 1), Math.sin(t * 2 + p.id) * 0.22); });
            // juices, absorbed bits, sparkles
            drops = drops.filter(function (d) { d.t += dt / d.d; if (d.t >= 1) { burst(d.x2, d.y2, d.col, 5); return false; } if (d.t < 0) return true; var e = d.t, qx = d.x1 + (d.x2 - d.x1) * e, qy = d.y1 + (d.y2 - d.y1) * e - Math.sin(e * Math.PI) * 14; A.drop(c, qx, qy, 4.2, d.col); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke(); return true; });
            flights = flights.filter(function (f) { f.t += dt / 0.75; if (f.t >= 1) return false; var e = f.t * f.t * (3 - 2 * f.t), qx = f.x1 + (f.x2 - f.x1) * e, qy = f.y1 + (f.y2 - f.y1) * e - Math.sin(e * Math.PI) * 26; c.globalAlpha = 1 - Math.max(0, f.t - 0.7) * 2.6; A.blob(c, qx, qy, 7.6, 7.6, f.col, '#fff', 1.6); drawPiece(f.k, f.step, qx, qy, 4.8, 0); c.globalAlpha = 1; return true; });
            bits = bits.filter(function (b) { b.life -= dt; if (b.life <= 0) return false; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 60 * dt * (b.ring ? 0 : 1); c.globalAlpha = Math.min(1, b.life * 3); if (b.word) { c.font = '800 ' + b.r + "px 'Baloo 2', Jakarta, sans-serif"; c.textAlign = 'center'; c.lineWidth = 3.4; c.strokeStyle = '#fff'; c.strokeText(b.word, b.x, b.y); c.fillStyle = b.col; c.fillText(b.word, b.x, b.y); } else if (b.ring) { c.lineWidth = 2.4; c.strokeStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r + (0.4 - b.life) * 34, 0, TAU); c.stroke(); } else A.blob(c, b.x, b.y, b.r, b.r, b.col); c.globalAlpha = 1; return true; });
            if (pointAt) { pointAt.t -= dt; if (pointAt.t <= 0) pointAt = null; else { var o = ORGAN[pointAt.id]; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,' + (0.55 + Math.sin(t * 8) * 0.4) + ')'; c.beginPath(); c.ellipse(o[0], o[1], o[2] + 5, o[3] + 5, 0, 0, TAU); c.stroke(); } }
            Object.keys(squeeze).forEach(function (x) { squeeze[x] = Math.max(0, squeeze[x] - dt * 1.6); });
        }
        function word(x, y, text, col, size) { bits.push({ x: x, y: y, vx: 0, vy: still ? 0 : -24, r: Math.max(14.5 / k, size || 15), life: 1, word: text, ring: 1, col: col }); }
        return {
            set: function (s) { state = s; }, resize: resize, repaint: function () { key = ''; },
            frame: function (dt) { t += dt; draw(dt); if (dt > 0.036) { if (++slow > 50 && cut > 0.55) { cut *= 0.8; slow = 0; resize(); } } else slow = Math.max(0, slow - 1); },
            follow: function (id) { hero = id; }, place: place,
            cut: function (p, helper) { p.pop = 0.35; var q = place(p); burst(q.x, q.y, A.DOSE[helper] || '#fff', 5); },
            dose: function (id, list) { squeeze[id] = 1; list.forEach(function (p, i) { var q = place(p), f = id === 'amylase' && q.z === 'mouth' ? [150, 26] : FROM[id]; p.pop = 0.5; if (still) return; drops.push({ x1: f[0], y1: f[1], x2: q.x, y2: q.y, t: -i * 0.12, d: 0.32, col: A.DOSE[id] }); }); },
            /** Into the blood (red) or the lymph (pale), and up to the bank. */
            absorb: function (p, text) { var q = place(p); wave(q.x, q.y, 4); word(q.x, q.y - 8, text, p.k === 'fat' ? '#b06a00' : '#b3243f', 12); if (still) return; flights.push({ x1: q.x, y1: q.y, x2: (74 - ox) / k, y2: (40 - oy) / k, t: 0, k: p.k, step: p.step, col: p.k === 'fat' ? '#fff1c9' : '#f2576b' }); if (flights.length > 24) flights.shift(); },
            word: function (organ, text, col) { var o = ORGAN[organ]; word(o[0], o[1] - 6, text, col, 15); },
            at: function (x, y) { x = (x - ox) / k; y = (y - oy) / k; var hit = ''; ['mouth', 'bile', 'pancreas', 'stomach', 'small', 'large'].some(function (id) { var o = ORGAN[id]; if (Math.pow((x - o[0]) / (o[2] + 4), 2) + Math.pow((y - o[1]) / (o[3] + 4), 2) < 1) { hit = id; return true; } return false; }); return hit; },
            point: function (id) { pointAt = { id: id, t: 3.4 }; }, screen: function (id) { var o = ORGAN[id]; return px(o[0], o[1]); }, scale: function () { return k; },
            party: function () { burst(180, 200, '#ffc542', 26); burst(180, 200, '#fff', 16); },
        };
    };
    root.MealScene.WAY = WAY;
})(typeof self !== 'undefined' ? self : this);
