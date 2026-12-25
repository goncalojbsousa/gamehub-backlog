/** Chip Thăm Tế Bào Lá · the parts of the cell, drawn by code (docs/nghiep-vu/82-leaf-cell.md). Game9K's own drawings. */
(function () {
    'use strict';
    var TAU = Math.PI * 2;
    function ell(c, x, y, a, b, r) { c.beginPath(); c.ellipse(x, y, a, b === undefined ? a : b, r || 0, 0, TAU); }
    function grad(c, x, y, r, stops) { var g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r); stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); }); return g; }
    function shine(c, x, y, a, b, r) { ell(c, x, y, a, b, r); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); }
    /** A small face; asleep when o.sleep. Real organelles have none (the notebook says so). */
    function face(c, x, y, k, o, ink) {
        ink = ink || '#23303c'; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = 2;
        [-7, 7].forEach(function (e) {
            if (o.sleep) { c.beginPath(); c.arc(e, -1, 3.4, 0.25, Math.PI - 0.25); c.stroke(); return; }
            ell(c, e, 0, 3.5, 4.3); c.fillStyle = ink; c.fill(); ell(c, e + 1.1, -1.6, 1.4); c.fillStyle = '#fff'; c.fill();
        });
        ell(c, -12.5, 5.6, 3, 1.9); c.fillStyle = 'rgba(255,120,120,.5)'; c.fill(); ell(c, 12.5, 5.6, 3, 1.9); c.fill();
        c.beginPath(); if (o.sleep) { ell(c, 0, 7, 1.7, 1.5); c.fillStyle = ink; c.fill(); } else { c.arc(0, 3.6, 3.7, 0.3, Math.PI - 0.3); c.stroke(); }
        c.restore();
    }

    // Every part is drawn about (0,0), 100 units long.
    var DRAW = {
        chloroplast: function (c, o) {
            ell(c, 0, 0, 50, 28); c.fillStyle = grad(c, 0, 0, 52, ['#c5f06a', '#6cc63c', '#2f9136']); c.fill(); c.lineWidth = 4; c.strokeStyle = '#1f6b2e'; c.stroke();
            ell(c, 0, 0, 45, 23.5); c.lineWidth = 1.6; c.strokeStyle = 'rgba(230,255,190,.75)'; c.stroke();
            c.save(); ell(c, 0, 0, 44, 22.5); c.clip();
            // grana: stacks of flat thylakoids, joined by thin sheets
            c.strokeStyle = 'rgba(20,92,44,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-40, -8); c.lineTo(40, -11); c.moveTo(-40, 13); c.lineTo(38, 13); c.stroke();
            [[-32, -3, 4], [-17, -13, 4], [31, -4, 4], [17, -14, 3], [-19, 15, 3], [18, 16, 3], [35, 10, 2], [0, -17, 2]].forEach(function (g) {
                for (var i = 0; i < g[2]; i++) { c.beginPath(); c.roundRect(g[0] - 6, g[1] - g[2] * 1.9 + i * 3.9, 12, 2.9, 1.4); c.fillStyle = '#1d7434'; c.fill(); }
            });
            var s = o.starch || 0; // starch grains grow by day and shrink by night
            [[-34, 12], [33, 3], [-6, 19], [9, -19]].forEach(function (p, i) { var r = 7.5 * Math.max(0, Math.min(1, s * 2 - i * 0.32)); if (r > 0.6) { ell(c, p[0], p[1], r, r * 0.68, i); c.fillStyle = '#fffbe6'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(120,120,60,.6)'; c.stroke(); } });
            c.restore(); shine(c, -20, -20, 15, 3, -0.22); face(c, 0, 0, 0.92, o, '#12351c');
        },
        mitochondrion: function (c, o) {
            c.beginPath(); c.roundRect(-50, -26, 100, 52, 26); c.fillStyle = grad(c, 0, 0, 56, ['#ffd9a0', '#ff9a4d', '#e0603a']); c.fill(); c.lineWidth = 4; c.strokeStyle = '#a63d22'; c.stroke();
            c.save(); c.beginPath(); c.roundRect(-46, -22, 92, 44, 22); c.clip(); c.lineCap = 'round';
            // cristae: folds of the inner membrane
            [[-32, 1], [-20, -1], [20, 1], [32, -1]].forEach(function (k) { c.beginPath(); c.moveTo(k[0], -24 * k[1]); c.lineTo(k[0], 9 * k[1]); c.lineWidth = 8; c.strokeStyle = '#b84a28'; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#ffcf9a'; c.stroke(); });
            [[-7, -1], [7, 1]].forEach(function (k) { c.beginPath(); c.moveTo(k[0], -25 * k[1]); c.lineTo(k[0], -15 * k[1]); c.lineWidth = 7; c.strokeStyle = '#b84a28'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffcf9a'; c.stroke(); });
            c.restore(); c.beginPath(); c.roundRect(-45, -21, 90, 42, 21); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,240,215,.8)'; c.stroke();
            shine(c, -22, -18.5, 14, 2.4, 0); face(c, 0, 1, 0.86, o, '#4c170b');
        },
        // several ribosomes on one strand of messenger RNA, each with its growing chain
        ribosome: function (c, o) {
            var t = o.t || 0; c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, 14); c.bezierCurveTo(-24, -10, 20, 32, 50, 6); c.lineWidth = 3.4; c.strokeStyle = '#4d6fd6'; c.stroke();
            [[-31, 5, 9], [0, 11, 17], [31, 13, 26]].forEach(function (r, i) {
                c.beginPath(); c.moveTo(r[0] + 3, r[1] - 16); for (var k = 1; k <= 5; k++) c.lineTo(r[0] + 3 + (k % 2 ? 5 : -5), r[1] - 16 - k * r[2] / 5); c.lineWidth = 3.6; c.lineJoin = 'round'; c.strokeStyle = '#ffc93c'; c.stroke();
                ell(c, r[0], r[1] - 7, 13, 10.5); c.fillStyle = grad(c, r[0], r[1] - 7, 14, ['#e4d2ff', '#a684ee', '#7450c4']); c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#4a2f91'; c.stroke();
                ell(c, r[0], r[1] + 5, 10.5, 6.5); c.fillStyle = grad(c, r[0], r[1] + 5, 11, ['#d9c4ff', '#8d68dc', '#5f3db0']); c.fill(); c.stroke();
                shine(c, r[0] - 4, r[1] - 12, 3.6, 1.8, -0.5);
            });
        },
        golgi: function (c, o) {
            c.lineCap = 'round';
            for (var i = 0; i < 5; i++) { var y = -21 + i * 10, w = [28, 37, 41, 36, 27][i], b = 9 - i * 0.8; c.beginPath(); c.moveTo(-w, y - 2); c.quadraticCurveTo(0, y + b * 1.7, w, y - 2); c.lineWidth = 9.4; c.strokeStyle = '#a12c67'; c.stroke(); c.lineWidth = 5.6; c.strokeStyle = ['#ffc1dd', '#ffa3cc', '#ff88bb', '#f76fa9', '#ea5a98'][i]; c.stroke(); }
            [[-45, 15, 5], [44, 20, 6], [-34, 27, 4], [46, -8, 4.4], [31, 31, 4.6], [-47, -8, 3.8]].forEach(function (v) { ell(c, v[0], v[1], v[2]); c.fillStyle = grad(c, v[0], v[1], v[2], ['#ffe3f0', '#ff9cc8', '#e0579a']); c.fill(); c.lineWidth = 1.7; c.strokeStyle = '#a12c67'; c.stroke(); });
        },
        // rough ER: folded sheets with ribosomes on them
        er: function (c, o) {
            c.lineCap = 'round'; c.lineJoin = 'round';
            for (var i = 0; i < 4; i++) {
                var r = 20 + i * 9.5; function path() { c.beginPath(); c.ellipse(-26, 0, r * 1.28, r, 0, -1.12, 1.12); }
                path(); c.lineWidth = 7.6; c.strokeStyle = '#1b6f93'; c.stroke(); path(); c.lineWidth = 4.4; c.strokeStyle = ['#a7e8f7', '#8bdcf0', '#6fcde6', '#58bfdc'][i]; c.stroke();
                for (var k = -3; k <= 3; k++) { var a = k * 0.33 + (i % 2) * 0.14; if (Math.abs(a) > 1.1) continue; ell(c, -26 + Math.cos(a) * (r * 1.28 + 4), Math.sin(a) * (r + 4), 2.3); c.fillStyle = '#6e47c2'; c.fill(); }
            }
        },
        nucleus: function (c, o) {
            ell(c, 0, 0, 50, 47); c.fillStyle = grad(c, 0, 0, 52, ['#eadcff', '#b49bf0', '#7a5fd0']); c.fill(); c.lineWidth = 4; c.strokeStyle = '#4b3499'; c.stroke();
            ell(c, 0, 0, 44.5, 41.5); c.lineWidth = 1.8; c.strokeStyle = 'rgba(75,52,153,.65)'; c.stroke();
            for (var i = 0; i < 12; i++) { var a = i * TAU / 12 + 0.2; ell(c, Math.cos(a) * 47.4, Math.sin(a) * 44.4, 3.1); c.fillStyle = '#ffe9a8'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#4b3499'; c.stroke(); } // pores
            c.lineCap = 'round'; c.lineWidth = 3; ['#6a49c9', '#3f7fd0', '#c0569f', '#6a49c9'].forEach(function (col, k) { // chromatin
                c.strokeStyle = col; c.globalAlpha = 0.55; c.beginPath(); var y = -25 + k * 15 + (k > 1 ? 10 : 0); c.moveTo(-28, y); c.bezierCurveTo(-14, y - 13, -8, y + 13, 4, y); c.bezierCurveTo(12, y - 11, 20, y + 9, 29, y - 2); c.stroke();
            }); c.globalAlpha = 1;
            ell(c, 21, -18, 11, 10); c.fillStyle = grad(c, 21, -18, 11, ['#b58af5', '#6d42c4', '#4c2a9c']); c.fill();
            shine(c, -21, -30, 14, 4.4, -0.55); face(c, -3, 5, 1.12, o, '#271758');
        },
        // two layers of phospholipids and a protein that lets one kind of thing through
        membrane: function (c, o) {
            c.lineWidth = 2.2; c.lineCap = 'round';
            for (var i = -4; i <= 4; i++) { if (Math.abs(i) < 1) continue; var x = i * 11; c.strokeStyle = '#d99a2b'; c.beginPath(); c.moveTo(x - 2, -12); c.lineTo(x - 2.6, -1); c.moveTo(x + 2, -12); c.lineTo(x + 1.6, -1); c.moveTo(x - 2, 12); c.lineTo(x - 1.6, 1); c.moveTo(x + 2, 12); c.lineTo(x + 2.6, 1); c.stroke(); [-16, 16].forEach(function (y) { ell(c, x, y, 5); c.fillStyle = grad(c, x, y, 5, ['#fff0c0', '#ffc750', '#e59a1c']); c.fill(); c.strokeStyle = '#a96a0a'; c.lineWidth = 1.4; c.stroke(); c.lineWidth = 2.2; }); }
            [-1, 1].forEach(function (s) { c.beginPath(); c.roundRect(s < 0 ? -11.5 : 3.5, -27, 8, 54, 4); c.fillStyle = '#35a79c'; c.fill(); c.strokeStyle = '#17645d'; c.lineWidth = 2; c.stroke(); });
            [[0, -36], [0, -2], [0, 34]].forEach(function (p) { ell(c, p[0], p[1], 4); c.fillStyle = '#4aa8ff'; c.fill(); c.strokeStyle = '#1c61ad'; c.lineWidth = 1.4; c.stroke(); });
        },
        vacuole: function (c, o) {
            c.beginPath(); c.moveTo(-46, 4); c.bezierCurveTo(-50, -30, -20, -40, 6, -35); c.bezierCurveTo(38, -36, 53, -12, 46, 12); c.bezierCurveTo(40, 38, 8, 40, -14, 36); c.bezierCurveTo(-36, 36, -45, 24, -46, 4); c.closePath();
            c.fillStyle = grad(c, 0, 0, 54, ['#f3fdff', '#b6e6fb', '#7cc4ee']); c.fill(); c.lineWidth = 3.6; c.strokeStyle = '#3c88bd'; c.stroke();
            [[-18, 14, 4], [16, 18, 3], [24, -8, 3.4], [-4, -14, 2.6], [4, 4, 2.4]].forEach(function (p) { ell(c, p[0], p[1], p[2]); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); });
            shine(c, -20, -23, 14, 4, -0.5);
        },
        // ─── what travels ───
        sugar: function (c) { c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * 44, Math.sin(i * TAU / 6) * 44); c.closePath(); c.fillStyle = grad(c, 0, 0, 46, ['#ffffff', '#ffe9ad', '#ffc94d']); c.fill(); c.lineWidth = 11; c.lineJoin = 'round'; c.strokeStyle = '#b9780e'; c.stroke(); },
        atp: function (c) { c.beginPath(); c.moveTo(10, -50); c.lineTo(-30, 8); c.lineTo(-4, 8); c.lineTo(-12, 50); c.lineTo(32, -12); c.lineTo(5, -12); c.closePath(); c.fillStyle = '#fff04d'; c.fill(); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#d3711a'; c.stroke(); },
        protein: function (c) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-40, 20); c.bezierCurveTo(-46, -34, -6, -40, -8, -4); c.bezierCurveTo(-8, 34, 28, 32, 22, 0); c.bezierCurveTo(18, -26, 44, -34, 42, -6); c.lineWidth = 24; c.strokeStyle = '#a8570f'; c.stroke(); c.lineWidth = 13; c.strokeStyle = '#ffc93c'; c.stroke(); },
        vesicle: function (c) { ell(c, 0, 0, 44); c.fillStyle = grad(c, 0, 0, 46, ['#fff0f7', '#ffb3d5', '#ea6aa7']); c.fill(); c.lineWidth = 9; c.strokeStyle = '#a12c67'; c.stroke(); c.save(); c.scale(0.5, 0.5); DRAW.protein(c); c.restore(); },
        co2: function (c) { [[-31, '#ff6a5c', '#a62c20'], [31, '#ff6a5c', '#a62c20'], [0, '#596574', '#262d36']].forEach(function (a) { ell(c, a[0], 0, a[0] ? 20 : 22); c.fillStyle = grad(c, a[0], 0, 22, ['#ffffff', a[1], a[1]]); c.fill(); c.lineWidth = 5; c.strokeStyle = a[2]; c.stroke(); }); },
        water: function (c) { [[-27, 20], [27, 20]].forEach(function (a) { ell(c, a[0], a[1], 15); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#6a8193'; c.stroke(); }); ell(c, 0, -6, 27); c.fillStyle = grad(c, 0, -6, 28, ['#fff', '#ff6a5c', '#e04a3c']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#a62c20'; c.stroke(); },
        nitrate: function (c) { [0, 1, 2].forEach(function (i) { var a = i * TAU / 3 - Math.PI / 2; ell(c, Math.cos(a) * 28, Math.sin(a) * 28, 17); c.fillStyle = grad(c, Math.cos(a) * 28, Math.sin(a) * 28, 18, ['#fff', '#ff6a5c', '#e04a3c']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#a62c20'; c.stroke(); }); ell(c, 0, 0, 18); c.fillStyle = grad(c, 0, 0, 19, ['#fff', '#4a78ff', '#2b51d0']); c.fill(); c.strokeStyle = '#1b338c'; c.stroke(); },
    };
    var TALL = { chloroplast: 0.62, mitochondrion: 0.6, ribosome: 0.8, golgi: 0.8, er: 1.1, nucleus: 1, membrane: 0.9, vacuole: 0.9 };

    function draw(c, id, len, o) { c.save(); c.scale(len / 100, len / 100); DRAW[id](c, o || {}); c.restore(); }
    /** Fills a square canvas with one part; ghost: only its shadow, for parts not met yet. */
    function icon(canvas, id, ghost) {
        var c = canvas.getContext('2d'), w = canvas.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, w); c.save(); c.translate(w / 2, w / 2);
        if (id === 'er') c.translate(-w * 0.06, 0);
        draw(c, id, w * (id === 'er' ? 0.78 : 0.84)); c.restore();
        if (ghost) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(38,84,66,.26)'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over'; }
    }
    /** Pictures kept once painted: the cell shows dozens of parts sixty times a second. */
    var kept = {}, names = [];
    function sprite(id, px, o) {
        px = Math.max(8, Math.ceil(px / 6) * 6); var s = o && o.starch ? Math.round(o.starch * 6) / 6 : 0, key = id + px + (o && o.sleep ? 'z' : '') + s;
        if (kept[key]) return kept[key];
        if (names.length > 160) delete kept[names.shift()];
        var k = document.createElement('canvas'); k.width = k.height = Math.ceil(px * 1.24); var c = k.getContext('2d'); c.translate(k.width / 2, k.height / 2); draw(c, id, px, { sleep: o && o.sleep, starch: s });
        names.push(key); return kept[key] = k;
    }
    function put(c, id, x, y, len, angle, dpr, o) { var s = sprite(id, len * dpr, o), w = len * 1.24; c.save(); c.translate(x, y); if (angle) c.rotate(angle); c.drawImage(s, -w / 2, -w / 2, w, w); c.restore(); }
    window.CellArt = { draw: draw, icon: icon, put: put, face: face, TALL: TALL };
})();
