/** Chip Và Con Nước · every picture of the game, drawn by code. Sizes are in cells: s is one cell in pixels. */
(function (root) {
    'use strict';
    var INK = '#12333b', COL = { deep: '#0f4c5c', water: '#1f7a8c', light: '#58b4c0', foam: '#e4f8f4', leaf: '#3a7d44', leafHi: '#6bb35b', leafLo: '#245a35', root: '#7a4b2c', orange: '#f97316', paper: '#fff7ed' };
    // one band of ground for each height: side, top, speckle
    var LAND = [null, ['#5b3f30', '#8a6249', '#74503b'], ['#74503a', '#b58259', '#9b6c48'], ['#8a6440', '#d8ab6b', '#bd8f52'], ['#4d6b34', '#9cc55a', '#7fae45']];
    function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); }
    function oval(c, x, y, a, b, t) { c.beginPath(); c.ellipse(x, y, a, b, t || 0, 0, 6.2832); }
    function line(c, p, w, col) { c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
    function noise(n) { var v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }

    /** The creek under everything. */
    function sea(c, w, h, s) {
        var g = c.createLinearGradient(0, 0, w * 0.35, h); g.addColorStop(0, '#268a9a'); g.addColorStop(0.55, COL.water); g.addColorStop(1, '#155f70'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(222,250,246,.13)'; c.lineWidth = Math.max(1.5, s * 0.045); c.lineCap = 'round';
        for (var i = 0; i < w * h / (s * s) * 0.55; i++) { var x = noise(i) * w, y = noise(i + 500) * h, l = s * (0.18 + noise(i + 900) * 0.3); c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x - l / 2, y - s * 0.09, x, y); c.quadraticCurveTo(x + l / 2, y + s * 0.09, x + l, y); c.stroke(); }
    }
    /** All ground of at least height k, as one soft shape. links: [x1, y1, x2, y2] in pixels, spots: [x, y, big] */
    function shape(c, links, spots, s, grow, col) {
        c.lineCap = 'round'; c.strokeStyle = c.fillStyle = col; c.lineWidth = s * (0.68 + grow); c.beginPath(); links.forEach(function (l) { c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); }); c.stroke();
        spots.forEach(function (p) { dot(c, p[0], p[1], s * ((p[2] ? 0.53 : 0.34) + grow / 2)); c.fill(); });
    }
    function ground(c, k, links, spots, s) {
        var L = LAND[k]; c.save(); c.translate(0, s * 0.11); shape(c, links, spots, s, 0.08, L[0]); c.restore(); shape(c, links, spots, s, 0.08, L[0]); shape(c, links, spots, s, 0, L[1]);
        spots.forEach(function (p, i) {
            for (var j = 0; j < 5; j++) {
                var a = noise(i * 9 + j + k * 77) * 6.28, r = Math.sqrt(noise(i * 5 + j * 3 + k)) * s * (p[2] ? 0.4 : 0.24), x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r;
                // a pattern as well as a colour: ripples, dots, shells, grass
                if (k === 1) { c.strokeStyle = L[2]; c.lineWidth = s * 0.035; c.beginPath(); c.arc(x, y, s * 0.09, 3.5, 5.9); c.stroke(); } else if (k === 2) { c.fillStyle = L[2]; dot(c, x, y, s * 0.028); c.fill(); } else if (k === 3) { if (j < 3) { c.fillStyle = L[2]; oval(c, x, y, s * 0.06, s * 0.028, a); c.fill(); } } else { c.strokeStyle = '#5f8f35'; c.lineWidth = s * 0.035; c.beginPath(); c.moveTo(x - s * 0.05, y - s * 0.07); c.lineTo(x, y); c.lineTo(x + s * 0.06, y - s * 0.08); c.stroke(); }
            }
        });
    }
    function tree(c, x, y, s, n) {
        var k = s * (0.92 + noise(n) * 0.2), i; c.save(); c.translate(x, y); c.fillStyle = 'rgba(8,40,48,.28)'; oval(c, 0, k * 0.4, k * 0.5, k * 0.17); c.fill();
        for (i = -3; i <= 3; i++) { c.strokeStyle = i % 2 ? '#8d5a36' : COL.root; c.lineWidth = k * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(i * k * 0.03, k * 0.02); c.quadraticCurveTo(i * k * 0.13, k * 0.1, i * k * 0.14, k * 0.42 - Math.abs(i) * k * 0.03); c.stroke(); }
        var P = [[-0.27, -0.06, 0.25], [0.27, -0.04, 0.25], [0, 0.04, 0.27], [-0.14, -0.27, 0.27], [0.16, -0.26, 0.27]]; c.fillStyle = INK; P.forEach(function (p) { dot(c, p[0] * k, p[1] * k, p[2] * k + k * 0.035); c.fill(); });
        c.fillStyle = COL.leafLo; P.forEach(function (p) { dot(c, p[0] * k, p[1] * k, p[2] * k); c.fill(); }); c.fillStyle = COL.leaf; P.forEach(function (p) { dot(c, p[0] * k, p[1] * k - k * 0.04, p[2] * k * 0.86); c.fill(); });
        c.fillStyle = COL.leafHi; for (i = 0; i < 7; i++) { var a = noise(n * 7 + i) * 6.28, r = noise(n * 3 + i) * k * 0.33; oval(c, Math.cos(a) * r, -k * 0.16 + Math.sin(a) * r * 0.75, k * 0.075, k * 0.035, a); c.fill(); } c.restore();
    }
    function hut(c, x, y, s) {
        c.save(); c.translate(x, y - s * 0.12); c.fillStyle = 'rgba(8,40,48,.25)'; oval(c, 0, s * 0.42, s * 0.5, s * 0.13); c.fill();
        [[-0.32, 0.4], [0.32, 0.4], [-0.12, 0.44], [0.12, 0.44]].forEach(function (p) { line(c, [p[0] * s, 0, p[0] * s, p[1] * s], s * 0.07, INK); line(c, [p[0] * s, 0, p[0] * s, p[1] * s], s * 0.035, '#a9713f'); });
        c.lineJoin = 'round'; c.lineWidth = s * 0.05; c.strokeStyle = INK; c.fillStyle = '#ffe3b3'; c.beginPath(); c.rect(-s * 0.34, -s * 0.16, s * 0.68, s * 0.34); c.fill(); c.stroke(); c.fillStyle = '#7a4b2c'; c.beginPath(); c.rect(-s * 0.1, -s * 0.08, s * 0.2, s * 0.26); c.fill();
        c.fillStyle = COL.orange; c.beginPath(); c.moveTo(0, -s * 0.56); c.lineTo(s * 0.5, -s * 0.12); c.lineTo(-s * 0.5, -s * 0.12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffb26b'; c.beginPath(); c.moveTo(0, -s * 0.49); c.lineTo(-s * 0.05, -s * 0.17); c.lineTo(-s * 0.38, -s * 0.17); c.closePath(); c.fill(); c.restore();
    }
    var TRASH = [
        function (c) { c.lineWidth = 0.05; c.beginPath(); c.arc(0, -0.1, 0.13, 3.1416, 6.2832); c.stroke(); c.lineWidth = 0.045; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-0.17, -0.1); c.lineTo(0.17, -0.1); c.quadraticCurveTo(0.3, 0.12, 0.2, 0.26); c.lineTo(0.07, 0.22); c.lineTo(-0.06, 0.27); c.lineTo(-0.2, 0.23); c.quadraticCurveTo(-0.29, 0.1, -0.17, -0.1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ef6a6a'; c.beginPath(); c.arc(0.01, 0.08, 0.075, 0, 6.2832); c.fill(); },
        function (c) { c.rotate(0.6); c.fillStyle = '#a7e3f4'; c.beginPath(); c.moveTo(-0.11, -0.14); c.lineTo(-0.05, -0.22); c.lineTo(0.05, -0.22); c.lineTo(0.11, -0.14); c.lineTo(0.11, 0.26); c.lineTo(-0.11, 0.26); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2563eb'; c.fillRect(-0.09, 0, 0.18, 0.11); c.fillRect(-0.055, -0.31, 0.11, 0.08); c.strokeRect(-0.055, -0.31, 0.11, 0.08); },
        function (c) { c.lineCap = 'round'; [[0.13, null], [0.075, '#ffd166']].forEach(function (q) { if (q[1]) c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); c.arc(-0.06, 0, 0.17, 0.4, 6); c.moveTo(0.1, 0.06); c.quadraticCurveTo(0.26, 0.2, 0.27, -0.12); c.stroke(); }); },
        function (c) { c.rotate(-0.25); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-0.17, -0.12); c.lineTo(0.17, -0.12); c.lineTo(0.12, 0.25); c.lineTo(-0.12, 0.25); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c084fc'; c.fillRect(-0.145, 0, 0.29, 0.1); c.fillStyle = '#fff'; c.beginPath(); c.rect(-0.2, -0.18, 0.4, 0.07); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0.04, -0.18); c.lineTo(0.12, -0.36); c.stroke(); },
    ];
    function item(c, kind, look, x, y, s) {
        c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 0.045; c.lineJoin = 'round'; c.strokeStyle = INK;
        if (kind === 'seed') { c.rotate(0.5); c.fillStyle = '#7ac74f'; oval(c, 0, 0.07, 0.085, 0.27); c.fill(); c.stroke(); c.fillStyle = '#8d5a36'; oval(c, 0, -0.2, 0.12, 0.1); c.fill(); c.stroke(); c.strokeStyle = '#d6f5b0'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(-0.025, 0); c.lineTo(-0.025, 0.2); c.stroke(); } else TRASH[look](c);
        c.restore();
    }
    function young(c, x, y, s, plan) { // a planted seedling, or the place for one
        c.save(); c.translate(x, y); if (plan) { c.setLineDash([s * 0.11, s * 0.09]); c.lineWidth = s * 0.055; c.strokeStyle = '#fffbe8'; dot(c, 0, 0, s * 0.36); c.stroke(); c.setLineDash([]); c.globalAlpha *= 0.62; }
        line(c, [0, s * 0.24, 0, -s * 0.14], s * 0.085, INK); line(c, [0, s * 0.24, 0, -s * 0.14], s * 0.045, '#8bbf5a'); c.lineWidth = s * 0.035; c.strokeStyle = INK; c.fillStyle = plan ? '#cfe8a9' : COL.leafHi;
        [[-0.13, -0.13, 0.6], [0.13, -0.13, -0.6], [-0.06, -0.27, 1.2], [0.07, -0.27, -1.2]].forEach(function (p) { oval(c, p[0] * s, p[1] * s, s * 0.14, s * 0.065, p[2]); c.fill(); c.stroke(); }); c.restore();
    }
    /** Chip on the way: d is the way he faces on the screen (0 up, 1 right, 2 down, 3 left), walk 0..1 goes round. */
    function chip(c, face, x, y, s, d, walk, bag) {
        var sw = Math.sin(walk * 6.2832), side = d === 3 ? -1 : 1, up = d === 0; c.save(); c.translate(x, y - Math.abs(sw) * s * 0.05); c.lineJoin = 'round'; c.fillStyle = 'rgba(8,40,48,.3)'; oval(c, 0, s * 0.33 + Math.abs(sw) * s * 0.05, s * 0.28, s * 0.1); c.fill(); c.scale(side, 1); c.strokeStyle = INK; c.lineWidth = s * 0.045;
        function tail() { c.save(); c.translate(-s * 0.2, s * 0.14); c.rotate(-0.5 + sw * 0.18); c.fillStyle = COL.orange; oval(c, -s * 0.13, 0, s * 0.2, s * 0.1); c.fill(); c.stroke(); c.fillStyle = '#fff7ed'; oval(c, -s * 0.26, 0, s * 0.08, s * 0.065); c.fill(); c.stroke(); c.restore(); }
        if (!up) tail(); c.fillStyle = '#2f6f4f'; [-1, 1].forEach(function (q) { c.beginPath(); c.ellipse(q * s * 0.1 + sw * q * s * 0.05, s * 0.3 - Math.max(0, sw * q) * s * 0.07, s * 0.095, s * 0.075, 0, 0, 6.2832); c.fill(); c.stroke(); });
        c.fillStyle = COL.orange; oval(c, 0, s * 0.14, s * 0.2, s * 0.18); c.fill(); c.stroke(); c.fillStyle = '#fff7ed'; if (!up) { oval(c, s * 0.02, s * 0.17, s * 0.11, s * 0.12); c.fill(); }
        if (up) tail(); if (bag) { c.fillStyle = '#c98d4e'; c.beginPath(); c.ellipse(-s * (up ? 0 : 0.17), s * 0.12, s * 0.13, s * 0.14, 0, 0, 6.2832); c.fill(); c.stroke(); c.lineWidth = s * 0.028; c.beginPath(); c.moveTo(-s * (up ? 0.11 : 0.28), s * 0.09); c.lineTo(-s * (up ? -0.11 : 0.06), s * 0.09); c.stroke(); }
        c.scale(side, 1); if (face && face.width) { var k = s * 0.74; c.save(); c.rotate(sw * 0.05); c.drawImage(face, -k / 2, -s * 0.52, k, k); c.restore(); } c.restore();
    }
    function raft(c, face, x, y, s, t) {
        c.save(); c.translate(x, y + Math.sin(t * 4) * s * 0.04); c.rotate(Math.sin(t * 2.6) * 0.09); c.strokeStyle = 'rgba(228,248,244,.8)'; c.lineWidth = s * 0.05; oval(c, 0, s * 0.2, s * 0.56, s * 0.24); c.stroke(); if (face && face.width) c.drawImage(face, -s * 0.38, -s * 0.52, s * 0.76, s * 0.76);
        [0, 1, 2, 3, 4, 5].forEach(function (i) { c.fillStyle = i % 2 ? '#fff' : '#ef4444'; c.strokeStyle = INK; c.lineWidth = s * 0.03; c.beginPath(); c.ellipse(0, s * 0.18, s * 0.45, s * 0.2, 0, i * 0.5236, (i + 1) * 0.5236); c.ellipse(0, s * 0.18, s * 0.3, s * 0.08, 0, (i + 1) * 0.5236, i * 0.5236, true); c.closePath(); c.fill(); c.stroke(); }); c.restore();
    }
    function skipper(c, x, y, s, t, flip) { // a mudskipper, only to look at
        c.save(); c.translate(x, y - Math.max(0, Math.sin(t * 1.7)) * s * 0.05); c.scale(flip ? -1 : 1, 1); c.strokeStyle = INK; c.lineWidth = s * 0.03; c.fillStyle = '#8a8f5a'; c.beginPath(); c.moveTo(-s * 0.28, 0); c.quadraticCurveTo(-s * 0.02, -s * 0.15, s * 0.15, -s * 0.09); c.quadraticCurveTo(s * 0.24, 0, s * 0.13, s * 0.07); c.quadraticCurveTo(-s * 0.05, s * 0.09, -s * 0.28, 0); c.fill(); c.stroke(); c.fillStyle = '#5aa9c4'; c.beginPath(); c.moveTo(-s * 0.08, -s * 0.09); c.lineTo(-s * 0.05, -s * 0.21); c.lineTo(s * 0.05, -s * 0.1); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#fff'; dot(c, s * 0.13, -s * 0.12, s * 0.045); c.fill(); c.stroke(); c.fillStyle = INK; dot(c, s * 0.14, -s * 0.12, s * 0.018); c.fill(); c.restore();
    }
    var api = { INK: INK, COL: COL, LAND: LAND, noise: noise, sea: sea, ground: ground, tree: tree, hut: hut, item: item, young: young, chip: chip, raft: raft, skipper: skipper, dot: dot, oval: oval, line: line };
    root.TideArt = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? this : window);
