/** Chip and the Pea Garden · pea plants, flowers, pods and peas, all drawn by code from a plant's looks. Game9K's own code. */
(function (root) {
    'use strict';
    var TAU = Math.PI * 2;
    var LEAF = ['#3f9d57', '#57b868', '#2c7d45'], POD = { 1: ['#58b34c', '#8ad66c', '#35843a'], 0: ['#f0c53a', '#ffe388', '#c4921d'] }, SEED = { 1: ['#f4c22f', '#fff0a6', '#c98f12'], 0: ['#7cc04a', '#d2f2a0', '#4c8a2c'] };
    function has(o, k, d) { return o[k] === undefined ? d : o[k]; }

    function leaflet(c, x, y, a, len, wide, tone) {
        c.save(); c.translate(x, y); c.rotate(a); var w = len * (wide || 0.36);
        c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.2, -w, len * 0.75, -w, len, 0); c.bezierCurveTo(len * 0.75, w, len * 0.2, w, 0, 0); c.fillStyle = LEAF[tone ? 1 : 0]; c.fill();
        c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.2, w, len * 0.75, w, len, 0); c.closePath(); c.fillStyle = LEAF[tone ? 0 : 2]; c.globalAlpha *= 0.55; c.fill();
        c.restore();
    }
    function tendril(c, x, y, a, len, w) {
        c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#6fbf5c'; c.lineWidth = w; c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.25, len * 0.8, 0); for (var i = 0; i < 16; i++) { var r = len * 0.24 * (1 - i / 18), t = i * 0.55 - 1.4; c.lineTo(len * 0.86 + Math.cos(t) * r, len * 0.16 + Math.sin(t) * r); } c.stroke(); c.restore();
    }
    /** One pea leaf: two pairs of leaflets, then tendrils, narrow leaflets or broad leaflets at the tip. */
    function leaf(c, x, y, a, len, tip) {
        c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = LEAF[0]; c.lineWidth = Math.max(0.8, len * 0.045); c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.08, len * 0.9, 0); c.stroke();
        leaflet(c, len * 0.3, 0, -0.95, len * 0.46, 0.38, 1); leaflet(c, len * 0.3, 0, 0.95, len * 0.46, 0.38, 0); leaflet(c, len * 0.62, 0, -0.8, len * 0.4, 0.38, 1); leaflet(c, len * 0.62, 0, 0.8, len * 0.4, 0.38, 0);
        if (tip === 1) { tendril(c, len * 0.88, 0, -0.5, len * 0.5, len * 0.035); tendril(c, len * 0.88, 0, 0.45, len * 0.44, len * 0.035); }
        else { var w = tip === 'M' ? 0.13 : 0.38, l = len * (tip === 'M' ? 0.42 : 0.38); leaflet(c, len * 0.88, 0, -0.62, l, w, 1); leaflet(c, len * 0.88, 0, 0.62, l, w, 0); leaflet(c, len * 0.9, 0, 0, l * 1.08, w, 1); }
        c.restore();
    }
    function flower(c, x, y, s, purple) {
        var k = purple ? ['#b57be4', '#d9b2f6', '#6f33ad', '#f3e4ff', '#8d55c6'] : ['#ffffff', '#ffffff', '#eef0dc', '#fffef4', '#b9c3a4'];
        c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 0.05; c.strokeStyle = k[4]; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(0, 0.42); c.bezierCurveTo(-0.95, 0.35, -1.15, -0.55, -0.6, -0.82); c.bezierCurveTo(-0.32, -0.95, -0.1, -0.86, 0, -0.68); c.bezierCurveTo(0.1, -0.86, 0.32, -0.95, 0.6, -0.82); c.bezierCurveTo(1.15, -0.55, 0.95, 0.35, 0, 0.42); c.closePath();
        c.fillStyle = k[0]; c.fill(); c.stroke();
        c.beginPath(); c.ellipse(-0.38, -0.42, 0.26, 0.2, -0.5, 0, TAU); c.fillStyle = k[1]; c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1;
        c.fillStyle = k[2]; c.beginPath(); c.ellipse(-0.24, 0.16, 0.27, 0.42, 0.42, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0.24, 0.16, 0.27, 0.42, -0.42, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = k[3]; c.beginPath(); c.ellipse(0, 0.34, 0.15, 0.26, 0, 0, TAU); c.fill();
        c.fillStyle = LEAF[0]; c.beginPath(); c.ellipse(0, 0.62, 0.24, 0.16, 0, 0, TAU); c.fill(); c.restore();
    }
    /** A pod hanging from its stalk at (x, y). Pinched pods hug each seed. */
    function pod(c, x, y, len, a, color, full) {
        var k = POD[color], w = len * 0.17, i, n = 5; c.save(); c.translate(x, y); c.rotate(a);
        function shape(g) {
            c.beginPath();
            if (full) { c.moveTo(0, 0); c.bezierCurveTo(len * 0.15, -w * 1.25 - g, len * 0.8, -w * 1.25 - g, len, -w * 0.15); c.bezierCurveTo(len * 0.86, w * 1.35 + g, len * 0.15, w * 1.35 + g, 0, 0); }
            else { c.moveTo(0, 0); for (i = 0; i < n; i++) c.quadraticCurveTo(len * (0.07 + (i + 0.5) * 0.17), -w * 1.75 - g, len * (0.07 + (i + 1) * 0.17), -w * 0.28); c.lineTo(len, 0); for (i = n; i > 0; i--) c.quadraticCurveTo(len * (0.07 + (i - 0.5) * 0.17), w * 1.75 + g, len * (0.07 + (i - 1) * 0.17), w * 0.28); }
            c.closePath();
        }
        shape(0); var g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, k[1]); g.addColorStop(0.55, k[0]); g.addColorStop(1, k[2]); c.fillStyle = g; c.fill(); c.lineWidth = len * 0.022; c.strokeStyle = k[2]; c.stroke();
        c.globalAlpha *= 0.5; c.fillStyle = k[1]; for (i = 0; i < n; i++) { c.beginPath(); c.ellipse(len * (0.155 + i * 0.17), -w * 0.18, w * (full ? 0.42 : 0.5), w * 0.36, 0, 0, TAU); c.fill(); } c.globalAlpha /= 0.5;
        c.fillStyle = LEAF[0]; c.beginPath(); c.ellipse(0, 0, len * 0.07, len * 0.09, 0, 0, TAU); c.fill(); c.restore();
    }
    function pea(c, x, y, r, round, yellow) {
        var k = SEED[yellow ? 1 : 0], i; c.save(); c.translate(x, y); c.beginPath();
        if (round) c.arc(0, 0, r, 0, TAU); else { for (i = 0; i <= 36; i++) { var t = i / 36 * TAU, q = r * (0.94 + 0.055 * Math.sin(t * 5 + 0.6) + 0.035 * Math.sin(t * 8 + 1)); c[i ? 'lineTo' : 'moveTo'](Math.cos(t) * q, Math.sin(t) * q); } c.closePath(); }
        var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.08); g.addColorStop(0, k[1]); g.addColorStop(0.45, k[0]); g.addColorStop(1, k[2]); c.fillStyle = g; c.fill();
        if (!round) { c.strokeStyle = k[2]; c.lineWidth = Math.max(0.7, r * 0.11); c.lineCap = 'round'; [[-0.55, -0.15, -0.1, -0.35, 0.2, 0.05], [-0.35, 0.45, 0, 0.2, 0.45, 0.5], [0.25, -0.55, 0.35, -0.2, 0.65, -0.1]].forEach(function (p) { c.beginPath(); c.moveTo(p[0] * r, p[1] * r); c.quadraticCurveTo(p[2] * r, p[3] * r, p[4] * r, p[5] * r); c.stroke(); }); }
        else { c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.42, r * 0.2, r * 0.13, -0.6, 0, TAU); c.fill(); }
        c.restore();
    }

    /** A whole plant standing at (x, y). h: height of a tall plant in pixels; o.t time, o.grow 0..1, o.seed for its own pose. */
    function plant(c, x, y, h, look, o) {
        o = o || {}; var tall = has(look, 'Le', 1), full = tall ? 1 : 0.5, H = h * full, u = h / 100, g = o.grow === undefined ? 1 : o.grow, s = o.seed || 0, t = o.t || 0, n = tall ? 7 : 5, i;
        function at(f) { var b = f * H * g, w = Math.pow(f * full, 1.6) * u * 4; return [x + Math.sin(f * 7 + s) * u * 1.7 + Math.sin(t * 1.3 + s) * w * 0.55, y - b]; }
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
        if (o.stick !== false && tall) { c.strokeStyle = '#b98a58'; c.lineWidth = u * 1.9; c.beginPath(); c.moveTo(x + u * 2.6, y); c.lineTo(x + u * 2.6, y - H * 1.02); c.stroke(); c.strokeStyle = '#dcb486'; c.lineWidth = u * 0.6; c.beginPath(); c.moveTo(x + u * 2.2, y); c.lineTo(x + u * 2.2, y - H * 1.02); c.stroke(); }
        var L = u * (tall ? 25 : 22) * Math.min(1, g * 1.2), p;
        for (i = 1; i < n; i += 2) { p = at(i / n * 0.94); leaf(c, p[0], p[1], Math.PI + 0.42 + Math.sin(t * 1.1 + i + s) * 0.05 + (i % 3) * 0.1, L, has(look, 'Tl', 1)); }
        c.strokeStyle = LEAF[2]; c.lineWidth = u * 2.7; c.beginPath(); for (i = 0; i <= 14; i++) { p = at(i / 14); c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } c.stroke(); c.strokeStyle = LEAF[1]; c.lineWidth = u * 1; c.stroke();
        for (i = 0; i < n; i += 2) { p = at((i + 0.7) / n * 0.94); leaf(c, p[0], p[1], -0.42 - (i % 3) * 0.1 + Math.sin(t * 1.2 + i * 2 + s) * 0.05, L, has(look, 'Tl', 1)); }
        for (i = 1; i < n; i++) { p = at(i / n * 0.94); leaflet(c, p[0], p[1], 0.5, u * 9 * g, 0.42, 1); leaflet(c, p[0], p[1], Math.PI - 0.5, u * 9 * g, 0.42, 0); }
        if (g > 0.7) {
            var q = (g - 0.7) / 0.3, sw = Math.sin(t * 1.5 + s) * 0.07;
            (tall ? [[0.3, -1], [0.44, 1], [0.58, -1]] : [[0.3, -1], [0.46, 1]]).forEach(function (d, k) { p = at(d[0]); var px = p[0] + d[1] * u * 8, py = p[1] + u * 1.5; c.strokeStyle = LEAF[0]; c.lineWidth = u * 1.1; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(px, p[1] - u * 4, px, py); c.stroke(); pod(c, px, py, u * 21 * q, Math.PI / 2 - d[1] * 0.28 + sw, has(look, 'Gp', 1), has(look, 'V', 1)); });
            (tall ? [[0.72, 1], [0.85, -1], [0.99, 0.35]] : [[0.72, -1], [0.98, 0.5]]).forEach(function (d, k) { p = at(d[0]); var fx = p[0] + d[1] * u * 10, fy = p[1] - u * 5 + Math.sin(t * 1.4 + k + s) * u * 0.7; c.strokeStyle = LEAF[0]; c.lineWidth = u * 1.1; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + d[1] * u * 7, p[1], fx, fy + u * 4); c.stroke(); flower(c, fx, fy, u * 8.4 * q, has(look, 'A', 1)); });
        }
        c.restore();
    }
    /** Only what a pair of genes changes, filling a square of side s centred at (x, y). */
    function icon(c, loci, vals, x, y, s) {
        var o = {}; loci.forEach(function (l, i) { o[l] = vals[i]; }); var two = loci.join('');
        c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineCap = 'round';
        if (two === 'ALe') { var top = o.Le ? -24 : 8; c.strokeStyle = LEAF[2]; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 48); c.quadraticCurveTo(-3, 20, 0, top); c.stroke(); (o.Le ? [40, 16] : [40]).forEach(function (h) { leaflet(c, 0, h, -0.5, 30, 0.38, 1); leaflet(c, 0, h + 5, Math.PI + 0.5, 30, 0.38, 0); }); flower(c, 0, top - 2, 25, o.A); }
        else if (two === 'RI') pea(c, 0, 0, 40, o.R, o.I);
        else if (two === 'GpV') pod(c, -34, -32, 94, 0.76, o.Gp, o.V);
        else if (two === 'RTl') { leaf(c, -14, 40, -1.05, 70, o.Tl); pea(c, -20, 22, 23, o.R, 1); }
        else { pod(c, -40, 6, 84, 0.36, 1, o.V); flower(c, 8, -20, 27, o.A); }
        c.restore();
    }
    function canvas(w, h, scale) { var e = document.createElement('canvas'), d = scale || Math.min(2, window.devicePixelRatio || 1); e.width = Math.round(w * d); e.height = Math.round(h * d); e.style.width = w + 'px'; e.style.height = h + 'px'; var c = e.getContext('2d'); c.scale(d, d); return { el: e, c: c }; }
    /** A picture of a group for buttons and cards. */
    function picture(loci, vals, size) { var k = canvas(size, size); icon(k.c, loci, vals, size / 2, size / 2, size * 0.94); k.el.setAttribute('aria-hidden', 'true'); return k.el; }
    function portrait(look, w, h) { var k = canvas(w, h); plant(k.c, w / 2, h - 3, h * 0.84, look, { seed: 1.2, stick: false }); k.el.setAttribute('aria-hidden', 'true'); return k.el; }
    root.PeaArt = { plant: plant, flower: flower, pod: pod, pea: pea, leaf: leaf, icon: icon, picture: picture, portrait: portrait, canvas: canvas, leaflet: leaflet };
})(typeof self !== 'undefined' ? self : this);
