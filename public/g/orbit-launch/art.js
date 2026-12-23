/**
 * Chip Phóng Tàu · every picture of the map, drawn by Game9K in the same ink line and flat light as Chip. No image files but ship.svg (Chip's own 9KShip).
 * Earth's land is traced from NASA's Blue Marble (public domain), seen from above Southeast Asia.
 */
(function (root) {
    'use strict';
    var INK = '#1E1B4B', LAND = 'M35 -92L44 -90L48 -86L42 -87L45 -79L40 -79L31 -70L32 -67L37 -67L39 -64L38 -52L32 -46L34 -38L32 -38L27 -44L21 -43L24 -39L23 -36L27 -32L27 -25L21 -16L4 -11L3 -7L9 -1L9 4L5 8L2 8L-3 2L-9 2L-10 -2L-15 -4L-16 -9L-20 -13L-26 -13L-36 -7L-39 -3L-41 6L-44 7L-48 -5L-48 -13L-52 -16L-53 -22L-56 -24L-62 -25L-69 -31L-70 -34L-72 -34L-72 -28L-68 -26L-64 -20L-69 -14L-76 -12L-85 -8L-83 -5L-78 -4L-78 -1L-90 18L-86 35L-88 43L-85 48L-88 48L-94 34L-98 18L-99 -12L-98 -22L-89 -45L-86 -49L-83 -48L-81 -43L-77 -46L-75 -48L-77 -52L-75 -62L-70 -71L-62 -78L-54 -78L-52 -82L-48 -82L-49 -85L-38 -89L-33 -89L-32 -84L-19 -84L-18 -86L-12 -86L-3 -89L2 -89L5 -86L17 -85L19 -88L32 -87L38 -88Z M-65 -64L-72 -61L-72 -58L-69 -57L-68 -55L-65 -57Z M-57 -59L-61 -56L-61 -52L-64 -48L-62 -47L-60 -47L-58 -50Z M46 -44L48 -43L48 -40L45 -38L43 -38L43 -40Z M-85 -23L-87 -18L-85 -14L-83 -15Z M-6 13L-2 15L0 26L3 28L2 33L-3 30L-12 18L-9 18L-4 20Z M22 13L25 14L24 24L22 29L13 29L11 28L9 23L18 18Z M55 24L66 26L69 32L65 32L62 35L57 34L56 29L53 28Z M-81 38L-78 38L-77 52L-81 48Z M48 41L51 41L52 46L54 48L57 48L60 41L62 41L64 48L68 52L68 61L53 75L48 75L47 72L42 71L36 70L18 75L16 60L28 55L36 47L41 46Z M-4 98L9 98L12 100L5 100L-12 100Z';
    var SKIN = {
        moon: ['#F1EEF8', '#C9C4DD', '#8F89B3'], mercury: ['#E3CDB8', '#BFA38E', '#836C6B'], venus: ['#FFE7A6', '#F4B860', '#B96F3C'], earth: ['#6FD0FF', '#2F8DF0', '#1A4DB3'],
        mars: ['#FFA877', '#EE6A3F', '#A23A36'], jupiter: ['#FFE6C4', '#F0B483', '#A4664F'], saturn: ['#FFEBB0', '#F2C66D', '#B07D42'], uranus: ['#D3FBF4', '#86E3E0', '#3E9DB3'],
        neptune: ['#8FB6FF', '#4568F0', '#27339E'], pluto: ['#FBE8D6', '#DDB598', '#94685F'], comet: ['#C9CBE0', '#9294B8', '#5A5A86'],
    };
    var GLOW = { moon: '#E9E4FF', mercury: '#F0D5BE', venus: '#FFD27A', earth: '#7CD7FF', mars: '#FF9A6B', jupiter: '#FFCF9E', saturn: '#FFE08F', uranus: '#A8F5EE', neptune: '#7F9DFF', pluto: '#FFE3C9', comet: '#A9F0FF', station: '#FFD84D' };

    function rnd(seed) { var a = seed; return function () { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
    function dot(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); }
    function blob(c, x, y, rx, ry, turn, f) { c.beginPath(); c.ellipse(x, y, rx, ry, turn || 0, 0, 7); c.fillStyle = f; c.fill(); }
    /** A band round a planet that is seen slightly from above: it sags in the middle and has a soft wave. */
    function band(c, y0, y1, f, wave, seed) {
        c.beginPath(); var i, x, n = 28, ph = seed || 0;
        function sag(x, y) { return y + (1 - x * x) * 0.1 + Math.sin(x * 9 + ph) * (wave || 0); }
        for (i = 0; i <= n; i++) { x = -1.05 + 2.1 * i / n; c[i ? 'lineTo' : 'moveTo'](x, sag(x, y0)); }
        for (i = n; i >= 0; i--) { x = -1.05 + 2.1 * i / n; c.lineTo(x, sag(x, y1)); }
        c.closePath(); c.fillStyle = f; c.fill();
    }
    function crater(c, x, y, r, dark, light) { dot(c, x, y, r, dark); c.beginPath(); c.arc(x + r * 0.14, y + r * 0.16, r * 0.84, 0, 7); c.fillStyle = light; c.fill(); }

    var FACE = {
        moon: function (c, s) {
            [[-0.28, -0.38, 0.36, 0.28, 0.3], [0.2, -0.3, 0.26, 0.22, 0], [0.42, -0.02, 0.2, 0.26, 0.4], [-0.5, 0.1, 0.26, 0.4, 0.2], [-0.1, 0.12, 0.2, 0.15, 0]].forEach(function (m) { blob(c, m[0], m[1], m[2], m[3], m[4], '#ABA5C9'); });
            [[0.1, 0.64, 0.13], [0.52, 0.45, 0.1], [-0.34, 0.6, 0.09], [0.7, -0.34, 0.08], [-0.02, -0.72, 0.1], [0.26, 0.28, 0.07]].forEach(function (k) { crater(c, k[0], k[1], k[2], '#9A94BC', '#DAD5EA'); });
        },
        mercury: function (c) {
            [[-0.4, -0.3, 0.2], [0.24, -0.5, 0.15], [0.44, 0.06, 0.22], [-0.12, 0.22, 0.17], [-0.6, 0.3, 0.12], [0.16, 0.62, 0.16], [0.02, -0.16, 0.09], [-0.3, 0.66, 0.09], [0.66, -0.4, 0.09], [-0.12, -0.72, 0.09]].forEach(function (k) { crater(c, k[0], k[1], k[2], '#9C8276', '#D2B8A3'); });
        },
        venus: function (c) { band(c, -0.72, -0.5, '#FFF2C9', 0.05, 1); band(c, -0.34, -0.12, '#E79C4B', 0.07, 2); band(c, 0.02, 0.16, '#FFE3A0', 0.06, 4); band(c, 0.3, 0.52, '#DE8F47', 0.07, 5.2); band(c, 0.66, 0.8, '#FFD98A', 0.05, 0.4); },
        earth: function (c) {
            c.save(); c.scale(0.01, 0.01); var p = new Path2D(LAND); c.fillStyle = '#5CC46B'; c.fill(p); c.lineWidth = 3; c.strokeStyle = '#2E9A57'; c.stroke(p); c.restore();
            blob(c, -0.02, -0.52, 0.3, 0.12, -0.1, 'rgba(236,205,130,.85)'); blob(c, -0.72, -0.34, 0.16, 0.12, 0.3, 'rgba(236,205,130,.85)'); blob(c, 0.5, 0.56, 0.17, 0.09, 0, 'rgba(236,190,120,.8)');
            band(c, -1.1, -0.93, '#fff', 0.01, 1); band(c, 0.86, 1.1, '#fff', 0.01, 2);
            c.globalAlpha = 0.9; [[-0.5, 0.34, 0.24, 0.055], [-0.32, 0.4, 0.2, 0.05], [0.46, 0.06, 0.24, 0.055], [0.6, 0.12, 0.17, 0.045], [0.1, -0.26, 0.2, 0.045], [-0.06, 0.66, 0.26, 0.05], [0.7, -0.42, 0.18, 0.05]].forEach(function (k) { blob(c, k[0], k[1], k[2], k[3], -0.08, '#fff'); }); c.globalAlpha = 1;
        },
        mars: function (c) {
            blob(c, 0.1, -0.2, 0.5, 0.16, 0.15, '#B8463A'); blob(c, 0.44, 0.02, 0.2, 0.28, 0.5, '#B8463A'); blob(c, -0.46, 0.34, 0.4, 0.13, -0.2, '#C34E3B'); blob(c, 0.24, 0.6, 0.32, 0.1, 0.1, '#C34E3B');
            c.beginPath(); c.moveTo(-0.6, 0.12); c.lineTo(-0.38, 0.06); c.lineTo(-0.2, 0.1); c.lineTo(0.02, 0.02); c.lineTo(0.14, 0.05); c.lineWidth = 0.05; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#8E2F33'; c.stroke();
            crater(c, -0.6, -0.26, 0.13, '#C9523A', '#FF9A6E'); crater(c, -0.34, -0.42, 0.08, '#C9523A', '#FF9A6E'); band(c, -1.1, -0.86, '#FFF6EC', 0.02, 1); band(c, 0.88, 1.1, '#FFE9DC', 0.02, 1);
        },
        jupiter: function (c) {
            band(c, -1.1, -0.8, '#C08A74', 0.01, 0); band(c, -0.66, -0.56, '#D99B74', 0.012, 2); band(c, -0.42, -0.17, '#B9684B', 0.02, 1); band(c, -0.36, -0.3, '#D98C62', 0.03, 3); band(c, -0.08, 0.04, '#FFF6E6', 0.014, 4);
            band(c, 0.12, 0.34, '#C4754F', 0.022, 2.4); band(c, 0.2, 0.25, '#E7A273', 0.03, 0.4); band(c, 0.5, 0.58, '#D99B74', 0.012, 1); band(c, 0.72, 1.1, '#B98772', 0.01, 5);
            blob(c, 0.36, 0.42, 0.25, 0.145, 0, '#FFEBD2'); blob(c, 0.36, 0.42, 0.2, 0.108, 0, '#D8492F'); blob(c, 0.35, 0.41, 0.11, 0.05, 0, '#F27C56'); [[-0.5, 0.5, 0.05], [-0.3, 0.52, 0.04], [-0.12, 0.53, 0.045]].forEach(function (k) { blob(c, k[0], k[1], k[2] * 1.5, k[2], 0, '#FFF6E6'); });
        },
        saturn: function (c) { band(c, -1.1, -0.72, '#C99A55', 0, 0); band(c, -0.5, -0.34, '#E0AE5B', 0.006, 0); band(c, -0.16, 0, '#FFF4CC', 0.006, 1); band(c, 0.12, 0.3, '#DCA656', 0.006, 0); band(c, 0.46, 0.56, '#FFE9A8', 0.006, 0); band(c, 0.7, 1.1, '#C4924E', 0, 0); },
        uranus: function (c) { c.save(); c.rotate(1.4); band(c, -1.1, -0.6, '#B6F4EE', 0, 0); band(c, -0.2, 0.02, '#74D6D8', 0, 0); band(c, 0.4, 0.62, '#A3EFEA', 0, 0); c.restore(); },
        neptune: function (c) { band(c, -0.7, -0.5, '#5F86FF', 0.02, 0); band(c, -0.14, 0.1, '#3450D4', 0.02, 2); band(c, 0.5, 0.7, '#5C80FA', 0.02, 1); blob(c, -0.24, 0.2, 0.24, 0.13, 0, '#2A3CB4'); blob(c, -0.2, 0.34, 0.2, 0.03, 0, '#fff'); blob(c, 0.34, -0.36, 0.24, 0.032, 0.04, '#fff'); blob(c, 0.5, 0.52, 0.17, 0.028, 0, '#fff'); },
        pluto: function (c) {
            blob(c, -0.56, 0.18, 0.4, 0.2, 0.1, '#8E5C52'); blob(c, 0.66, 0.4, 0.3, 0.14, 0.2, '#A97765'); band(c, -1.1, -0.74, '#F3CFAE', 0.02, 0);
            c.beginPath(); c.moveTo(0.16, 0.62); c.bezierCurveTo(-0.5, 0.24, -0.34, -0.36, 0.02, -0.26); c.bezierCurveTo(0.14, -0.23, 0.2, -0.14, 0.22, -0.06); c.bezierCurveTo(0.3, -0.3, 0.74, -0.3, 0.7, 0.06); c.bezierCurveTo(0.67, 0.3, 0.4, 0.42, 0.16, 0.62); c.fillStyle = '#FFF8EE'; c.fill();
        },
    };
    function shade(c, id) { // flat light from the upper left, a shadow on the far side, one bright patch
        var k = SKIN[id]; c.save(); c.globalCompositeOperation = 'multiply'; c.beginPath(); c.rect(-1.2, -1.2, 2.4, 2.4); c.moveTo(0.77, -0.24); c.arc(-0.26, -0.24, 1.03, 0, 6.2832, true); c.fillStyle = k[2]; c.globalAlpha = 0.5; c.fill();
        c.beginPath(); c.rect(-1.2, -1.2, 2.4, 2.4); c.moveTo(0.66, -0.46); c.arc(-0.5, -0.46, 1.16, 0, 6.2832, true); c.globalAlpha = 0.45; c.fill(); c.restore();
        c.save(); c.globalAlpha = 0.55; blob(c, -0.5, -0.56, 0.2, 0.1, -0.75, '#fff'); dot(c, -0.72, -0.3, 0.05, '#fff'); c.restore();
    }
    function ringOf(c, front) { // Saturn: C, B, the Cassini gap, A
        c.save(); c.rotate(-0.24); c.scale(1, 0.3); c.beginPath(); c.rect(-3, front ? 0 : -9, 6, 9); c.clip();
        [[2.3, 0.045, INK], [2.13, 0.3, '#E7C892'], [1.93, 0.07, '#6B4B45'], [1.7, 0.42, '#FFE9B8'], [1.62, 0.05, '#D8AE6C'], [1.4, 0.18, '#C69A63'], [1.29, 0.05, INK]].forEach(function (r) { c.beginPath(); c.arc(0, 0, r[0], 0, 7); c.lineWidth = r[1]; c.strokeStyle = r[2]; c.stroke(); });
        c.restore();
    }
    function rock(c) {
        function shape(g) { c.beginPath(); c.moveTo(-1.15, 0.1); c.bezierCurveTo(-1.3, -0.5, -0.8, -0.86, -0.36, -0.66); c.bezierCurveTo(-0.16, -0.56, -0.1, -0.4, 0.1, -0.42); c.bezierCurveTo(0.36, -0.86, 0.96, -0.66, 1.05, -0.2); c.bezierCurveTo(1.14, 0.3, 0.7, 0.5, 0.36, 0.34); c.bezierCurveTo(0.16, 0.26, 0.1, 0.4, -0.06, 0.6); c.bezierCurveTo(-0.4, 0.96, -1.05, 0.76, -1.15, 0.1); if (g) { c.fillStyle = g; c.fill(); } }
        c.save(); shape(SKIN.comet[0]); c.clip(); blob(c, -0.3, 0.6, 0.9, 0.42, -0.3, SKIN.comet[1]); blob(c, 0.8, 0.3, 0.5, 0.36, -0.4, SKIN.comet[1]); crater(c, -0.62, -0.16, 0.2, SKIN.comet[2], '#B7B9D6'); crater(c, -0.3, 0.3, 0.12, SKIN.comet[2], '#A6A8C8'); crater(c, 0.62, -0.24, 0.15, SKIN.comet[2], '#B7B9D6'); crater(c, 0.02, -0.1, 0.08, SKIN.comet[2], '#B7B9D6'); c.restore();
        shape(); c.lineWidth = 0.13; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
    }
    function box(c, x, y, w, h, r, f) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = f; c.fill(); c.stroke(); }
    function dock(c) { // the 9K station: two solar wings and a round window
        c.lineWidth = 0.1; c.strokeStyle = INK; c.lineJoin = 'round'; box(c, -1.55, -0.1, 3.1, 0.2, 0.08, '#CBD5E1');
        [-1, 1].forEach(function (s) { box(c, s > 0 ? 0.92 : -1.72, -0.72, 0.8, 1.44, 0.1, '#2563EB'); c.save(); c.lineWidth = 0.05; c.strokeStyle = '#93C5FD'; for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(s > 0 ? 0.97 : -1.67, -0.72 + i * 0.36); c.lineTo(s > 0 ? 1.67 : -0.97, -0.72 + i * 0.36); c.stroke(); } c.beginPath(); c.moveTo(s * 1.32, -0.67); c.lineTo(s * 1.32, 0.67); c.stroke(); c.restore(); });
        box(c, -0.3, -0.98, 0.6, 0.36, 0.1, '#F97316'); box(c, -0.3, 0.62, 0.6, 0.36, 0.1, '#F97316'); dot(c, 0, 0, 0.72, '#F1F5F9'); c.stroke(); c.save(); c.globalAlpha = 0.5; c.beginPath(); c.arc(0, 0, 0.67, -0.3, 1.9); c.arc(-0.2, -0.16, 0.62, 1.7, -0.1, true); c.fillStyle = '#94A3B8'; c.fill(); c.restore();
        dot(c, 0, 0, 0.36, '#FFD84D'); c.stroke(); c.beginPath(); c.arc(0, 0, 0.22, 3.3, 4.6); c.lineWidth = 0.08; c.strokeStyle = '#fff'; c.stroke();
    }
    var kept = {};
    /** A body drawn once at this size, then stamped every frame. Returns { pic, half }: half the picture's side in the same pixels as r. */
    function sprite(id, r) {
        r = Math.max(4, Math.round(r)); var key = id + r; if (kept[key]) return kept[key];
        var wide = id === 'saturn' ? 2.55 : id === 'station' ? 2 : 1.75, half = Math.ceil(r * wide), pic = document.createElement('canvas'), c; pic.width = pic.height = half * 2; c = pic.getContext('2d'); c.translate(half, half); c.scale(r, r);
        if (id !== 'comet') { var g = c.createRadialGradient(0, 0, 0.9, 0, 0, 1.7); g.addColorStop(0, GLOW[id] + '88'); g.addColorStop(0.35, GLOW[id] + '33'); g.addColorStop(1, GLOW[id] + '00'); c.fillStyle = g; c.fillRect(-1.7, -1.7, 3.4, 3.4); }
        if (id === 'comet') rock(c); else if (id === 'station') dock(c); else {
            if (id === 'saturn') ringOf(c, false);
            c.save(); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.clip(); var l = c.createLinearGradient(-0.7, -0.8, 0.6, 0.9); l.addColorStop(0, SKIN[id][0]); l.addColorStop(0.55, SKIN[id][1]); l.addColorStop(1, SKIN[id][1]); c.fillStyle = l; c.fillRect(-1, -1, 2, 2); FACE[id](c); shade(c, id); c.restore();
            c.beginPath(); c.arc(0, 0, 0.985, 0, 7); c.lineWidth = Math.max(0.05, 2.2 / r); c.strokeStyle = INK; c.stroke();
            if (id === 'saturn') ringOf(c, true);
        }
        return (kept[key] = { pic: pic, half: half });
    }
    function forget() { kept = {}; }

    /** The sky behind the map, one picture for each chapter. */
    var SKY = [['#14123F', '#2B1F6B', '#5B2A86', '#1C6E93'], ['#10163F', '#1C2E77', '#3A3EA8', '#B0457E'], ['#1B0F3A', '#42206F', '#8A2F6C', '#D9683C'], ['#07182F', '#0F3A5C', '#1F6B7D', '#6B3FA0']];
    function sky(w, h, scale, look) {
        var pic = document.createElement('canvas'), c, k = SKY[look % 4], r = rnd(77 + look * 991), i, x, y, g, big = Math.max(w, h); pic.width = Math.max(1, Math.round(w * scale)); pic.height = Math.max(1, Math.round(h * scale)); c = pic.getContext('2d'); c.scale(scale, scale);
        g = c.createLinearGradient(0, 0, w * 0.5, h); g.addColorStop(0, k[0]); g.addColorStop(0.55, k[1]); g.addColorStop(1, k[0]); c.fillStyle = g; c.fillRect(0, 0, w, h);
        [[0.14, 0.24, 0.6, k[2], 0.6], [0.9, 0.62, 0.62, k[3], 0.42], [0.42, 0.98, 0.5, k[2], 0.4], [0.78, 0.06, 0.36, k[3], 0.24]].forEach(function (n) { g = c.createRadialGradient(n[0] * w, n[1] * h, 0, n[0] * w, n[1] * h, n[2] * big * 0.8); g.addColorStop(0, n[3]); g.addColorStop(1, n[3] + '00'); c.globalAlpha = n[4]; c.fillStyle = g; c.fillRect(0, 0, w, h); });
        // drifts of dust: soft puffs along a few slanting lanes
        for (i = 0; i < 4; i++) { x = r() * w * 0.7 - w * 0.1; y = r() * h; for (var m = 0; m < 12; m++) { var d = big * (0.05 + r() * 0.07); g = c.createRadialGradient(x, y, 0, x, y, d); g.addColorStop(0, i % 2 ? k[3] : '#C9B8FF'); g.addColorStop(1, (i % 2 ? k[3] : '#C9B8FF') + '00'); c.globalAlpha = 0.11; c.fillStyle = g; c.fillRect(x - d, y - d, d * 2, d * 2); x += big * 0.05; y += (r() - 0.62) * big * 0.05; } }
        var n = Math.round(w * h / 1500); for (i = 0; i < n; i++) { c.globalAlpha = 0.25 + r() * 0.6; dot(c, r() * w, r() * h, 0.4 + r() * 0.9, r() < 0.2 ? '#FFE3A3' : r() < 0.3 ? '#A9D8FF' : '#fff'); }
        n = Math.round(w * h / 24000); for (i = 0; i < n; i++) { c.globalAlpha = 0.85; star(c, r() * w, r() * h, 2.4 + r() * 3.4, r() < 0.5 ? '#FFE9B0' : '#fff'); }
        c.globalAlpha = 1; return pic;
    }
    function star(c, x, y, r, f) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fillStyle = f; c.fill(); }
    function five(c, x, y, r, f, line) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.5 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } c.closePath(); c.lineJoin = 'round'; if (line) { c.lineWidth = r * 0.34; c.strokeStyle = line; c.stroke(); } c.fillStyle = f; c.fill(); }
    function camera(c, x, y, s, done) { // a little camera, or a tick when the photo is taken
        c.save(); c.translate(x, y); c.scale(s, s); dot(c, 0, 0, 1, done ? '#34D399' : '#FFD84D'); c.lineWidth = 0.17; c.strokeStyle = INK; c.stroke(); c.lineCap = c.lineJoin = 'round';
        if (done) { c.beginPath(); c.moveTo(-0.42, 0.04); c.lineTo(-0.1, 0.36); c.lineTo(0.46, -0.3); c.lineWidth = 0.24; c.stroke(); } else { c.fillStyle = INK; c.fillRect(-0.55, -0.3, 1.1, 0.75); c.fillRect(-0.22, -0.48, 0.44, 0.24); dot(c, 0, 0.07, 0.25, '#FFD84D'); }
        c.restore();
    }
    root.OrbitArt = { INK: INK, GLOW: GLOW, SKIN: SKIN, sprite: sprite, forget: forget, sky: sky, star: star, five: five, camera: camera, dot: dot };
})(window);
