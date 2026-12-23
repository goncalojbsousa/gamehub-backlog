/** Winter Bells · every picture except the family's faces (svg) is drawn here. */
(function (root) {
    'use strict';
    var INK = '#1b1a4b', COLORS = ['#ef4468', '#f0731f', '#c98a00', '#1f9d62', '#0f9aa8', '#2f74ee', '#7a58ee', '#cf49b8'];
    var TAU = Math.PI * 2;
    /** Same numbers every time: the town must not move between two frames or two screens. */
    function dice(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
    function grad(c, x0, y0, x1, y1, list) { var g = c.createLinearGradient(x0, y0, x1, y1); list.forEach(function (s, i) { g.addColorStop(i / (list.length - 1), s); }); return g; }
    function path(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function sheet(w, h, dpr) { var n = document.createElement('canvas'); n.width = Math.max(1, Math.ceil(w * dpr)); n.height = Math.max(1, Math.ceil(h * dpr)); var c = n.getContext('2d'); c.scale(dpr, dpr); return { n: n, c: c }; }

    var WALLS = [['#7b4a86', '#5c3a78'], ['#3f6aa8', '#30508c'], ['#a5505e', '#7f3d56'], ['#3f8583', '#2f656f'], ['#6b5bb0', '#4d4390'], ['#a96a46', '#80503f']];
    /** One house: wall, snowy roof, chimney, door. Its windows go into list. */
    function house(c, x, base, w, h, i, list, far) {
        var wall = WALLS[i % WALLS.length], roof = h * 0.42, top = base - h, k = i % 3, eave = w * 0.1;
        c.fillStyle = far ? '#2b3170' : wall[1]; if (i % 2 === 0) { c.fillRect(x + w * 0.68, top - roof * 0.72, w * 0.13, roof * 0.7); c.fillStyle = far ? '#8f9bd0' : '#eef4ff'; path(c, x + w * 0.65, top - roof * 0.8, w * 0.19, h * 0.07, h * 0.03); c.fill(); }
        c.fillStyle = far ? '#2b3170' : grad(c, x, top, x, base, wall); c.fillRect(x, top - 1, w, h + 1);
        function shape(up) { // the roof: gable, stepped gable's cousin with a curve, or hipped
            c.beginPath(); c.moveTo(x - eave, top + h * 0.03);
            if (k === 0) { c.lineTo(x + w / 2, top - roof - up); c.lineTo(x + w + eave, top + h * 0.03); }
            else if (k === 1) { c.quadraticCurveTo(x + w * 0.34, top - roof * 0.42, x + w / 2, top - roof * 1.12 - up); c.quadraticCurveTo(x + w * 0.66, top - roof * 0.42, x + w + eave, top + h * 0.03); }
            else { c.lineTo(x + w * 0.2, top - roof * 0.78 - up); c.lineTo(x + w * 0.8, top - roof * 0.78 - up); c.lineTo(x + w + eave, top + h * 0.03); }
            c.closePath();
        }
        if (!far) { c.fillStyle = wall[1]; shape(0); c.fill(); if (k !== 2) { c.fillStyle = wall[0]; c.beginPath(); c.moveTo(x + w * 0.12, top + h * 0.03); c.lineTo(x + w / 2, top - roof * 0.74); c.lineTo(x + w * 0.88, top + h * 0.03); c.closePath(); c.fill(); } }
        // snow lies along the slopes and hangs over the edge
        c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = far ? '#7f8cc8' : '#f4f8ff'; c.lineWidth = Math.max(2, h * (far ? 0.05 : 0.085)); c.beginPath();
        if (k === 2) { c.moveTo(x - eave, top); c.lineTo(x + w * 0.2, top - roof * 0.78); c.lineTo(x + w * 0.8, top - roof * 0.78); c.lineTo(x + w + eave, top); }
        else if (k === 1) { c.moveTo(x - eave, top); c.quadraticCurveTo(x + w * 0.34, top - roof * 0.42, x + w / 2, top - roof * 1.12); c.quadraticCurveTo(x + w * 0.66, top - roof * 0.42, x + w + eave, top); }
        else { c.moveTo(x - eave, top); c.lineTo(x + w / 2, top - roof); c.lineTo(x + w + eave, top); }
        c.stroke(); if (far) { list && list.push({ x: x + w * 0.38, y: top + h * 0.3, w: w * 0.24, h: h * 0.24, far: true }); return; }
        if (k === 2) { c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(x - eave, top); c.lineTo(x + w * 0.2, top - roof * 0.78); c.lineTo(x + w * 0.8, top - roof * 0.78); c.lineTo(x + w + eave, top); c.quadraticCurveTo(x + w * 0.8, top - roof * 0.12, x + w * 0.62, top - roof * 0.1); c.quadraticCurveTo(x + w * 0.45, top - roof * 0.3, x + w * 0.3, top - roof * 0.08); c.closePath(); c.fill(); }
        var cols = w > h * 0.95 ? 3 : 2, rows = h > w * 1.12 ? 3 : 2, ww = w * (cols === 3 ? 0.18 : 0.24), wh = h * (rows === 3 ? 0.17 : 0.24), dw = w * 0.2, dh = h * 0.3, door = i % 2 ? 0 : cols - 1;
        for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) {
            var cx = x + w * (q + 0.5) / cols, cy = top + h * (0.09 + r * (0.84 / rows));
            if (r === rows - 1 && q === door) { c.fillStyle = '#3c2450'; path(c, cx - dw / 2, base - dh, dw, dh + 2, dw * 0.3); c.fill(); c.strokeStyle = '#2f8a5b'; c.lineWidth = Math.max(2, dw * 0.13); c.beginPath(); c.arc(cx, base - dh * 0.62, dw * 0.2, 0, TAU); c.stroke(); continue; }
            list.push({ x: cx - ww / 2, y: cy, w: ww, h: wh, house: i });
        }
        if (k !== 2) list.push({ x: x + w * 0.42, y: top - roof * 0.42, w: w * 0.16, h: w * 0.16, round: true, house: i });
        for (var s = 0; s < 3; s++) { c.fillStyle = '#eef4ff'; c.beginPath(); c.ellipse(x + w * (s * 0.5), base + 1, w * 0.2, h * 0.05, 0, 0, TAU); c.fill(); }
    }
    function pane(c, p, lit) {
        if (p.bulb) { if (!lit) return; var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.w * 2.6); g.addColorStop(0, p.color + 'cc'); g.addColorStop(1, p.color + '00'); c.fillStyle = g; c.fillRect(p.x - p.w * 3, p.y - p.w * 3, p.w * 6, p.w * 6); c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.w * 0.62, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(p.x - p.w * 0.18, p.y - p.w * 0.2, p.w * 0.2, 0, TAU); c.fill(); return; }
        var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
        if (lit) { var r = Math.max(p.w, p.h) * 1.7, h = c.createRadialGradient(cx, cy, 0, cx, cy, r); h.addColorStop(0, 'rgba(255,200,90,.6)'); h.addColorStop(1, 'rgba(255,180,70,0)'); c.fillStyle = h; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
        c.fillStyle = lit ? grad(c, p.x, p.y, p.x, p.y + p.h, ['#fff3c4', '#ffc648']) : p.far ? '#1d2258' : '#262659';
        if (p.round) { c.beginPath(); c.arc(cx, cy, p.w / 2, 0, TAU); } else path(c, p.x, p.y, p.w, p.h, p.w * 0.16); c.fill(); if (p.far) return;
        c.strokeStyle = lit ? '#a8642a' : '#14143c'; c.lineWidth = Math.max(1, p.w * 0.08); c.stroke(); c.beginPath(); c.moveTo(cx, p.y); c.lineTo(cx, p.y + p.h); c.moveTo(p.x, cy); c.lineTo(p.x + p.w, cy); c.stroke();
        if (!p.round) { c.fillStyle = '#f4f8ff'; path(c, p.x - p.w * 0.1, p.y + p.h - p.h * 0.02, p.w * 1.2, Math.max(2, p.h * 0.12), p.h * 0.05); c.fill(); }
    }
    function star(c, x, y, r, points, inner) { c.beginPath(); for (var i = 0; i < points * 2; i++) { var a = i * Math.PI / points - Math.PI / 2, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
    function fir(c, x, base, h, list, plain) {
        c.fillStyle = '#5a3a35'; c.fillRect(x - h * 0.05, base - h * 0.14, h * 0.1, h * 0.14);
        for (var i = 0; i < 4; i++) {
            var w = h * (0.42 - i * 0.085), y = base - h * (0.1 + i * 0.2), up = h * 0.32;
            c.fillStyle = grad(c, x - w, 0, x + w, 0, plain ? ['#24477a', '#1d3768'] : ['#2b8a5c', '#176046']); c.beginPath(); c.moveTo(x, y - up); c.quadraticCurveTo(x + w * 0.3, y - up * 0.35, x + w, y); c.quadraticCurveTo(x, y + h * 0.05, x - w, y); c.quadraticCurveTo(x - w * 0.3, y - up * 0.35, x, y - up); c.fill();
            c.strokeStyle = plain ? '#8fa6da' : '#f0f7ff'; c.lineWidth = h * 0.024; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * 0.93, y - h * 0.005); c.quadraticCurveTo(x - w * 0.5, y - up * 0.22, x - w * 0.22, y - up * 0.42); c.stroke();
            if (list) for (var b = 0; b < 4 - i * 0.7; b++) { var n = Math.ceil(4 - i * 0.7); list.push({ bulb: true, x: x + w * 1.35 * ((b + 0.5) / n - 0.5), y: y - h * 0.035 - Math.abs((b + 0.5) / n - 0.5) * -h * 0.02, w: h * 0.036, h: h * 0.036, color: COLORS[[0, 2, 5, 3, 7, 1][(b * 2 + i) % 6]] === '#c98a00' ? '#ffd45a' : ['#ff6f8d', '#ffd45a', '#6fb1ff', '#6fe0a8', '#f58ce4', '#ffa261'][(b * 2 + i) % 6] }); }
        }
    }
    /**
     * The town on a winter night, w × h, snow starting at ground. → { dark, panes, star: {x, y}, light(i) }.
     * dark is the picture with every window off; panes are lit one by one on top of it.
     */
    function town(w, h, ground, dpr) {
        var s = sheet(w, h, dpr), c = s.c, rnd = dice(20261224), panes = [], low = Math.min(ground * 0.4, w * 0.3, 270), i;
        c.fillStyle = grad(c, 0, 0, 0, ground, ['#0e1140', '#1f2a72', '#3c4a9e', '#7b77c2']); c.fillRect(0, 0, w, h);
        for (i = 0; i < 90; i++) { var sx = rnd() * w, sy = rnd() * ground * 0.72, r = rnd() * 1.1 + 0.4; c.fillStyle = 'rgba(255,255,255,' + (0.35 + rnd() * 0.6) + ')'; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill(); }
        var mr = Math.min(w, ground) * 0.07, mx = w * 0.84, my = h < 480 ? mr + 56 : Math.max(mr + 128, ground * 0.3), glow = c.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 4); glow.addColorStop(0, 'rgba(255,244,214,.4)'); glow.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = glow; c.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
        c.fillStyle = '#fff6df'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill(); c.fillStyle = 'rgba(214,196,160,.45)'; [[-0.3, -0.2, 0.2], [0.25, 0.3, 0.26], [0.35, -0.35, 0.13]].forEach(function (q) { c.beginPath(); c.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, TAU); c.fill(); });
        function hill(y, amp, color, phase) { c.fillStyle = color; c.beginPath(); c.moveTo(0, h); for (var x = 0; x <= w + 12; x += 12) c.lineTo(x, y + Math.sin(x / w * 5 + phase) * amp + Math.sin(x / w * 11 + phase * 2) * amp * 0.3); c.lineTo(w, h); c.closePath(); c.fill(); }
        hill(ground - low * 1.05, low * 0.16, '#5663b0', 1); hill(ground - low * 0.72, low * 0.13, '#465099', 3.2);
        for (i = 0; i < Math.ceil(w / (low * 0.34)); i++) { var fx = (i + rnd() * 0.5) * low * 0.34; if (rnd() < 0.5) fir(c, fx, ground - low * 0.5 + rnd() * 6, low * (0.3 + rnd() * 0.14), null, true); else house(c, fx, ground - low * 0.42, low * 0.2, low * 0.17, i, panes, true); }
        hill(ground - low * 0.1, low * 0.03, '#dbe6fb', 2);
        var gap = low * 0.96, side = Math.ceil((w / 2) / (low * 0.7)) + 1, near = [];
        for (var d = -1; d <= 1; d += 2) for (i = 0; i < side; i++) { var hw = low * (0.5 + ((i * 7 + (d > 0 ? 3 : 0)) % 4) * 0.055), hh = low * (0.5 + ((i * 5 + (d > 0 ? 2 : 0)) % 3) * 0.1), at = w / 2 + d * (gap * 0.46 + i * low * 0.72 + hw / 2 + low * 0.03); if (at + hw / 2 > 0 && at - hw / 2 < w) near.push([at - hw / 2, hw, hh, i * 2 + (d > 0 ? 1 : 0)]); }
        near.reverse().forEach(function (n) { house(c, n[0], ground + low * 0.02, n[1], n[2], n[3], panes); });
        var th = low * 1.08; fir(c, w / 2, ground + low * 0.05, th, panes);
        c.fillStyle = grad(c, 0, ground - 6, 0, h, ['#f7faff', '#cfdcf7', '#a9bbe8']); c.beginPath(); c.moveTo(0, ground + 6); c.quadraticCurveTo(w * 0.25, ground - 5, w * 0.5, ground + 5); c.quadraticCurveTo(w * 0.78, ground + 13, w, ground + 2); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
        panes.forEach(function (p) { if (!p.bulb) pane(c, p, false); });
        panes = panes.filter(function (p) { return p.x > -p.w * 0.4 && p.x + p.w * 0.6 < w; }); for (i = panes.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), keep = panes[i]; panes[i] = panes[j]; panes[j] = keep; }
        return { n: s.n, c: c, panes: panes, star: { x: w / 2, y: ground + low * 0.05 - th * 1.05, r: th * 0.085 }, low: low };
    }
    var warm = null;
    function topStar(c, s, t) {
        if (!warm) warm = halo(64, 'rgba(255,226,130,.75)', 'rgba(255,210,100,0)'); var q = s.r * (4.7 + Math.sin(t / 500) * 0.4); c.drawImage(warm, s.x - q, s.y - q, q * 2, q * 2);
        star(c, s.x, s.y, s.r * 1.25, 5, 0.5); c.fillStyle = '#ffd75e'; c.fill(); c.lineJoin = 'round'; c.lineWidth = s.r * 0.16; c.strokeStyle = '#c98312'; c.stroke();
    }
    /** A handbell hanging by its loop. (0, 0) is the middle of the bell's body, r its half width at the mouth. */
    function bell(c, r, color, label) {
        var top = -r * 0.98, mouth = r * 0.72; c.lineJoin = 'round'; c.lineCap = 'round';
        c.strokeStyle = INK; c.lineWidth = r * 0.3; c.beginPath(); c.moveTo(-r * 0.17, top); c.quadraticCurveTo(-r * 0.24, top - r * 0.62, 0, top - r * 0.62); c.quadraticCurveTo(r * 0.24, top - r * 0.62, r * 0.17, top); c.stroke(); c.strokeStyle = color; c.lineWidth = r * 0.18; c.stroke();
        c.fillStyle = '#8a5a10'; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, r * 0.06); c.beginPath(); c.arc(0, mouth + r * 0.1, r * 0.2, 0, TAU); c.fill(); c.stroke();
        function body() { c.beginPath(); c.moveTo(-r, mouth); c.quadraticCurveTo(-r * 0.72, mouth - r * 0.42, -r * 0.62, -r * 0.2); c.quadraticCurveTo(-r * 0.54, top, 0, top); c.quadraticCurveTo(r * 0.54, top, r * 0.62, -r * 0.2); c.quadraticCurveTo(r * 0.72, mouth - r * 0.42, r, mouth); c.quadraticCurveTo(0, mouth + r * 0.24, -r, mouth); c.closePath(); }
        c.fillStyle = grad(c, -r, 0, r, 0, ['#d98a12', '#ffd257', '#fff3b8', '#ffc53a', '#c97a10']); body(); c.fill();
        c.save(); body(); c.clip(); c.fillStyle = color; c.beginPath(); c.moveTo(-r, -r * 0.25); c.quadraticCurveTo(0, -r * 0.05, r, -r * 0.25); c.lineTo(r, r * 0.3); c.quadraticCurveTo(0, r * 0.52, -r, r * 0.3); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.2, r * 0.1, r * 0.7, 0.16, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,60,0,.2)'; c.beginPath(); c.moveTo(-r, mouth - r * 0.16); c.quadraticCurveTo(0, mouth + r * 0.08, r, mouth - r * 0.16); c.lineTo(r, r * 1.2); c.lineTo(-r, r * 1.2); c.closePath(); c.fill(); c.restore();
        c.strokeStyle = INK; c.lineWidth = Math.max(2, r * 0.075); body(); c.stroke();
        c.fillStyle = '#fff'; c.font = '800 ' + Math.max(14, r * 0.47) + "px 'Baloo 2', system-ui, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = r * 0.12; c.strokeStyle = 'rgba(27,26,75,.55)'; c.strokeText(label, 0, r * 0.16); c.fillText(label, 0, r * 0.16);
    }
    /** The rail the bells hang from: a beam, a fir garland, ribbons at the ends. */
    function rail(c, x, y, w, t) {
        c.fillStyle = INK; path(c, x - 3, y - t / 2 - 3, w + 6, t + 6, t / 2 + 3); c.fill(); c.fillStyle = grad(c, 0, y - t / 2, 0, y + t / 2, ['#c07a45', '#8a4f2c']); path(c, x, y - t / 2, w, t, t / 2); c.fill();
        var n = Math.max(3, Math.round(w / (t * 7))), step = w / n; for (var i = 0; i < n; i++) for (var k = 0; k <= 16; k++) { var u = k / 16, gx = x + (i + u) * step, gy = y + t * 0.15 + Math.sin(u * Math.PI) * t * 0.95; c.fillStyle = k % 2 ? '#227a52' : '#2f9a68'; c.beginPath(); c.ellipse(gx, gy, t * 0.42, t * 0.26, (k % 3 - 1) * 0.7, 0, TAU); c.fill(); if (k === 5 || k === 11) { c.fillStyle = k === 5 ? '#ff5a78' : '#ffd45a'; c.beginPath(); c.arc(gx, gy + t * 0.12, t * 0.2, 0, TAU); c.fill(); } }
        c.fillStyle = '#f6faff'; path(c, x + 4, y - t / 2 - t * 0.34, w - 8, t * 0.5, t * 0.25); c.fill();
    }
    /** Somebody of the family, seen from the front, holding a small bell. (0, 0) is between the feet, h the full height. */
    function person(c, face, h, coat, arm, only) {
        c.save(); c.scale(h / 100, h / 100); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2.2;
        if (only !== 'arm') {
        c.fillStyle = 'rgba(40,50,110,.22)'; c.beginPath(); c.ellipse(0, 0, 25, 5, 0, 0, TAU); c.fill();
        c.fillStyle = '#3a2350'; [-9, 9].forEach(function (x) { path(c, x - 7, -9, 14, 10, 4); c.fill(); c.stroke(); });
        c.fillStyle = coat; c.beginPath(); c.moveTo(-15, -42); c.quadraticCurveTo(-25, -20, -22, -7); c.quadraticCurveTo(0, -2, 22, -7); c.quadraticCurveTo(25, -20, 15, -42); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-20.5, -9.5); c.quadraticCurveTo(0, -5, 20.5, -9.5); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 11.5; c.beginPath(); c.moveTo(-15, -32); c.lineTo(-23, -21); c.stroke(); c.strokeStyle = coat; c.lineWidth = 7.4; c.stroke();
        if (face && face.width) c.drawImage(face, -35, -101, 70, 70 * face.height / face.width);
        }
        if (only !== 'body') {
        c.save(); c.translate(15, -33); c.rotate(-0.5 + arm); c.strokeStyle = INK; c.lineWidth = 11.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(13, -5); c.stroke(); c.strokeStyle = coat; c.lineWidth = 7.4; c.stroke(); c.translate(17, -4); c.rotate(-0.4); c.scale(0.8, 0.8); bell(c, 9, coat, ''); c.restore();
        }
        c.restore();
    }
    /** A soft round light, painted once and then only copied. */
    function halo(size, inner, outer) { var s = sheet(size * 2, size * 2, 1), g = s.c.createRadialGradient(size, size, 0, size, size, size); g.addColorStop(0, inner); g.addColorStop(1, outer); s.c.fillStyle = g; s.c.fillRect(0, 0, size * 2, size * 2); return s.n; }
    var api = { halo: halo, COLORS: COLORS, town: town, pane: pane, topStar: topStar, bell: bell, rail: rail, person: person, star: star, sheet: sheet, path: path, dice: dice };
    root.WinterArt = api;
})(window);
