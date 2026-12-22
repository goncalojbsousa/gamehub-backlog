/**
 * Chip Ghép Phân Tử · the bench, drawn with code on one canvas (docs/nghiep-vu/81-molecule-lab.md). Game9K's own code.
 * Five scenes: 'react' (what the eye sees, and a lens on the particles), 'scale' (balancing), 'build' (atoms with
 * hands), 'ph' (a cup, an indicator and a burette), 'metals' (four tubes of acid).
 */
(function (root) {
    'use strict';
    var TAU = Math.PI * 2, L = root.LabCore;
    /** Usual model colours; sizes only roughly follow the real order. */
    var ATOM = {
        H: ['#ffffff', '#c9d6df', '#3b5566', 0.66], O: ['#ff8a73', '#d63a2a', '#fff', 0.92], C: ['#7b8794', '#2f3a45', '#fff', 0.96], N: ['#7fa8ff', '#2f58d0', '#fff', 0.94], Cl: ['#9be57f', '#3c9a35', '#fff', 1.04],
        S: ['#ffe873', '#d9a900', '#5a4300', 1.04], Fe: ['#c3a48f', '#80604c', '#fff', 1.12], Cu: ['#ffb27a', '#c2602c', '#fff', 1.12], Zn: ['#c4cde4', '#7a86ad', '#fff', 1.12], Al: ['#e6dbe6', '#a493a8', '#40334a', 1.14], Ca: ['#b9f0c8', '#4aa86c', '#fff', 1.2], Na: ['#d3b4ff', '#8351c9', '#fff', 1.12],
    };
    function sp(list, bonds) { return { a: list, b: bonds || [] }; }
    var OH = function (x, y, dx, dy) { return [['O', x, y], ['H', x + dx, y + dy]]; };
    function sulfate(x) { return [['S', x, 0], ['O', x - 0.95, -0.95], ['O', x + 0.95, -0.95], ['O', x - 0.95, 0.95], ['O', x + 0.95, 0.95]]; }
    var SO4 = function (k) { return [[k, k + 1, 2], [k, k + 2, 1], [k, k + 3, 1], [k, k + 4, 2]]; };
    /** How each formula is laid out in the lens: sticks for shared electrons, touching balls for ions and metals. */
    var SHAPE = {
        Fe: sp([['Fe', 0, 0]]), S: sp([['S', 0, 0]]), Cu: sp([['Cu', 0, 0]]), Zn: sp([['Zn', 0, 0]]), Al: sp([['Al', 0, 0]]),
        FeS: sp([['Fe', -1, 0], ['S', 1, 0]]), CuO: sp([['Cu', -0.95, 0], ['O', 0.95, 0]]), CaO: sp([['Ca', -1, 0], ['O', 1, 0]]), NaCl: sp([['Na', -1, 0], ['Cl', 1, 0]]),
        H2: sp([['H', -0.7, 0], ['H', 0.7, 0]], [[0, 1, 1]]), O2: sp([['O', -0.95, 0], ['O', 0.95, 0]], [[0, 1, 2]]), HCl: sp([['H', -0.9, 0], ['Cl', 0.75, 0]], [[0, 1, 1]]),
        H2O: sp([['O', 0, -0.25], ['H', -1.05, 0.6], ['H', 1.05, 0.6]], [[0, 1, 1], [0, 2, 1]]), CO2: sp([['C', 0, 0], ['O', -1.6, 0], ['O', 1.6, 0]], [[0, 1, 2], [0, 2, 2]]),
        ZnCl2: sp([['Zn', 0, 0], ['Cl', -1.9, 0], ['Cl', 1.9, 0]]), Al2O3: sp([['Al', -1.1, -0.65], ['Al', 1.1, -0.65], ['O', -2.1, 0.8], ['O', 0, 0.8], ['O', 2.1, 0.8]]),
        H2SO4: sp(sulfate(0).concat([['H', -1.9, 1.35], ['H', 1.3, -2.1]]), SO4(0).concat([[3, 5, 1], [2, 6, 1]])),
        CuSO4: sp([['Cu', -2.2, 0]].concat(sulfate(0.55)), SO4(1)), FeSO4: sp([['Fe', -2.2, 0]].concat(sulfate(0.55)), SO4(1)), Na2SO4: sp([['Na', -2.1, 0], ['Na', 2.1, 0]].concat(sulfate(0)), SO4(2)),
        CaCO3: sp([['Ca', -2.15, 0], ['C', 0.4, 0], ['O', -0.35, -1.3], ['O', -0.35, 1.3], ['O', 1.9, 0]], [[1, 2, 1], [1, 3, 1], [1, 4, 2]]),
        NaOH: sp([['Na', -1.55, 0]].concat(OH(0.4, 0, 1.4, 0)), [[1, 2, 1]]), 'Ca(OH)2': sp([['Ca', 0, 0]].concat(OH(-2.05, 0, -1.35, 0), OH(2.05, 0, 1.35, 0)), [[1, 2, 1], [3, 4, 1]]), 'Cu(OH)2': sp([['Cu', 0, 0]].concat(OH(-1.95, 0, -1.35, 0), OH(1.95, 0, 1.35, 0)), [[1, 2, 1], [3, 4, 1]]),
        FeCl3: sp([['Fe', 0, 0], ['Cl', 0, -2.05], ['Cl', -1.8, 1.05], ['Cl', 1.8, 1.05]]), 'Fe(OH)3': sp([['Fe', 0, 0]].concat(OH(0, -1.95, 0.95, -0.95), OH(-1.7, 1, -1.35, 0.1), OH(1.7, 1, 1.35, 0.1)), [[1, 2, 1], [3, 4, 1], [5, 6, 1]]),
        C6H12O6: (function () {
            var a = [], b = [], R = 1.75; // a ring of five carbons and one oxygen; the sixth carbon hangs from it
            for (var i = 0; i < 6; i++) { a.push([i === 5 ? 'O' : 'C', R * Math.cos(i * TAU / 6), R * Math.sin(i * TAU / 6)]); b.push([i, (i + 1) % 6, 1]); }
            for (var k = 0; k < 5; k++) {
                var c = Math.cos(k * TAU / 6), s = Math.sin(k * TAU / 6);
                a.push(['H', (R - 1.05) * c, (R - 1.05) * s]); b.push([k, a.length - 1, 1]);
                a.push([k === 4 ? 'C' : 'O', (R + 1.7) * c, (R + 1.7) * s]); b.push([k, a.length - 1, 1]);
                var q = a.length - 1;
                if (k < 4) { a.push(['H', (R + 2.55) * c - s * 0.95, (R + 2.55) * s + c * 0.95]); b.push([q, a.length - 1, 1]); }
                else { [['H', -1.3, -0.5], ['H', 0.55, -1.3], ['O', 1.65, 0.15]].forEach(function (z) { a.push([z[0], a[q][1] + z[1], a[q][2] + z[2]]); b.push([q, a.length - 1, 1]); }); a.push(['H', a[a.length - 1][1] + 1.3, a[a.length - 1][2] - 0.3]); b.push([a.length - 2, a.length - 1, 1]); }
            }
            return sp(a, b);
        })(),
    };
    L.MOLECULES.forEach(function (m) { // the ones only built, not used in a reaction
        if (SHAPE[m.id]) return;
        var P = {
            CH4: [[0, 0], [0, -1.55], [1.5, 0.35], [-1.5, 0.35], [0, 1.55]], N2: [[-1, 0], [1, 0]], NH3: [[0, -0.3], [-1.4, 0.5], [0, 1.25], [1.4, 0.5]],
        }[m.id];
        SHAPE[m.id] = sp(m.atoms.map(function (e, i) { return [e, P[i][0], P[i][1]]; }), m.bonds);
    });
    Object.keys(SHAPE).forEach(function (f) { // spread so that the sticks show, centred, with its size known
        if (SHAPE[f].b.length) SHAPE[f].a = SHAPE[f].a.map(function (p) { return [p[0], p[1] * 1.24, p[2] * 1.24]; });
        var s = SHAPE[f], x0 = 99, x1 = -99, y0 = 99, y1 = -99;
        s.a.forEach(function (p) { var r = ATOM[p[0]][3]; x0 = Math.min(x0, p[1] - r); x1 = Math.max(x1, p[1] + r); y0 = Math.min(y0, p[2] - r); y1 = Math.max(y1, p[2] + r); });
        s.a = s.a.map(function (p) { return [p[0], p[1] - (x0 + x1) / 2, p[2] - (y0 + y1) / 2]; }); s.w = x1 - x0; s.h = y1 - y0; s.r = Math.hypot(s.w, s.h) / 2;
    });

    // ─── Pieces ──────────────────────────────────────────────────────────────
    var sprites = {};
    /** One glossy ball with its symbol, painted once for each size. */
    function ball(c, el, x, y, r, dpr) {
        var px = Math.max(4, Math.round(r * dpr)), key = el + px, s = sprites[key];
        if (!s) {
            s = sprites[key] = document.createElement('canvas'); var m = px + 3; s.width = s.height = m * 2;
            var g = s.getContext('2d'), A = ATOM[el], f = g.createRadialGradient(m - px * 0.35, m - px * 0.4, px * 0.08, m, m, px * 1.05);
            f.addColorStop(0, A[0]); f.addColorStop(1, A[1]); g.fillStyle = f; g.beginPath(); g.arc(m, m, px, 0, TAU); g.fill();
            g.lineWidth = Math.max(1, px * 0.07); g.strokeStyle = 'rgba(31,46,66,.38)'; g.stroke();
            g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(m - px * 0.34, m - px * 0.52, px * 0.3, px * 0.16, -0.5, 0, TAU); g.fill();
            if (px > 8) { g.fillStyle = A[2]; g.font = '800 ' + Math.round(px * (el.length > 1 ? 0.86 : 1.04)) + 'px "Baloo 2",Jakarta,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(el, m, m + px * 0.1); }
        }
        c.drawImage(s, x - s.width / 2 / dpr, y - s.height / 2 / dpr, s.width / dpr, s.height / dpr);
    }
    function stick(c, x1, y1, x2, y2, order, w) {
        var a = Math.atan2(y2 - y1, x2 - x1), ox = -Math.sin(a) * w * 1.35, oy = Math.cos(a) * w * 1.35; c.lineCap = 'round';
        for (var i = 0; i < order; i++) { var k = i - (order - 1) / 2; c.beginPath(); c.moveTo(x1 + ox * k, y1 + oy * k); c.lineTo(x2 + ox * k, y2 + oy * k); c.lineWidth = w + 2; c.strokeStyle = 'rgba(31,46,66,.35)'; c.stroke(); c.lineWidth = w; c.strokeStyle = '#8b9aa8'; c.stroke(); }
    }
    function cluster(c, formula, x, y, u, dpr) {
        var s = SHAPE[formula];
        s.b.forEach(function (b) { var p = s.a[b[0]], q = s.a[b[1]]; stick(c, x + p[1] * u, y + p[2] * u, x + q[1] * u, y + q[2] * u, b[2], Math.max(1.4, u * 0.2)); });
        s.a.forEach(function (p) { ball(c, p[0], x + p[1] * u, y + p[2] * u, ATOM[p[0]][3] * u, dpr); });
    }
    /** A formula as a small picture for the lists. */
    function icon(canvas, formula, ghost) {
        var c = canvas.getContext('2d'), s = SHAPE[formula], W = canvas.width; c.clearRect(0, 0, W, W); c.globalAlpha = ghost ? 0.28 : 1;
        cluster(c, formula, W / 2, W / 2, Math.min(W * 0.92 / Math.max(s.w, s.h), W * 0.24), 1); c.globalAlpha = 1;
    }
    function mix(a, b, t) { function p(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); } var x = p(a), y = p(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')'; }
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
    function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

    // ─── Colours of real solutions and indicators ────────────────────────────
    var UNI = [[0, '#c81e3a'], [2, '#dc2f3a'], [3, '#ee5a2c'], [4, '#f58a1f'], [5, '#f7b21d'], [6, '#d9cf2e'], [7, '#53b04a'], [8, '#1f9c7a'], [9, '#1d86a8'], [10, '#2a5fb5'], [11, '#3c45a5'], [12, '#51349a'], [14, '#5b2a86']];
    function along(list, v) { for (var i = 1; i < list.length; i++) if (v <= list[i][0]) return mix(list[i - 1][1], list[i][1], clamp((v - list[i - 1][0]) / (list[i][0] - list[i - 1][0]), 0, 1)); return list[list.length - 1][1]; }
    function indicator(kind, ph) {
        if (kind === 'litmus') return along([[0, '#d9455c'], [5, '#d9455c'], [6.5, '#8d5fb4'], [8, '#4466cc'], [14, '#4466cc']], ph);
        if (kind === 'phenol') return along([[0, '#eef6f8'], [8.2, '#eef6f8'], [10, '#e4489c'], [14, '#e4489c']], ph);
        return along(UNI, ph);
    }
    /** The look of each reaction: kind of vessel, colours before and after. */
    var LOOK = {
        fes: { kit: 'dish', a: '#a5a08a', b: '#26262b', fire: 1, dot: '#e8c53a' }, copper: { kit: 'sheet', a: '#d9763f', b: '#2a2527', fire: 1 }, lime: { kit: 'dish', a: '#e9e6dc', b: '#fbfbf6', fire: 1, lumps: 1, gas: 1 }, alu: { kit: 'sheet', a: '#e8edf2', b: '#c3ccd5' },
        electro: { kit: 'electro' }, photo: { kit: 'plant' },
        zinc: { kit: 'beaker', a: '#dceff5', b: '#dceff5', bubbles: 1, lump: '#8792ad', shrink: 1 }, copperacid: { kit: 'beaker', a: '#dfeef2', b: '#2f8fe0', powder: '#1f1e22', shrink: 1, warm: 1 },
        ironcopper: { kit: 'beaker', a: '#3a97e4', b: '#b9dfd2', nail: 1 }, slake: { kit: 'beaker', a: '#dceff5', b: '#eef2ef', steam: 1, settle: '#ffffff' },
        cuoh: { kit: 'beaker', a: '#4aa3e8', b: '#d5ebf3', settle: '#4b9fe0', flakes: 1 }, limewater: { kit: 'beaker', a: '#dff1f6', b: '#f4f6f3', straw: 1, settle: '#ffffff' }, feoh: { kit: 'beaker', a: '#dca13a', b: '#eee3cf', settle: '#a4501f', flakes: 1 },
    };
    var TINT = { fes: '#2b2b30', electro: '#9ddcf5', copper: '#3a3032', zinc: '#d4ecf3', copperacid: '#2f8fe0', lime: '#fbfbf6', alu: '#c3ccd5', photo: '#4bb05a', ironcopper: '#d9763f', slake: '#f2f5f0', cuoh: '#4b9fe0', limewater: '#f4f6f3', feoh: '#a4501f' };

    function LabStage(canvas, still) {
        var c = canvas.getContext('2d'), W = 1, H = 1, dpr = 1, cap = 2, slow = 0, back = null, t = 0, mode = 'react', pad = { top: 64, bottom: 70 };
        var rid = 'fes', shelf = [], plan = null, clock = 0, kick = 0, sparks = [], words = [], tilt = 0, coefs = [], lastPhase = '';
        var api = { onJoin: null, onPhase: null, onPick: null };

        function resize() {
            var b = canvas.getBoundingClientRect(); if (!b.width) return;
            dpr = Math.min(cap, root.devicePixelRatio || 1); W = b.width; H = b.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); back = null; plan = null;
            pos.forEach(function (p) { p.x = clamp(p.x, 30, W - 30); p.y = clamp(p.y, pad.top + 30, H - pad.bottom - 30); });
        }
        function tableY() { return H - Math.max(pad.bottom + (H < 420 ? 14 : 34), H * 0.27); }

        // ─── The room, painted once ──────────────────────────────────────────
        function room() {
            back = document.createElement('canvas'); back.width = canvas.width; back.height = canvas.height;
            var g = back.getContext('2d'), y = tableY(), f; g.scale(dpr, dpr);
            f = g.createLinearGradient(0, 0, 0, y); f.addColorStop(0, '#bfe6e6'); f.addColorStop(1, '#f2f7e6'); g.fillStyle = f; g.fillRect(0, 0, W, H);
            // window with hills
            var ww = clamp(W * 0.34, 110, 300), wh = clamp(y * 0.62, 90, 330), wx = W * 0.05, wy = Math.max(24, y * 0.1);
            g.save(); rr(g, wx, wy, ww, wh, 16); g.clip(); f = g.createLinearGradient(0, wy, 0, wy + wh); f.addColorStop(0, '#86cdf3'); f.addColorStop(1, '#e8f8ff'); g.fillStyle = f; g.fillRect(wx, wy, ww, wh);
            g.fillStyle = 'rgba(255,255,255,.85)'; [[0.3, 0.3, 0.13], [0.42, 0.25, 0.16], [0.55, 0.31, 0.12]].forEach(function (q) { g.beginPath(); g.arc(wx + ww * q[0], wy + wh * q[1], ww * q[2], 0, TAU); g.fill(); });
            g.fillStyle = '#9fd68b'; g.beginPath(); g.ellipse(wx + ww * 0.2, wy + wh * 1.1, ww * 0.7, wh * 0.42, 0, 0, TAU); g.fill(); g.fillStyle = '#6fbf73'; g.beginPath(); g.ellipse(wx + ww * 0.9, wy + wh * 1.12, ww * 0.62, wh * 0.36, 0, 0, TAU); g.fill(); g.restore();
            g.lineWidth = 9; g.strokeStyle = '#fffaf0'; rr(g, wx, wy, ww, wh, 16); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh * 0.52); g.lineTo(wx + ww, wy + wh * 0.52); g.stroke();
            f = g.createLinearGradient(wx, wy, W * 0.8, y); f.addColorStop(0, 'rgba(255,250,214,.55)'); f.addColorStop(1, 'rgba(255,250,214,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + ww, wy); g.lineTo(W * 0.95, y); g.lineTo(W * 0.3, y); g.fill();
            // table
            f = g.createLinearGradient(0, y, 0, H); f.addColorStop(0, '#eab676'); f.addColorStop(1, '#c98748'); g.fillStyle = f; g.fillRect(0, y, W, H - y); g.fillStyle = '#f7cf98'; g.fillRect(0, y, W, 6);
            g.strokeStyle = 'rgba(140,82,34,.2)'; g.lineWidth = 1.5; for (var i = 1; i < 6; i++) { var gy = y + 8 + (H - y) * i * i / 28; g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(W * 0.3, gy + 6, W * 0.6, gy - 5, W, gy + 3); g.stroke(); }
        }
        /** Little flasks on the wall shelf: one for every reaction that is running. */
        function shelfLine() {
            if (!shelf.length || mode !== 'react') return;
            var y = tableY(), sy = pad.top + Math.max(34, (y - pad.top) * 0.16), x0 = W * 0.46, w = W * 0.5, s = clamp(w / 14, 11, 26);
            if (y - pad.top < 200) return;
            c.fillStyle = 'rgba(120,72,34,.2)'; c.fillRect(x0, sy + 8, w, 5); c.fillStyle = '#d99c5e'; rr(c, x0 - 6, sy, w + 12, 8, 4); c.fill();
            shelf.forEach(function (id, i) {
                var x = x0 + w * (i + 0.5) / 13; c.beginPath(); c.moveTo(x - s * 0.13, sy - s * 1.25); c.lineTo(x - s * 0.13, sy - s * 0.8); c.lineTo(x - s * 0.44, sy - 1); c.lineTo(x + s * 0.44, sy - 1); c.lineTo(x + s * 0.13, sy - s * 0.8); c.lineTo(x + s * 0.13, sy - s * 1.25); c.closePath();
                c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.save(); c.clip(); c.fillStyle = TINT[id]; c.fillRect(x - s, sy - s * 0.55, s * 2, s); c.restore(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(31,58,77,.5)'; c.stroke();
            });
        }

        // ─── What the eye sees ───────────────────────────────────────────────
        function flame(x, y, s) {
            c.fillStyle = '#6d7b88'; rr(c, x - s * 0.13, y + s * 0.1, s * 0.26, s * 0.55, 3); c.fill(); rr(c, x - s * 0.36, y + s * 0.58, s * 0.72, s * 0.14, 5); c.fill();
            [['#3f9df0', 1], ['#a8dcff', 0.55]].forEach(function (q) { var k = q[1] * (1 + 0.08 * Math.sin(t * 13)), h = s * 0.62 * k, w = s * 0.24 * k; c.fillStyle = q[0]; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(x, y + s * 0.1 - h); c.bezierCurveTo(x + w, y - h * 0.4, x + w, y + s * 0.1, x, y + s * 0.1); c.bezierCurveTo(x - w, y + s * 0.1, x - w, y - h * 0.4, x, y + s * 0.1 - h); c.fill(); });
            c.globalAlpha = 1;
        }
        function bubbles(x, y, w, h, n, col, up) { for (var i = 0; i < n; i++) { var k = (t * (0.35 + (i % 5) * 0.07) + i * 0.37) % 1, r = 1.5 + (i % 3) * 1.1 + w * 0.012; c.beginPath(); c.arc(x + ((i * 0.618) % 1 - 0.5) * w + Math.sin(t * 3 + i) * 2, y - k * h * (up || 1), r, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.lineWidth = 1; c.strokeStyle = col || 'rgba(70,130,160,.55)'; c.stroke(); } }
        function wisps(x, y, s, n) { c.lineCap = 'round'; for (var i = 0; i < n; i++) { var k = (t * 0.25 + i / n) % 1; c.globalAlpha = 0.5 * Math.sin(k * Math.PI); c.lineWidth = s * 0.07; c.strokeStyle = '#fff'; c.beginPath(); for (var j = 0; j <= 6; j++) { var yy = y - k * s * 0.9 - j * s * 0.06, xx = x + (i - (n - 1) / 2) * s * 0.25 + Math.sin(j * 0.9 + t * 2 + i) * s * 0.05; j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.globalAlpha = 1; }
        function shade(x, y, w) { c.fillStyle = 'rgba(94,52,18,.22)'; c.beginPath(); c.ellipse(x, y, w, w * 0.14, 0, 0, TAU); c.fill(); }
        /** A beaker with its liquid; inside() draws what stands in it, clipped to the glass. */
        function glass(x, y, w, h, col, level, inside) {
            shade(x, y + 2, w * 0.62); var l = x - w / 2, top = y - h, ly = y - h * level;
            c.save(); rr(c, l, top - 20, w, h + 20, w * 0.13); c.clip(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(l, top, w, h);
            c.globalAlpha = 0.88; c.fillStyle = col; c.fillRect(l, ly, w, h); c.globalAlpha = 1; if (inside) inside(ly);
            c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x, ly, w / 2, w * 0.055, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.38)'; rr(c, l + w * 0.08, top + h * 0.1, w * 0.075, h * 0.76, 9); c.fill(); c.restore();
            c.lineWidth = Math.max(2.5, w * 0.022); c.strokeStyle = 'rgba(64,110,132,.75)'; c.beginPath(); c.moveTo(l - w * 0.05, top - 2); c.quadraticCurveTo(l, top, l, top + 10); c.lineTo(l, y - w * 0.13); c.quadraticCurveTo(l, y, l + w * 0.13, y); c.lineTo(l + w * 0.87, y); c.quadraticCurveTo(l + w, y, l + w, y - w * 0.13); c.lineTo(l + w, top + 10); c.quadraticCurveTo(l + w, top, l + w * 1.05, top - 2); c.stroke();
            c.lineWidth = 1.5; for (var i = 1; i < 5; i++) { c.beginPath(); c.moveTo(l + w * 0.97, y - h * i * 0.18); c.lineTo(l + w * (i % 2 ? 0.86 : 0.8), y - h * i * 0.18); c.stroke(); }
        }
        var KIT = {
            dish: function (k, x, y, s, q) {
                shade(x, y + 3, s * 0.42); flame(x, y - s * 0.32, s * 0.45);
                c.strokeStyle = '#6d7b88'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - s * 0.42, y); c.lineTo(x - s * 0.34, y - s * 0.52); c.lineTo(x + s * 0.34, y - s * 0.52); c.lineTo(x + s * 0.42, y); c.stroke();
                var dy = y - s * 0.55, col = mix(k.a, k.b, q);
                if (k.lumps) [[-0.17, 0, 0.13], [0.15, 0, 0.14], [0, -0.07, 0.15]].forEach(function (z, i) { c.fillStyle = i === 2 ? col : mix(k.a, '#cfcabd', 0.5 * (1 - q)); c.beginPath(); for (var j = 0; j < 7; j++) { var a = j * TAU / 7 + i, r = s * z[2] * (0.88 + 0.16 * ((j * 7 + i * 3) % 4) / 3); c.lineTo(x + s * z[0] + Math.cos(a) * r, dy + s * z[1] - s * 0.06 + Math.sin(a) * r * 0.8); } c.closePath(); c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(100,90,70,.35)'; c.stroke(); });
                else { c.fillStyle = col; c.beginPath(); c.moveTo(x - s * 0.3, dy); c.quadraticCurveTo(x - s * 0.08, dy - s * 0.26, x, dy - s * 0.25); c.quadraticCurveTo(x + s * 0.12, dy - s * 0.24, x + s * 0.3, dy); c.fill(); c.globalAlpha = 1 - q; for (var i = 0; i < 26; i++) { c.fillStyle = i % 2 ? k.dot : '#6e7479'; var u = (i * 0.618) % 1 - 0.5, v = (i * 0.38) % 1; c.beginPath(); c.arc(x + u * s * 0.5 * (1 - v * 0.6), dy - v * s * 0.2 * (1 - Math.abs(u)), s * 0.013 + 1, 0, TAU); c.fill(); } c.globalAlpha = 1; if (q > 0.05 && q < 0.95) { c.globalAlpha = 0.55 * Math.sin(q * Math.PI); c.fillStyle = '#ff7a2e'; c.beginPath(); c.ellipse(x, dy - s * 0.05, s * 0.24, s * 0.08, 0, 0, TAU); c.fill(); c.globalAlpha = 1; } }
                c.fillStyle = '#fdfdfb'; c.beginPath(); c.moveTo(x - s * 0.38, dy - s * 0.02); c.quadraticCurveTo(x, dy + s * 0.18, x + s * 0.38, dy - s * 0.02); c.quadraticCurveTo(x, dy + s * 0.07, x - s * 0.38, dy - s * 0.02); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(64,90,110,.45)'; c.stroke();
                if (k.gas) wisps(x, dy - s * 0.18, s * 0.6, 3);
            },
            sheet: function (k, x, y, s, q) {
                shade(x, y + 3, s * 0.42); if (k.fire) flame(x, y - s * 0.3, s * 0.48);
                c.strokeStyle = '#6d7b88'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - s * 0.46, y); c.lineTo(x - s * 0.46, y - s * 0.78); c.lineTo(x - s * 0.3, y - s * 0.72); c.stroke(); c.beginPath(); c.moveTo(x - s * 0.56, y); c.lineTo(x - s * 0.36, y); c.stroke();
                c.save(); c.translate(x, y - s * 0.74); c.rotate(-0.06); var w = s * 0.74, h = s * 0.34; rr(c, -w / 2, -h / 2, w, h, 6); c.fillStyle = k.a; c.fill(); c.save(); c.clip();
                var g = c.createRadialGradient(0, h * 0.4, 1, 0, h * 0.4, w * 0.75), e = clamp(q * 1.25, 0.001, 1); g.addColorStop(0, k.b); g.addColorStop(e * 0.75, k.b); g.addColorStop(e, k.a); if (q > 0.01) { c.globalAlpha = Math.min(1, q * 3) * (k.fire ? 1 : 0.8); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); c.globalAlpha = 1; }
                c.fillStyle = 'rgba(255,255,255,' + (0.5 - q * 0.36) + ')'; c.beginPath(); c.moveTo(-w * 0.3, -h / 2); c.lineTo(-w * 0.12, -h / 2); c.lineTo(-w * 0.26, h / 2); c.lineTo(-w * 0.44, h / 2); c.fill(); c.restore(); c.lineWidth = 2; c.strokeStyle = 'rgba(50,40,40,.45)'; rr(c, -w / 2, -h / 2, w, h, 6); c.stroke(); c.restore();
            },
            electro: function (k, x, y, s, q) {
                glass(x, y, s * 0.92, s * 0.52, '#c9ebf5', 0.8);
                [[-0.2, 1, '−'], [0.2, 0.5, '+']].forEach(function (z) { // twice as much hydrogen, at the minus side
                    var tx = x + s * z[0], w = s * 0.19, top = y - s * 0.98, bot = y - s * 0.16, gas = (bot - top) * 0.62 * q * z[1];
                    c.save(); rr(c, tx - w / 2, top, w, bot - top + 12, w * 0.45); c.clip(); c.fillStyle = 'rgba(190,230,243,.92)'; c.fillRect(tx - w, top, w * 2, s); c.fillStyle = 'rgba(255,255,255,.88)'; c.fillRect(tx - w, top, w * 2, gas); c.fillStyle = '#4c5862'; rr(c, tx - w * 0.1, bot - s * 0.22, w * 0.2, s * 0.3, 3); c.fill();
                    bubbles(tx, bot - s * 0.05, w * 0.6, bot - top - gas - s * 0.05, z[1] === 1 ? 12 : 6); c.restore();
                    c.lineWidth = 2.5; c.strokeStyle = 'rgba(64,110,132,.75)'; c.beginPath(); c.moveTo(tx - w / 2, bot); c.lineTo(tx - w / 2, top + w * 0.4); c.quadraticCurveTo(tx - w / 2, top, tx, top); c.quadraticCurveTo(tx + w / 2, top, tx + w / 2, top + w * 0.4); c.lineTo(tx + w / 2, bot); c.stroke();
                    c.fillStyle = '#1f3a4d'; c.font = '800 ' + Math.max(14, s * 0.1) + 'px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(z[1] === 1 ? 'H₂' : 'O₂', tx, top + w * 0.72);
                });
                var by = y - s * 0.02; c.fillStyle = '#ef6a4c'; rr(c, x - s * 0.16, by, s * 0.32, s * 0.15, 5); c.fill(); c.fillStyle = '#ffd36b'; rr(c, x + s * 0.02, by, s * 0.14, s * 0.15, 5); c.fill(); c.fillStyle = '#1f3a4d'; c.font = '800 ' + Math.max(13, s * 0.1) + 'px sans-serif'; c.fillText('−', x - s * 0.08, by + s * 0.08); c.fillText('+', x + s * 0.09, by + s * 0.08);
            },
            plant: function (k, x, y, s) {
                glass(x, y, s * 0.74, s * 0.9, '#cfeef0', 0.86, function (ly) {
                    c.lineCap = 'round'; for (var i = 0; i < 3; i++) { var bx = x + (i - 1) * s * 0.15; for (var j = 0; j < 7; j++) { var yy = y - s * 0.06 - j * s * 0.09, sway = Math.sin(t * 1.2 + j * 0.5 + i) * s * 0.018 * j / 3; c.strokeStyle = '#2f8a45'; c.lineWidth = s * 0.018; c.beginPath(); c.moveTo(bx + sway, yy); c.lineTo(bx + sway * 1.1, yy - s * 0.09); c.stroke(); [-1, 1].forEach(function (d) { c.fillStyle = j % 2 ? '#4db45c' : '#69cc6f'; c.beginPath(); c.ellipse(bx + sway + d * s * 0.055, yy - s * 0.03, s * 0.06, s * 0.02, -d * 0.55, 0, TAU); c.fill(); }); } }
                    bubbles(x, y - s * 0.12, s * 0.5, s * 0.62, 16);
                });
                c.globalAlpha = 0.3; c.fillStyle = '#fff3a6'; c.beginPath(); c.moveTo(x - s * 1.1, y - s * 1.5); c.lineTo(x - s * 0.6, y - s * 1.6); c.lineTo(x + s * 0.4, y); c.lineTo(x - s * 0.36, y); c.fill(); c.globalAlpha = 1;
            },
            beaker: function (k, x, y, s, q) {
                if (k.warm) wisps(x, y - s * 0.78, s * 0.5, 3);
                glass(x, y, s * 0.78, s * 0.84, mix(k.a, k.b, q), 0.7, function (ly) {
                    var i;
                    if (k.settle) { c.fillStyle = k.settle; for (i = 0; i < 46; i++) { var u = (i * 0.618) % 1, drop = clamp(q * 1.7 - (i % 9) * 0.09, 0, 1), py = ly + 8 + ((i * 0.377) % 1) * s * 0.42, end = y - s * 0.05 - (i % 4) * s * 0.022; c.globalAlpha = Math.min(1, q * 3) * 0.9; c.beginPath(); c.ellipse(x + (u - 0.5) * s * 0.7, py + (end - py) * drop * drop, s * (k.flakes ? 0.05 : 0.03), s * 0.024, i, 0, TAU); c.fill(); } c.globalAlpha = 1; }
                    if (k.lump) for (i = 0; i < 4; i++) { c.fillStyle = k.lump; c.beginPath(); c.ellipse(x + (i - 1.5) * s * 0.15, y - s * 0.06, s * 0.075 * (1 - q * 0.45), s * 0.05 * (1 - q * 0.45), i, 0, TAU); c.fill(); c.strokeStyle = 'rgba(40,50,70,.4)'; c.lineWidth = 1.5; c.stroke(); }
                    if (k.powder) { c.fillStyle = k.powder; c.beginPath(); c.ellipse(x, y - 2, s * 0.32 * (1 - q * 0.75), s * 0.12 * (1 - q), 0, Math.PI, TAU); c.fill(); for (i = 0; i < 18; i++) { c.globalAlpha = 1 - q; c.beginPath(); c.arc(x + Math.sin(i * 2.4 + t * 1.3) * s * 0.3, y - s * 0.1 - ((i * 0.29) % 1) * s * 0.36, 2, 0, TAU); c.fill(); } c.globalAlpha = 1; }
                    if (k.bubbles) bubbles(x, y - s * 0.08, s * 0.56, s * 0.48, 22);
                });
                if (k.nail) { c.save(); c.translate(x + s * 0.05, y - s * 0.08); c.rotate(0.22); c.lineCap = 'round'; c.strokeStyle = '#8f989f'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.98); c.stroke(); c.beginPath(); c.moveTo(-s * 0.08, -s * 0.98); c.lineTo(s * 0.08, -s * 0.98); c.stroke(); c.strokeStyle = '#c8642f'; c.globalAlpha = Math.min(1, q * 2); c.lineWidth = s * (0.075 + 0.025 * q); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.47); c.stroke(); c.restore(); }
                if (k.straw) { c.lineCap = 'round'; c.strokeStyle = 'rgba(120,170,190,.8)'; c.lineWidth = s * 0.055; c.beginPath(); c.moveTo(x + s * 0.32, y - s * 1.15); c.lineTo(x + s * 0.06, y - s * 0.12); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = s * 0.025; c.stroke(); bubbles(x + s * 0.02, y - s * 0.12, s * 0.2, s * 0.44, 10); }
                if (k.steam) wisps(x, y - s * 0.7, s * 0.8, 5);
            },
        };

        // ─── The lens: the very same atoms before and after ──────────────────
        function place(list, R) {
            var items = []; list.forEach(function (z) { for (var i = 0; i < z[1]; i++) items.push({ f: z[0], x: 0, y: 0, r: SHAPE[z[0]].r * (SHAPE[z[0]].r > 3 ? 0.88 : 1) + 0.35 }); });
            items.forEach(function (p, i) { var a = i * 2.4, d = Math.sqrt(i) * 1.6; p.x = Math.cos(a) * d; p.y = Math.sin(a) * d; });
            for (var k = 0; k < 220; k++) for (var i = 0; i < items.length; i++) { items[i].x *= 0.97; items[i].y *= 0.97; for (var j = 0; j < i; j++) { var a = items[i], b = items[j], dx = a.x - b.x || 0.01, dy = a.y - b.y || 0.01, d = Math.hypot(dx, dy), o = (a.r + b.r - d) / 2; if (o > 0) { a.x += dx / d * o; a.y += dy / d * o; b.x -= dx / d * o; b.y -= dy / d * o; } } }
            var all = items.reduce(function (a, p) { return a + p.r * p.r; }, 0), mx = items.reduce(function (a, p) { return a + p.x * p.r * p.r; }, 0) / all, my = items.reduce(function (a, p) { return a + p.y * p.r * p.r; }, 0) / all; items.forEach(function (p) { p.x -= mx; p.y -= my; });
            var far = Math.max.apply(null, items.map(function (p) { return Math.hypot(p.x, p.y) + SHAPE[p.f].r; }));
            return { items: items, u: Math.min(R * 0.93 / far, R * 0.23) };
        }
        function planFor(id, R) {
            var r = L.reaction(id), A = place(r.l, R), B = place(r.r, R), u = Math.min(A.u, B.u), from = [], to = {}, atoms = [], sticksA = [], sticksB = [];
            A.items.forEach(function (p) { var k = from.length; SHAPE[p.f].a.forEach(function (a) { from.push({ el: a[0], x: (p.x + a[1]) * u, y: (p.y + a[2]) * u }); }); SHAPE[p.f].b.forEach(function (b) { sticksA.push([b[0] + k, b[1] + k, b[2]]); }); });
            var order = [];
            B.items.forEach(function (p) { var base = order.length; SHAPE[p.f].a.forEach(function (a) { (to[a[0]] = to[a[0]] || []).push(order.length); order.push({ x: (p.x + a[1]) * u, y: (p.y + a[2]) * u }); }); SHAPE[p.f].b.forEach(function (b) { sticksB.push([b[0] + base, b[1] + base, b[2]]); }); });
            var seat = {}; from.forEach(function (a, i) { var k = to[a.el].shift(); seat[k] = i; atoms.push({ el: a.el, r: ATOM[a.el][3] * u, x1: a.x, y1: a.y, x2: order[k].x, y2: order[k].y, x: a.x, y: a.y }); });
            return { id: id, R: R, u: u, atoms: atoms, a: sticksA, b: sticksB.map(function (b) { return [seat[b[0]], seat[b[1]], b[2]]; }) };
        }
        var LOOP = 7.5;
        function lens(x, y, R, k) {
            if (!plan || plan.id !== rid || Math.abs(plan.R - R) > 1) plan = planFor(rid, R);
            c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.shadowColor = 'rgba(31,58,77,.3)'; c.shadowBlur = 16; c.shadowOffsetY = 6; var g = c.createRadialGradient(x - R * 0.3, y - R * 0.4, R * 0.1, x, y, R); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dcedf2'); c.fillStyle = g; c.fill(); c.restore();
            c.save(); c.beginPath(); c.arc(x, y, R - 3, 0, TAU); c.clip();
            var m = ease((k - 0.32) / 0.3), swirl = Math.sin(m * Math.PI), jig = still ? 0 : 1;
            plan.atoms.forEach(function (a, i) { var px = a.x1 + (a.x2 - a.x1) * m, py = a.y1 + (a.y2 - a.y1) * m, s = swirl * R * 0.16; a.x = x + px - py * swirl * 0.35 + Math.sin(i * 2.1) * s + jig * Math.sin(t * 2.6 + i * 1.7) * 0.7; a.y = y + py + px * swirl * 0.35 + Math.cos(i * 2.1) * s + jig * Math.cos(t * 2.3 + i) * 0.7; });
            var on = m < 0.12 ? [plan.a, 1 - m / 0.12] : m > 0.88 ? [plan.b, (m - 0.88) / 0.12] : null;
            if (on) { c.globalAlpha = on[1]; on[0].forEach(function (b) { var p = plan.atoms[b[0]], q = plan.atoms[b[1]]; stick(c, p.x, p.y, q.x, q.y, b[2], Math.max(1.4, plan.u * 0.2)); }); c.globalAlpha = 1; }
            plan.atoms.forEach(function (a) { ball(c, a.el, a.x, a.y, a.r, dpr); }); c.restore();
            c.lineWidth = Math.max(6, R * 0.07); c.strokeStyle = '#f3a43b'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x, y, R + 1, 3.5, 4.9); c.stroke();
            var ph = m < 0.5 ? 'before' : 'after'; if (ph !== lastPhase) { lastPhase = ph; if (api.onPhase) api.onPhase(ph); }
        }
        function react(dt) {
            clock = (clock + dt * (1 + kick * 2)) % LOOP; kick = Math.max(0, kick - dt * 1.6);
            var k = clock / LOOP, q = ease((k - 0.25) / 0.45) * (1 - ease((k - 0.93) / 0.07)), y = tableY(), top = pad.top + 6, room_ = y - top, wide = W > 620;
            shelfLine();
            var R = Math.min(W * (wide ? 0.19 : 0.235), room_ * (H < 420 ? 0.5 : 0.38), 190), s = Math.min(W * (wide ? 0.4 : 0.47), room_ * (H < 420 ? 1 : 0.82), 380), vx = W * (wide ? 0.31 : 0.25), vy = y + (H - pad.bottom - y) * 0.42, lx = W * (wide ? 0.69 : 0.735), ly = Math.max(top + R - 2, Math.min(y - R * 0.3, vy - R - 4));
            // handle and the light cone from the vessel to the lens
            c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(vx + s * 0.1, vy - s * 0.3); c.lineTo(lx - R * 0.3, ly - R * 0.95); c.lineTo(lx - R * 0.3, ly + R * 0.95); c.fill();
            c.lineCap = 'round'; c.lineWidth = R * 0.2; c.strokeStyle = '#8a4f27'; c.beginPath(); c.moveTo(lx + R * 0.76, ly + R * 0.76); c.lineTo(lx + R * 1.12, ly + R * 1.12); c.stroke();
            var squash = 1 + kick * 0.05 * Math.sin(t * 30); c.save(); c.translate(vx, vy); c.scale(squash, 2 - squash); c.translate(-vx, -vy); KIT[LOOK[rid].kit](LOOK[rid], vx, vy, s, q); c.restore();
            lens(lx, ly, R, k);
        }

        // ─── The balance: every molecule the player has put on it ────────────
        function pan(list, from, x, y, w, h) {
            var items = []; list.forEach(function (z, i) { for (var k = 0; k < coefs[from + i]; k++) items.push(z[0]); });
            c.fillStyle = '#7d8b97'; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + 26, x + w / 2, y); c.closePath(); c.fill(); c.fillStyle = '#b9c6cf'; rr(c, x - w / 2 - 4, y - 5, w + 8, 9, 4); c.fill();
            if (!items.length) return;
            var u = Math.min(17, w * 0.105), rows, total;
            for (var tries = 0; tries < 30; tries++) { rows = [[]]; var x0 = 0; items.forEach(function (f) { var fw = SHAPE[f].w * u + 5; if (x0 + fw > w && x0) { rows.push([]); x0 = 0; } rows[rows.length - 1].push(f); x0 += fw; }); total = rows.reduce(function (a, r) { return a + Math.max.apply(null, r.map(function (f) { return SHAPE[f].h * u; })) + 4; }, 0); if (total <= h && items.every(function (f) { return SHAPE[f].w * u <= w; })) break; u *= 0.92; }
            var by = y - 6; rows.forEach(function (r) { var rh = Math.max.apply(null, r.map(function (f) { return SHAPE[f].h * u; })), rw = r.reduce(function (a, f) { return a + SHAPE[f].w * u + 5; }, -5), rx = x - rw / 2; r.forEach(function (f) { cluster(c, f, rx + SHAPE[f].w * u / 2, by - SHAPE[f].h * u / 2, u, dpr); rx += SHAPE[f].w * u + 5; }); by -= rh + 4; });
        }
        function scale(dt) {
            var r = L.reaction(rid), w = L.weigh(rid, coefs), want = clamp((w.right - w.left) / Math.max(40, w.left, w.right), -1, 1) * 0.17; tilt += (want - tilt) * Math.min(1, dt * 7);
            var y = tableY(), cx = W / 2, arm = Math.min(W * 0.26, 230), base = Math.min(y + (H - pad.bottom - y) * 0.3, H - pad.bottom - 28), low = base - Math.max(26, (base - pad.top) * 0.12), pw = Math.min(W * 0.42, arm * 1.62, 340);
            shade(cx, base, arm * 0.6); c.fillStyle = '#8a4f27'; rr(c, cx - arm * 0.42, base - 12, arm * 0.84, 14, 7); c.fill(); c.fillStyle = '#b06a38'; c.beginPath(); c.moveTo(cx - 9, base - 10); c.lineTo(cx - 5, low + 4); c.lineTo(cx + 5, low + 4); c.lineTo(cx + 9, base - 10); c.fill();
            var dx = Math.cos(tilt) * arm, dy = Math.sin(tilt) * arm; c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = w.even ? '#2f9e6b' : '#f3a43b'; c.beginPath(); c.moveTo(cx - dx, low - dy); c.lineTo(cx + dx, low + dy); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, low, 7, 0, TAU); c.fill();
            var room_ = low - arm * 0.17 - pad.top - 22; pan(r.l, 0, cx - dx, low - dy - 12, pw, room_); pan(r.r, r.l.length, cx + dx, low + dy - 12, pw, room_);
            c.font = '800 17px "Baloo 2",Jakarta,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            [[cx - arm, w.left], [cx + arm, w.right]].forEach(function (z) { var s = String(z[1]).replace('.', root.T ? T(',', '.') : ','); c.fillStyle = w.even ? '#2f9e6b' : '#1f3a4d'; rr(c, z[0] - 32, base + 1, 64, 26, 13); c.fill(); c.fillStyle = '#fff'; c.fillText(s, z[0], base + 15); });
        }

        // ─── Atoms with hands ────────────────────────────────────────────────
        var tab = L.table(), pos = [], drag = -1, moved = 0, touch = null, chosen = -1, apart = true, flying = [], guide = '';
        function size(i) { return ATOM[tab.atoms[i]][3] * unit(); }
        function unit() { return clamp(Math.min(W, H - pad.top - pad.bottom) * 0.108, 23, 46); }
        function gap(i, j) { return (size(i) + size(j)) * 1.16; }
        function handsOf(i) {
            var taken = []; tab.bonds.forEach(function (b) { var o = b[0] === i ? b[1] : b[1] === i ? b[0] : -1; if (o >= 0) taken.push(Math.atan2(pos[o].y - pos[i].y, pos[o].x - pos[i].x)); });
            var out = [], n = L.freeHands(tab, i); if (!taken.length) { for (var k = 0; k < n; k++) out.push(-Math.PI / 2 + k * TAU / n + (n === 1 ? 0.6 : 0)); return out; }
            for (var h = 0; h < n; h++) { var s = taken.concat(out).sort(function (a, b) { return a - b; }), best = 0, at = 0; for (var q = 0; q < s.length; q++) { var nx = q + 1 < s.length ? s[q + 1] : s[0] + TAU; if (nx - s[q] > best) { best = nx - s[q]; at = s[q] + best / 2; } } at = Math.atan2(Math.sin(at), Math.cos(at)); out.push(at); }
            return out;
        }
        function canMore(b) { return b[2] < 3 && L.freeHands(tab, b[0]) > 0 && L.freeHands(tab, b[1]) > 0; }
        function physics(dt) {
            var n = pos.length, i, j; for (i = 0; i < n; i++) { pos[i].fx = 0; pos[i].fy = 0; }
            for (i = 0; i < n; i++) for (j = 0; j < i; j++) {
                var dx = pos[i].x - pos[j].x || 0.1, dy = pos[i].y - pos[j].y || 0.1, d = Math.hypot(dx, dy), b = tab.bonds.filter(function (z) { return (z[0] === i && z[1] === j) || (z[0] === j && z[1] === i); })[0], f;
                if (b) f = (gap(i, j) - d) * 60; else { var same = L.group(tab, i).indexOf(j) >= 0, far = (size(i) + size(j)) * (same ? 1.75 : 1.3); f = d < far && !(drag === i || drag === j) ? (far - d) * (same ? 26 : 14) : 0; }
                dx /= d; dy /= d; pos[i].fx += dx * f; pos[i].fy += dy * f; pos[j].fx -= dx * f; pos[j].fy -= dy * f;
            }
            pos.forEach(function (p, i) { if (i === drag) return; p.vx = (p.vx + p.fx * dt) * 0.86; p.vy = (p.vy + p.fy * dt) * 0.86; p.x = clamp(p.x + p.vx * dt * 8, size(i) + 14, W - size(i) - 14); p.y = clamp(p.y + p.vy * dt * 8, pad.top + size(i) + 14, H - pad.bottom - size(i) - 10); p.in = Math.min(1, p.in + dt * 4); });
        }
        function tryJoin(i, j) {
            if (L.freeHands(tab, i) < 1 || L.freeHands(tab, j) < 1 || !L.join(tab, i, j)) return false;
            spark((pos[i].x + pos[j].x) / 2, (pos[i].y + pos[j].y) / 2, '#ffd35a', 9); if (api.onJoin) api.onJoin(i); return true;
        }
        function build(dt) {
            var x0 = 14, y0 = pad.top + 8, w = W - 28, h = H - pad.top - pad.bottom - 14;
            c.fillStyle = 'rgba(255,253,246,.62)'; rr(c, x0, y0, w, h, 26); c.fill(); c.setLineDash([7, 8]); c.lineWidth = 2; c.strokeStyle = 'rgba(31,58,77,.2)'; c.stroke(); c.setLineDash([]);
            if (!pos.length && !flying.length && guide) { c.fillStyle = 'rgba(31,58,77,.75)'; c.font = '700 16px Jakarta,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; guide.split('\n').forEach(function (l, i, a) { c.fillText(l, W / 2, y0 + h / 2 + (i - (a.length - 1) / 2) * 24); }); }
            for (var k = 0; k < 2; k++) physics(Math.min(dt, 0.03) / 2);
            tab.bonds.forEach(function (b) { stick(c, pos[b[0]].x, pos[b[0]].y, pos[b[1]].x, pos[b[1]].y, b[2], 7); });
            pos.forEach(function (p, i) { var r = size(i) * p.in; c.lineCap = 'round'; handsOf(i).forEach(function (a) { var a2 = a + (still ? 0 : Math.sin(t * 3 + i) * 0.09), ex = p.x + Math.cos(a2) * r * 1.42, ey = p.y + Math.sin(a2) * r * 1.42; c.lineWidth = 7; c.strokeStyle = ATOM[tab.atoms[i]][1]; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(ex, ey); c.stroke(); c.fillStyle = '#ffd9b0'; c.strokeStyle = 'rgba(31,46,66,.45)'; c.lineWidth = 1.5; c.beginPath(); c.arc(ex, ey, 6.5, 0, TAU); c.fill(); c.stroke(); }); });
            pos.forEach(function (p, i) { if (i === chosen) { c.lineWidth = 4; c.strokeStyle = '#ffb21f'; c.beginPath(); c.arc(p.x, p.y, size(i) + 6, 0, TAU); c.stroke(); } ball(c, tab.atoms[i], p.x, p.y, size(i) * p.in, dpr); });
            tab.bonds.forEach(function (b) { if (!canMore(b)) return; var x = (pos[b[0]].x + pos[b[1]].x) / 2, y = (pos[b[0]].y + pos[b[1]].y) / 2, r = 13 + (still ? 0 : Math.sin(t * 5) * 1.5); c.fillStyle = '#2f9e6b'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.stroke(); });
            flying = flying.filter(function (f) { return (f.t += dt) < 1.5; }); flying.forEach(function (f) { var k = f.t / 1.5, u = unit() * (1 + 0.5 * Math.sin(Math.min(1, k * 2.2) * Math.PI / 2)) * (k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1); c.globalAlpha = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1; cluster(c, f.id, f.x + (W / 2 - f.x) * ease(k * 2.4), f.y + (pad.top + (H - pad.top - pad.bottom) * 0.42 - f.y) * ease(k * 2.4), Math.min(u, W * 0.7 / SHAPE[f.id].w), dpr); c.globalAlpha = 1; });
        }
        function hit(x, y) { var best = -1, d = 1e9; pos.forEach(function (p, i) { var q = Math.hypot(p.x - x, p.y - y) - size(i); if (q < 14 && q < d) { d = q; best = i; } }); return best; }
        function at(e) { var b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
        canvas.addEventListener('pointerdown', function (e) {
            var p = at(e);
            if (mode === 'metals') { var i = Math.floor((p.x - tubes.x) / tubes.w); if (i >= 0 && i < 4 && p.y > pad.top && api.onPick) api.onPick(i); return; }
            if (mode !== 'build') return;
            for (var k = 0; k < tab.bonds.length; k++) { var b = tab.bonds[k]; if (canMore(b) && Math.hypot((pos[b[0]].x + pos[b[1]].x) / 2 - p.x, (pos[b[0]].y + pos[b[1]].y) / 2 - p.y) < 24) { tryJoin(b[0], b[1]); chosen = -1; return; } }
            drag = hit(p.x, p.y); moved = 0; apart = true; touch = p; if (drag >= 0 && canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* a pen that already left */ }
        });
        canvas.addEventListener('pointermove', function (e) {
            if (mode !== 'build' || drag < 0) return; var p = at(e); moved += Math.hypot(p.x - touch.x, p.y - touch.y); touch = p; if (moved < 6) return;
            pos[drag].x = clamp(p.x, 20, W - 20); pos[drag].y = clamp(p.y, pad.top + 10, H - pad.bottom - 10);
            var mine = L.group(tab, drag), me = drag, near = -1; pos.forEach(function (q, i) { if (mine.indexOf(i) < 0 && Math.hypot(q.x - pos[me].x, q.y - pos[me].y) < gap(i, me) * 1.02) near = i; });
            if (near < 0) apart = true; else if (apart) { apart = false; chosen = -1; var a = freeNear(mine, near), b = freeNear(L.group(tab, near), me); if (a < 0 || b < 0) { if (api.onFull) api.onFull(tab.atoms[a < 0 ? me : near]); } else tryJoin(a, b); }
        });
        /** Touching a molecule anywhere reaches its nearest atom with a free hand. */
        function freeNear(list, to) { var best = -1, d = 1e9; list.forEach(function (i) { var q = Math.hypot(pos[i].x - pos[to].x, pos[i].y - pos[to].y); if (L.freeHands(tab, i) > 0 && q < d) { d = q; best = i; } }); return best; }
        function up() { if (mode === 'build' && drag >= 0 && moved < 6) { if (chosen >= 0 && chosen !== drag && chosen < pos.length) { if (!tryJoin(chosen, drag) && api.onFull) api.onFull(tab.atoms[L.freeHands(tab, chosen) < 1 ? chosen : drag]); chosen = -1; } else chosen = chosen === drag ? -1 : drag; } drag = -1; }
        canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', function () { drag = -1; });

        // ─── pH and metals ───────────────────────────────────────────────────
        var cup = { ph: 2, kind: 'uni', level: 0.5, flow: 0, burette: true, shown: 2 }, tubes = { x: 0, w: 1, order: ['Fe', 'Cu', 'Mg', 'Zn'], picked: [] };
        function phScene(dt) {
            cup.shown += (cup.ph - cup.shown) * Math.min(1, dt * 9); cup.flow = Math.max(0, cup.flow - dt);
            var y = tableY(), vy = y + (H - pad.bottom - y) * 0.45, s = Math.min(W * 0.5, (y - pad.top) * 0.7, 330), x = W * 0.5, w = s * 0.86, h = s * 0.8, ly = vy - h * cup.level;
            if (cup.burette) { var bx = x, top = pad.top + 2, tip = vy - h - 12; c.strokeStyle = '#6d7b88'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w * 0.85, vy); c.lineTo(x + w * 0.85, top + 16); c.moveTo(x + w * 0.85, top + 34); c.lineTo(bx, top + 34); c.stroke(); c.fillStyle = 'rgba(235,248,252,.92)'; rr(c, bx - 11, top, 22, Math.max(20, tip - top - 22), 5); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(64,110,132,.8)'; c.stroke(); c.fillStyle = '#ef6a4c'; rr(c, bx - 15, tip - 24, 30, 9, 4); c.fill(); c.fillStyle = 'rgba(200,232,242,.95)'; c.beginPath(); c.moveTo(bx - 5, tip - 15); c.lineTo(bx + 5, tip - 15); c.lineTo(bx + 2, tip); c.lineTo(bx - 2, tip); c.fill(); c.stroke();
                if (cup.flow > 0) { var k = (t * 2.4) % 1; c.fillStyle = '#8ccbe4'; c.beginPath(); c.arc(bx, tip + (ly - tip) * k * k, 4.5, 0, TAU); c.fill(); } }
            glass(x, vy, w, h, indicator(cup.kind, cup.shown), cup.level, cup.flow > 0 ? function () { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, ly + h * 0.24, w * 0.24, h * 0.07, 0, t * 9, t * 9 + 4.4); c.stroke(); } : null);
            // the colour scale of the indicator with a pointer
            var gx = 18, gw = W - 36, gy = H - pad.bottom - 26, i; c.save(); rr(c, gx, gy, gw, 16, 8); c.clip(); for (i = 0; i < 70; i++) { c.fillStyle = indicator(cup.kind, i * 0.2); c.fillRect(gx + gw * i / 70, gy, gw / 70 + 1, 16); } c.restore(); c.lineWidth = 2; c.strokeStyle = '#fff'; rr(c, gx, gy, gw, 16, 8); c.stroke();
            var px = gx + gw * cup.shown / 14; px = clamp(px, gx + 24, gx + gw - 24); c.fillStyle = '#1f3a4d'; rr(c, px - 32, gy - 36, 64, 28, 14); c.fill(); c.beginPath(); c.moveTo(px - 7, gy - 9); c.lineTo(px + 7, gy - 9); c.lineTo(gx + gw * cup.shown / 14, gy + 3); c.fill(); c.fillStyle = '#fff'; c.font = '800 16px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('pH ' + cup.shown.toFixed(1).replace('.', root.T ? T(',', '.') : ','), px, gy - 21);
        }
        var FIZZ = { Mg: [34, '#c9ced2'], Zn: [13, '#8792ad'], Fe: [4, '#7d6a5e'], Cu: [0, '#d9763f'] };
        function metalScene() {
            var y = tableY(), vy = y + (H - pad.bottom - y) * 0.5, w = Math.min(W - 24, 560), h = Math.min((vy - pad.top) * 0.82, 330), tw; tubes.w = w / 4; tubes.x = (W - w) / 2; tw = Math.min(tubes.w * 0.52, 74);
            c.fillStyle = '#b06a38'; rr(c, tubes.x + 6, vy - h * 0.62, w - 12, 13, 6); c.fill(); c.fillStyle = '#8a4f27'; rr(c, tubes.x, vy - 10, w, 16, 7); c.fill();
            tubes.order.forEach(function (m, i) {
                var x = tubes.x + tubes.w * (i + 0.5), top = vy - h, F = FIZZ[m], n = tubes.picked.indexOf(m), bot = vy - 12; c.save(); rr(c, x - tw / 2, top - 30, tw, bot - top + 30, tw / 2); c.clip(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - tw, top, tw * 2, h); c.fillStyle = 'rgba(196,230,240,.95)'; c.fillRect(x - tw, top + h * 0.28, tw * 2, h);
                c.fillStyle = F[1]; rr(c, x - tw * 0.16, bot - h * 0.36, tw * 0.32, h * 0.3, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x - tw * 0.1, bot - h * 0.35, tw * 0.07, h * 0.27); bubbles(x, bot - h * 0.08, tw * 0.62, h * 0.52, F[0]); c.restore();
                c.lineWidth = 3; c.strokeStyle = 'rgba(64,110,132,.8)'; c.beginPath(); c.moveTo(x - tw / 2 - 4, top); c.lineTo(x - tw / 2, top + 5); c.lineTo(x - tw / 2, bot - tw / 2); c.arc(x, bot - tw / 2, tw / 2, Math.PI, 0, true); c.lineTo(x + tw / 2, top + 5); c.lineTo(x + tw / 2 + 4, top); c.stroke();
                c.fillStyle = n >= 0 ? '#2f9e6b' : '#fffdf6'; c.beginPath(); c.arc(x, vy + 13, 17, 0, TAU); c.fill(); c.fillStyle = n >= 0 ? '#fff' : '#1f3a4d'; c.font = '800 16px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n >= 0 ? String(n + 1) : m, x, vy + 14);
                if (n >= 0) { c.fillStyle = '#1f3a4d'; c.fillText(m, x, top - 14); }
            });
        }

        // ─── Small rewards ───────────────────────────────────────────────────
        function spark(x, y, col, n) { if (still) return; for (var i = 0; i < n; i++) { var a = i * TAU / n + t, v = 50 + (i % 4) * 26; sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: 0, col: col }); } }
        function extras(dt) {
            sparks = sparks.filter(function (p) { return (p.t += dt) < 0.7; }); sparks.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; c.globalAlpha = 1 - p.t / 0.7; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, 4.5 * (1 - p.t / 0.9), 0, TAU); c.fill(); });
            words = words.filter(function (p) { return (p.t += dt) < 1; }); words.forEach(function (p) { c.globalAlpha = Math.min(1, 2 - p.t * 2); c.font = '800 ' + (p.big || 24) + 'px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(31,58,77,.8)'; var y = p.y - (still ? 0 : p.t * 46); c.strokeText(p.s, p.x, y); c.fillStyle = '#ffe08a'; c.fillText(p.s, p.x, y); }); c.globalAlpha = 1;
        }
        var last = 0;
        function frame(now) {
            requestAnimationFrame(frame); if (document.hidden) { last = 0; return; }
            var raw = last ? (now - last) / 1000 : 0.016, dt = api.paused ? 0 : Math.min(0.05, raw); last = now; if (W < 2) resize(); if (api.paused && api.painted) return;
            // a slow phone gets fewer pixels before anything else
            if (raw > 0.03 && raw < 0.3) { if (++slow > 50 && cap > 1) { cap = cap > 1.5 ? 1.5 : 1; slow = 0; resize(); } } else slow = Math.max(0, slow - 1);
            t += dt; if (!back) room(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (mode === 'react') react(dt); else if (mode === 'scale') scale(dt); else if (mode === 'build') build(dt); else if (mode === 'ph') phScene(dt); else metalScene();
            extras(dt); api.painted = !!api.paused;
        }
        addEventListener('resize', resize); if (root.ResizeObserver) new ResizeObserver(resize).observe(canvas); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sprites = {}; });

        api.scene = function (m) { if (mode !== m) { mode = m; drag = chosen = -1; } }; api.sceneNow = function () { return mode; };
        api.pad = function (top, bottom) { if (pad.top !== top || pad.bottom !== bottom) { pad.top = top; pad.bottom = bottom; back = null; } };
        api.reaction = function (id, z) { if (rid !== id) { rid = id; clock = 0; tilt = 0; lastPhase = ''; } if (z) coefs = z; };
        api.shelf = function (list) { shelf = list; };
        api.kick = function (s, x, y) { kick = 1; words.push({ s: s, x: x, y: y, t: 0 }); spark(x, y, '#ffd35a', 7); };
        api.word = function (s, big) { words.push({ s: s, x: W / 2, y: pad.top + (H - pad.top - pad.bottom) * (mode === 'build' ? 0.86 : 0.3), t: 0, big: big || 28 }); };
        api.party = function () { ['#ffd35a', '#ef6a4c', '#5ab1e8', '#2f9e6b'].forEach(function (k, i) { spark(W * (0.3 + i * 0.13), H * 0.38, k, 10); }); };
        api.table = function () { return tab; }; api.guide = function (s) { guide = s; };
        api.addAtom = function (el) { if (!L.addAtom(tab, el)) return false; var n = pos.length, a = n * 2.4, d = unit() * (1.2 + n * 0.5); pos.push({ x: clamp(W / 2 + Math.cos(a) * d, 50, W - 50), y: clamp(pad.top + (H - pad.top - pad.bottom) / 2 + Math.sin(a) * d * 0.7, pad.top + 40, H - pad.bottom - 40), vx: 0, vy: 0, in: 0.2 }); return true; };
        api.clear = function () { tab = L.table(); pos = []; drag = chosen = -1; };
        api.fly = function (list, id) { var x = 0, y = 0; list.forEach(function (i) { x += pos[i].x / list.length; y += pos[i].y / list.length; }); flying.push({ id: id, x: x, y: y, t: 0 }); pos = L.take(tab, list).map(function (i) { return pos[i]; }); drag = chosen = -1; spark(x, y, '#ffd35a', 16); };
        api.cup = function (o) { Object.keys(o).forEach(function (k) { cup[k] = o[k]; }); }; api.tubes = function (order, picked) { tubes.order = order; tubes.picked = picked; };
        api.atomAt = function (i) { var b = canvas.getBoundingClientRect(); return { x: pos[i].x + b.left, y: pos[i].y + b.top }; };
        api.bondAt = function (k) { var b = canvas.getBoundingClientRect(), z = tab.bonds[k]; return { x: (pos[z[0]].x + pos[z[1]].x) / 2 + b.left, y: (pos[z[0]].y + pos[z[1]].y) / 2 + b.top }; };
        api.clockTo = function (k) { clock = k * LOOP; };
        resize(); requestAnimationFrame(frame); return api;
    }
    root.LabStage = LabStage;
    root.LabArt = { icon: icon, ATOM: ATOM, SHAPE: SHAPE, TINT: TINT, cluster: cluster, indicator: indicator, ball: ball };
})(this);
