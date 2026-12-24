/** Chip Lai Giống Lúa · drawings: three blocks of the delta, rice, weather, signs, seed bags. All drawn by Game9K's own code. */
(function (root) {
    'use strict';
    var TAU = Math.PI * 2, HUE = { A: '#2f9e6e', M: '#8bbf3f', U: '#2f7fd1', F: '#e8743b', W: '#c79a1e' };
    function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); function v(h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); } return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(v(a, i) + (v(b, i) - v(a, i)) * t); }).join(',') + ')'; }
    function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
    function seeded(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

    // ─── Signs: the same drawing on a field and on a bag ───
    var INNER = {
        sub: '<path d="M3 8q3.250-4 6.500 0t6.500 0 6.500 0 6.500 0" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round"/><path d="M16 28v-8.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M16 22.75q-7.35 0-7.35-7.35 6.3 0 7.35 7.35zM16 21.7q7.35 0 7.35-7.35-6.3 0-7.35 7.35z" fill="#fff"/>',
        still: '<path d="M16 20v-8.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M16 14.75q-7.35 0-7.35-7.35 6.3 0 7.35 7.35zM16 13.7q7.35 0 7.35-7.35-6.3 0-7.35 7.35z" fill="#fff"/><path d="M3 21q3.250-4 6.500 0t6.500 0 6.500 0 6.500 0" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round"/><path d="M3 27q3.250-4 6.500 0t6.500 0 6.500 0 6.500 0" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round"/>',
        salt: '<path d="M11.5 27v-8.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M11.5 21.75q-7.35 0-7.35-7.35 6.3 0 7.35 7.35zM11.5 20.7q7.35 0 7.35-7.35-6.3 0-7.35 7.35z" fill="#fff"/><path d="M24 4l4 4-4 4-4-4z" fill="#fff"/><path d="M25 17l3 3-3 3-3-3z" fill="#fff"/><path d="M15.5 4.4l2.6 2.6-2.6 2.6-2.6-2.6z" fill="#fff"/>',
        saltL: '<path d="M10 28q0-14 5-20 4-4 9 1" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round"/><g fill="#fff"><ellipse cx="18" cy="12" rx="2.200" ry="3.400"/><ellipse cx="23" cy="14" rx="2.200" ry="3.400"/><ellipse cx="13" cy="16" rx="2.200" ry="3.400"/><path d="M22 19l4 4-4 4-4-4zM6 5l3 3-3 3-3-3z"/></g>',
        dry: '<circle cx="16" cy="11" r="5.5" fill="#fff"/><path d="M16 1.5v1.5M6 11h1.500M24.500 11H26M8.700 3.700l1 1M23.300 3.700l-1 1" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><path d="M3 22h9l3 4 3-4h11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
        fair: '<circle cx="16" cy="16" r="6" fill="#fff"/><path d="M16 4v3M16 25v3M4 16h3M25 16h3M7.500 7.500l2 2M22.500 22.500l2 2M24.500 7.500l-2 2M9.500 22.500l-2 2" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>',
        rest: '<path d="M5 16q7-8 15 0-8 8-15 0zM19 16l7-5v10z" fill="#fff"/><circle cx="10" cy="15" r="1.400" fill="#1d6f86"/>',
    }, TINT = { sub: '#2f7fd1', flash: '#2f7fd1', still: '#1f6f78', salt: '#d95f2b', saltE: '#d95f2b', saltL: '#a8468f', dry: '#b07d08', fair: '#3f9b4f', rest: '#2b8ca5' };
    function sign(k) { var inner = INNER[k === 'flash' ? 'sub' : k === 'saltE' ? 'salt' : k]; return '<svg class="sign" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="' + TINT[k] + '"/>' + inner + '</svg>'; }

    /** A jute bag; the bands show which varieties the line is made of. shares: [[letter, part]] */
    function bag(shares) {
        var y = 20, out = ''; shares.forEach(function (s) { var h = 38 * s[1]; out += '<rect x="6" y="' + y.toFixed(2) + '" width="48" height="' + (h + 0.4).toFixed(2) + '" fill="' + HUE[s[0]] + '"/>'; y += h; });
        var id = 'b' + shares.map(function (s) { return s[0] + Math.round(s[1] * 100); }).join('');
        return '<svg class="bag" viewBox="0 0 60 66" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M14 17q-9 14-8 32 1 12 9 13h30q8-1 9-13 1-18-8-32z"/></clipPath></defs><path d="M14 17q-9 14-8 32 1 12 9 13h30q8-1 9-13 1-18-8-32z" fill="#f1d9a4"/><g clip-path="url(#' + id + ')">' + out + '<path d="M0 20q30 9 60 0v-6H0z" fill="#f1d9a4"/><path d="M6 20q-4 20 2 44h9Q9 40 14 18z" fill="#fff" opacity=".2"/></g><path d="M14 17q-9 14-8 32 1 12 9 13h30q8-1 9-13 1-18-8-32z" fill="none" stroke="#5a3d18" stroke-width="2.600"/><path d="M15 17Q11 8 15 4q4 3 7 1 4-3 8 0 4-3 8 0 3 2 7-1 4 4 0 13z" fill="#f1d9a4" stroke="#5a3d18" stroke-width="2.600" stroke-linejoin="round"/><path d="M13 17q17 5 34 0" stroke="#b5482a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#fff3cf" stroke="#5a3d18" stroke-width="1.300"><ellipse cx="30" cy="38" rx="3.300" ry="6"/><ellipse cx="23" cy="43" rx="3.100" ry="5.500" transform="rotate(-28 23 43)"/><ellipse cx="37" cy="43" rx="3.100" ry="5.500" transform="rotate(28 37 43)"/></g></svg>';
    }
    /** Twelve chromosomes, coloured by the variety each half came from. A ring marks a trait that is there. */
    function genome(dna, traits) {
        var out = '', at = {}; (traits || []).forEach(function (t) { at[t.at] = t.tint; });
        for (var i = 0; i < 24; i++) { var x = 4 + (i >> 1) * 13, y = i & 1 ? 31 : 4; out += '<path d="' + (i & 1 ? 'M' + x + ' 31h9v17q0 5-4.500 5T' + x + ' 48z' : 'M' + x + ' 27V9q0-5 4.500-5t4.500 5v18z') + '" fill="' + HUE[dna[i]] + '"/>'; if (at[i]) out += '<circle cx="' + (x + 4.5) + '" cy="' + (y + 11) + '" r="4.600" fill="#fff" stroke="' + at[i] + '" stroke-width="3"/>'; }
        return '<svg class="genome" viewBox="0 0 162 57" aria-hidden="true">' + out + '</svg>';
    }

    // ─── Rice ───
    var tufts = {};
    /** grow 0..1: seedling to ripe. fit 0..1: how well it did. Drawn once per look, then copied. */
    function tuft(H, grow, fit, kind, dpr) {
        var g = Math.round(Math.max(0, Math.min(1, grow)) * 20), f = Math.round(fit * 5), key = [Math.round(H), g, f, kind, dpr].join(); if (tufts[key]) return tufts[key];
        if (Object.keys(tufts).length > 260) tufts = {};
        var W = H * 1.1, cv = document.createElement('canvas'); cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * 1.12 * dpr); var c = cv.getContext('2d'); c.scale(dpr, dpr); c.translate(W / 2, H * 1.1); c.lineCap = 'round';
        var u = g / 20, health = f / 5, h = H * (0.2 + 0.8 * ease(u * 1.35)) * (0.72 + 0.28 * health), ripe = ease((u - 0.72) / 0.28), n = 4 + Math.round(u * 7 * (0.45 + 0.55 * health)), green = mix('#8fd14a', '#2f8f3a', Math.min(1, u * 1.7)), leaf = mix('#b99a55', '#000000', 0); green = mixRgb(green, ripe * 0.75, '#e3b52f'); green = mixRgb(green, 1 - health, '#b0935a');
        for (var i = 0; i < n; i++) { var s = n < 2 ? 0 : i / (n - 1) * 2 - 1, k = kind * 13 + i, len = h * (0.72 + seeded(k) * 0.28), lean = s * h * (0.3 + 0.14 * seeded(k + 7)) * (1.25 - 0.25 * health); c.strokeStyle = i % 2 ? green : mixRgb(green, 0.18, '#0d3b1c'); c.lineWidth = Math.max(1, H * 0.035); c.beginPath(); c.moveTo(s * H * 0.05, 0); c.quadraticCurveTo(lean * 0.35, -len * 0.75, lean, -len * (0.98 - Math.abs(s) * 0.22)); c.stroke(); }
        if (u > 0.6) { var ears = Math.round(1 + 4 * health); for (i = 0; i < ears; i++) { s = ears < 2 ? 0.3 : i / (ears - 1) * 2 - 1; var top = -h * (0.98 - Math.abs(s) * 0.1), bend = (s || 0.3) * H * 0.2, full = ease((u - 0.6) / 0.2); c.strokeStyle = mix('#a9c65a', '#d99a1c', ripe); c.lineWidth = Math.max(1, H * 0.025); c.beginPath(); c.moveTo(s * H * 0.06, top * 0.55); c.quadraticCurveTo(s * H * 0.1, top * 1.02, s * H * 0.14 + bend, top * (1.0 - 0.17 * ripe)); c.stroke(); c.fillStyle = mix('#cfe08a', '#f4c430', ripe); for (var q = 0; q < 6; q++) { var t = q / 6, x = s * H * 0.1 + (bend + s * H * 0.04) * t, y = top * (1 - 0.05 * t) + H * 0.17 * ripe * t * t; c.beginPath(); c.ellipse(x + (q % 2 ? 1 : -1) * H * 0.022, y, H * 0.021 * full, H * 0.036 * full, (q % 2 ? 0.5 : -0.5), 0, TAU); c.fill(); } } }
        return tufts[key] = { cv: cv, w: W, h: H * 1.12, foot: H * 1.1 };
    }
    function mixRgb(a, t, b) { if (a[0] === '#') return mix(a, b, t); var p = a.match(/\d+/g).map(Number), v = [0, 1, 2].map(function (i) { return parseInt(b.substr(1 + i * 2, 2), 16); }); t = Math.max(0, Math.min(1, t)); return 'rgb(' + p.map(function (x, i) { return Math.round(x + (v[i] - x) * t); }).join(',') + ')'; }

    // ─── Things around ───
    function palm(c, x, y, h, lean) { c.save(); c.translate(x, y); c.lineCap = 'round'; c.strokeStyle = '#8a6a43'; c.lineWidth = h * 0.05; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(lean * 0.2, -h * 0.5, lean, -h); c.stroke(); for (var i = 0; i < 8; i++) { var a = -Math.PI * (0.02 + i / 7 * 0.96), r = h * 0.42; c.strokeStyle = i % 2 ? '#3e9a52' : '#2c7f45'; c.lineWidth = h * 0.05; c.beginPath(); c.moveTo(lean, -h); c.quadraticCurveTo(lean + Math.cos(a) * r * 0.6, -h + Math.sin(a) * r * 0.75, lean + Math.cos(a) * r, -h + Math.sin(a) * r * 0.2 + r * 0.22); c.stroke(); } c.fillStyle = '#7a5a2c'; c.beginPath(); c.arc(lean - h * 0.03, -h + h * 0.04, h * 0.035, 0, TAU); c.arc(lean + h * 0.04, -h + h * 0.05, h * 0.035, 0, TAU); c.fill(); c.restore(); }
    function house(c, x, y, s) { c.save(); c.translate(x, y); c.strokeStyle = '#6b4a2b'; c.lineWidth = s * 0.05; [-0.4, -0.13, 0.13, 0.4].forEach(function (p) { c.beginPath(); c.moveTo(p * s, 0); c.lineTo(p * s, -s * 0.34); c.stroke(); }); c.fillStyle = '#d9a35f'; c.fillRect(-s * 0.46, -s * 0.66, s * 0.92, s * 0.36); c.fillStyle = '#7b4b2a'; c.fillRect(-s * 0.12, -s * 0.58, s * 0.2, s * 0.28); c.fillStyle = '#fff2c7'; c.fillRect(s * 0.17, -s * 0.56, s * 0.17, s * 0.13); c.fillStyle = '#b5582f'; c.beginPath(); c.moveTo(-s * 0.6, -s * 0.62); c.lineTo(-s * 0.36, -s * 0.98); c.lineTo(s * 0.36, -s * 0.98); c.lineTo(s * 0.6, -s * 0.62); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-s * 0.36, -s * 0.98, s * 0.72, s * 0.06); c.restore(); }
    function boat(c, x, y, s) { c.save(); c.translate(x, y); c.fillStyle = '#6f4526'; c.beginPath(); c.moveTo(-s, -s * 0.16); c.quadraticCurveTo(0, s * 0.3, s, -s * 0.16); c.quadraticCurveTo(0, s * 0.02, -s, -s * 0.16); c.fill(); c.fillStyle = '#e2734c'; c.beginPath(); c.arc(-s * 0.2, -s * 0.32, s * 0.13, 0, TAU); c.fill(); c.fillStyle = '#f3dfae'; c.beginPath(); c.moveTo(-s * 0.46, -s * 0.38); c.lineTo(-s * 0.2, -s * 0.62); c.lineTo(s * 0.06, -s * 0.38); c.fill(); c.restore(); }
    function cloud(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x + r * 1.1, y - r * 0.35, r * 1.2, 0, TAU); c.arc(x + r * 2.3, y, r * 0.9, 0, TAU); c.rect(x, y - r * 0.1, r * 2.3, r * 1.0); c.fill(); }
    function lotus(c, x, y, r) { c.fillStyle = '#4fae6a'; c.beginPath(); c.ellipse(x, y, r * 1.7, r * 0.6, 0, 0, TAU); c.fill(); for (var i = -2; i <= 2; i++) { c.fillStyle = i % 2 ? '#f29cc0' : '#ea7daa'; c.beginPath(); c.ellipse(x + i * r * 0.38, y - r * 0.75, r * 0.32, r * 0.85, i * 0.38, 0, TAU); c.fill(); } }
    function nipa(c, x, y, h) { c.lineCap = 'round'; for (var i = 0; i < 6; i++) { var s = i / 5 * 2 - 1; c.strokeStyle = i % 2 ? '#4aa25a' : '#357f4b'; c.lineWidth = h * 0.09; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * h * 0.25, y - h * 0.8, x + s * h * 0.62, y - h * (0.95 - Math.abs(s) * 0.35)); c.stroke(); } }

    // ─── The scene ───
    function Scene(canvas) {
        var c = canvas.getContext('2d', { alpha: false }), W = 1, H = 1, dpr = 1, cap = 2, back = null, G = null, low = 0, was = null, strips = [], ROWS = 6, COLS = 7;
        function size(foot) {
            if (foot !== undefined) low = foot;
            dpr = Math.min(cap, root.devicePixelRatio || 1); W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); tufts = {}; strips = [];
            var side = W > 700 ? W * 0.035 : 6, gap = W > 700 ? W * 0.022 : 7, bw = (W - side * 2 - gap * 2) / 3, room = H - low, soil = Math.min(room * 0.15, bw * 0.32), deep = Math.min(room * 0.27, bw * 0.62), front = room - soil - Math.max(5, room * 0.03);
            G = { bw: bw, soil: soil, deep: deep, front: front, top: front - deep, in: bw * 0.09, plant: Math.min(room * 0.36, bw * 0.62), x: function (p) { return side + p * (bw + gap); } }; paintBack(); if (was) draw.apply(null, was); // a canvas is empty after it changes size
        }
        function paintBack() {
            back = document.createElement('canvas'); back.width = canvas.width; back.height = canvas.height; var b = back.getContext('2d'); b.scale(dpr, dpr); var hz = Math.max(H * 0.3, G.top - G.plant * 0.62), s = b.createLinearGradient(0, 0, 0, hz);
            s.addColorStop(0, '#7fd0ee'); s.addColorStop(0.7, '#c9edf0'); s.addColorStop(1, '#fdf3cf'); b.fillStyle = s; b.fillRect(0, 0, W, H); var k = Math.min(W / 3.6, H * 0.46);
            cloud(b, W * 0.08, H * 0.14, H * 0.04, 'rgba(255,255,255,.85)'); cloud(b, W * 0.62, H * 0.1, H * 0.05, 'rgba(255,255,255,.8)');
            b.fillStyle = '#a5d8b2'; b.beginPath(); b.moveTo(0, hz); for (var i = 0; i <= 24; i++) b.lineTo(W * i / 24, hz - H * (0.035 + 0.035 * seeded(i))); b.lineTo(W, hz); b.fill();
            b.fillStyle = '#79c08d'; b.fillRect(0, hz - H * 0.012, W, H * 0.06); var riv = b.createLinearGradient(0, hz, 0, H); riv.addColorStop(0, '#9fdbe2'); riv.addColorStop(1, '#4fa9bd'); b.fillStyle = riv; b.fillRect(0, hz + H * 0.03, W, H);
            b.strokeStyle = 'rgba(255,255,255,.5)'; b.lineWidth = 2; b.lineCap = 'round'; for (i = 0; i < 26; i++) { var x = W * seeded(i + 40), y = hz + H * 0.06 + (H * 0.44) * seeded(i + 80); b.beginPath(); b.moveTo(x, y); b.lineTo(x + 8 + 16 * seeded(i), y); b.stroke(); }
            palm(b, W * 0.055, hz + H * 0.03, k * 0.66, k * 0.09); palm(b, W * 0.115, hz + H * 0.025, k * 0.5, -k * 0.05); house(b, W * 0.25, hz + H * 0.045, k * 0.42); palm(b, W * 0.345, hz + H * 0.02, k * 0.58, k * 0.06); boat(b, W * 0.52, hz + H * 0.075, k * 0.16); palm(b, W * 0.69, hz + H * 0.025, k * 0.54, -k * 0.06); house(b, W * 0.79, hz + H * 0.04, k * 0.33); palm(b, W * 0.905, hz + H * 0.03, k * 0.68, k * 0.07); palm(b, W * 0.965, hz + H * 0.03, k * 0.48, -k * 0.04);
        }
        function face(x, lift) { var i = G.in; c.beginPath(); c.moveTo(x + i, G.top - lift); c.lineTo(x + G.bw - i, G.top - lift); c.lineTo(x + G.bw, G.front - lift); c.lineTo(x, G.front - lift); c.closePath(); }
        /** f: { kind, days, rest, early, fit, on, line } u: 0 sown … 1 harvest, or null while choosing */
        function field(p, f, u, t) {
            var x = G.x(p), run = u !== null, v = run ? u : 0, span = f.kind === 'flash' ? [0.16, 0.24, 0.42, 0.52] : f.kind === 'still' ? [0.2, 0.32, 0.8, 0.92] : f.kind === 'saltE' ? [0.12, 0.2, 0.36, 0.46] : f.kind === 'saltL' ? [0.62, 0.7, 0.86, 0.96] : f.kind === 'dry' ? [0.5, 0.6, 0.82, 0.95] : null;
            var hit = span && run ? Math.min(ease((v - span[0]) / (span[1] - span[0])), 1 - ease((v - span[2]) / (span[3] - span[2]))) : 0, after = span && run ? ease((v - span[1]) / (span[2] - span[1])) : 0; if (f.kind === 'saltL' && f.early) after = 0;
            var dry = f.kind === 'dry' ? hit : 0, salt = f.kind === 'saltE' || f.kind === 'saltL' ? hit : 0, P = G.plant, grow = run ? Math.min(1, 0.12 + v * (f.early ? 1.32 : 0.98)) : 0.14, fit = 1 - (1 - f.fit) * after, base = G.soil * 0.1;
            // soil block
            var s = c.createLinearGradient(0, G.front, 0, G.front + G.soil); s.addColorStop(0, dry > 0.05 ? mix('#8a6238', '#c49a62', dry) : '#8a6238'); s.addColorStop(0.32, '#73502d'); s.addColorStop(1, '#4f3821'); c.fillStyle = 'rgba(20,60,80,.22)'; c.beginPath(); c.ellipse(x + G.bw / 2, G.front + G.soil, G.bw * 0.53, G.soil * 0.17, 0, 0, TAU); c.fill();
            var r = Math.min(12, G.soil * 0.35); c.fillStyle = s; c.beginPath(); c.moveTo(x, G.front - 1); c.lineTo(x + G.bw, G.front - 1); c.lineTo(x + G.bw, G.front + G.soil - r); c.quadraticCurveTo(x + G.bw, G.front + G.soil, x + G.bw - r, G.front + G.soil); c.lineTo(x + r, G.front + G.soil); c.quadraticCurveTo(x, G.front + G.soil, x, G.front + G.soil - r); c.fill();
            c.fillStyle = 'rgba(255,230,180,.22)'; for (var i = 0; i < 9; i++) { c.beginPath(); c.ellipse(x + G.bw * (0.06 + 0.88 * seeded(p * 20 + i)), G.front + G.soil * (0.35 + 0.5 * seeded(p * 20 + i + 9)), 2 + 3 * seeded(i), 1.6 + seeded(i + 3) * 1.6, 0, 0, TAU); c.fill(); }
            // mud and shallow water
            face(x, 0); c.fillStyle = mix('#7f9a62', '#d3aa6d', dry); c.fill(); if (dry < 0.98) { c.save(); c.globalAlpha = 1 - dry; face(x, base * 0.3); var w = c.createLinearGradient(0, G.top, 0, G.front); w.addColorStop(0, salt > 0.02 ? mix('#a9dbe0', '#f4f1e6', salt) : '#a9dbe0'); w.addColorStop(1, salt > 0.02 ? mix('#5fae9f', '#c9d6c4', salt) : '#5fae9f'); c.fillStyle = w; c.fill(); c.restore(); }
            if (dry > 0.05) { c.strokeStyle = 'rgba(110,70,30,' + 0.7 * dry + ')'; c.lineWidth = 1.6; for (i = 0; i < 9; i++) { var cx = x + G.bw * (0.1 + 0.8 * seeded(i + 50)), cy = G.top + G.deep * (0.12 + 0.8 * seeded(i + 60)); c.beginPath(); c.moveTo(cx - 9, cy - 3); c.lineTo(cx, cy); c.lineTo(cx + 8, cy - 4); c.moveTo(cx, cy); c.lineTo(cx + 3, cy + 6); c.stroke(); } }
            c.strokeStyle = '#6fa34a'; c.lineWidth = Math.max(3, G.soil * 0.13); c.lineJoin = 'round'; face(x, 0); c.stroke();
            if (f.on) { c.strokeStyle = '#ffd34d'; c.lineWidth = Math.max(3, G.soil * 0.1); c.setLineDash([10, 6]); c.lineDashOffset = -t * 14; face(x, 0); c.stroke(); c.setLineDash([]); }
            var level = f.kind === 'flash' ? hit * P * 0.98 : f.kind === 'still' ? hit * P * 0.42 : 0;
            if (f.rest) restField(x, p, t, run ? v : 0.2);
            else {
                for (var j = 0; j < ROWS; j++) { var im = strip(p, j, grow, fit, run && v > 0.985), sway = Math.sin(t * 1.7 + p + j * 0.5) * 0.03 + (level > 0 ? Math.sin(t * 3 + j) * 0.03 : 0); c.save(); c.transform(1, 0, sway, 1, x - im.pad, im.y); c.drawImage(im.cv, 0, -im.foot, im.w, im.h); c.restore(); }
            }
            if (level > 1) { // a block of clear water around the plants
                c.fillStyle = 'rgba(58,140,190,.42)'; c.fillRect(x, G.front - level, G.bw, level); face(x, level); c.fillStyle = 'rgba(150,215,235,.55)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); for (i = 0; i <= 16; i++) c.lineTo(x + G.bw * i / 16, G.front - level + Math.sin(i * 1.1 + t * 3) * 1.8); c.stroke();
                if (f.kind === 'flash') { c.fillStyle = 'rgba(255,255,255,.6)'; for (i = 0; i < 8; i++) { var by = (seeded(i + 5) + t * 0.35) % 1; c.beginPath(); c.arc(x + G.bw * (0.08 + 0.84 * seeded(i + p * 9)), G.front - by * level, 1.4 + seeded(i) * 2, 0, TAU); c.fill(); } }
            }
            if (salt > 0.05) { for (i = 0; i < 14; i++) { var sx = x + G.bw * (0.06 + 0.88 * seeded(i + 21 + p)), sy = G.top + G.deep * (0.1 + 0.85 * seeded(i + 33)), z2 = (2.5 + 2.5 * seeded(i)) * salt * (0.75 + 0.25 * Math.sin(t * 4 + i)); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(190,110,70,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, sy - z2 * 1.3); c.lineTo(sx + z2, sy); c.lineTo(sx, sy + z2 * 1.3); c.lineTo(sx - z2, sy); c.closePath(); c.fill(); c.stroke(); } }
            if (f.kind === 'flash' && hit > 0.05) rain(x, hit, t); if (dry > 0.05) sun(x + G.bw / 2, Math.max(H * 0.17, G.top - P * 1.15), Math.min(24, G.bw * 0.14), dry, t);
            if (p === 0) lotus(c, x + G.bw * 0.1, G.front + G.soil * 0.02, Math.max(4, G.soil * 0.17)); if (p === 2) nipa(c, x + G.bw * 0.95, G.front + G.soil * 0.1, G.plant * 0.55);
            return { x: x + G.bw / 2, y: G.top - P * 0.5 };
        }
        /** One row of rice as a single picture: painted again only when the plants look different, so a slow phone copies 18 pictures, not 126. */
        function strip(p, j, grow, fit, cut) {
            var g = Math.round(grow * 20), f = Math.round(fit * 10), s = strips[p * ROWS + j], key = [g, f, cut].join(); if (s && s.key === key) return s;
            var q = (j + 0.6) / ROWS, P = G.plant, size = P * (0.8 + 0.2 * q), pad = P * 0.6, w = G.bw + pad * 2, foot = Math.ceil(size * 1.12), h = foot + 4, ins = G.in * (1 - q) + G.bw * 0.07;
            if (!s) { s = strips[p * ROWS + j] = { cv: document.createElement('canvas'), pad: pad, w: w, h: h, foot: foot, y: G.top + G.deep * q }; s.cv.width = Math.ceil(w * dpr); s.cv.height = Math.ceil(h * dpr); }
            s.key = key; var k = s.cv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, s.cv.width, s.cv.height); k.setTransform(s.cv.width / w, 0, 0, s.cv.height / h, 0, 0);
            for (var i = 0; i < COLS; i++) {
                var n = p * 100 + j * 10 + i, lost = seeded(n + 3) > 0.25 + fit * 0.8, fx = pad + ins + (G.bw - ins * 2) * ((i + 0.5 + (j % 2 ? 0.16 : -0.16)) / COLS);
                if (cut) { k.strokeStyle = '#d8b04a'; k.lineWidth = 2; k.beginPath(); for (var z = -1; z < 2; z++) { k.moveTo(fx + z * 3, foot); k.lineTo(fx + z * 4, foot - P * 0.12); } k.stroke(); continue; }
                var im = tuft(size, lost ? g / 20 * 0.6 : g / 20, lost ? 0.15 : Math.min(1, f / 10 + 0.1), i % 3, dpr); k.save(); k.translate(fx, foot); k.transform(1, 0, (seeded(n) - 0.5) * 0.08 + (lost ? 0.35 : 0), 1, 0, 0); k.drawImage(im.cv, -im.w / 2, -im.foot, im.w, im.h); k.restore();
            }
            return s;
        }
        function restField(x, p, t, v) {
            [[0.3, 0.45], [0.68, 0.3], [0.52, 0.75]].forEach(function (q, i) { lotus(c, x + G.bw * q[0], G.top + G.deep * q[1], Math.max(4, G.bw * 0.045)); });
            for (var i = 0; i < 3; i++) { var a = (t * 0.45 + i * 0.37) % 1, fx = x + G.bw * (0.24 + i * 0.26), up = Math.sin(a * Math.PI) * G.plant * 0.45; if (a > 0.6 && i) continue; c.save(); c.translate(fx + (a - 0.5) * 26, G.top + G.deep * 0.55 - up); c.rotate((a - 0.5) * 1.9); var s = Math.max(6, G.bw * 0.065); c.fillStyle = i % 2 ? '#f2a33c' : '#dfe8ec'; c.beginPath(); c.ellipse(0, 0, s, s * 0.45, 0, 0, TAU); c.moveTo(-s * 0.8, 0); c.lineTo(-s * 1.6, -s * 0.5); c.lineTo(-s * 1.6, s * 0.5); c.fill(); c.fillStyle = '#22303a'; c.beginPath(); c.arc(s * 0.55, -s * 0.08, s * 0.1, 0, TAU); c.fill(); c.restore(); }
        }
        function rain(x, a, t) { c.save(); c.globalAlpha = a; cloud(c, x + G.bw * 0.2, H * 0.13, G.bw * 0.13, '#8fa6b8'); c.strokeStyle = 'rgba(80,140,190,.65)'; c.lineWidth = 2; for (var i = 0; i < 14; i++) { var y = (seeded(i) + t * 1.6) % 1, rx = x + G.bw * (0.12 + 0.76 * seeded(i + 11)); c.beginPath(); c.moveTo(rx, H * 0.18 + y * H * 0.3); c.lineTo(rx - 3, H * 0.18 + y * H * 0.3 + 11); c.stroke(); } c.restore(); }
        function sun(x, y, r, a, t) { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(t * 0.3); c.fillStyle = '#ffb52e'; for (var i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-r * 0.16, -r * 1.2); c.lineTo(0, -r * 1.75); c.lineTo(r * 0.16, -r * 1.2); c.fill(); } c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = '#ffd566'; c.beginPath(); c.arc(-r * 0.15, -r * 0.15, r * 0.7, 0, TAU); c.fill(); c.restore(); }
        function draw(fields, u, t) { if (!back || !G) size(); was = [fields, u, t]; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); var run = u !== null; if (run) { var gold = ease((u - 0.7) / 0.3) * 0.2; c.fillStyle = 'rgba(255,190,90,' + gold + ')'; c.fillRect(0, 0, W, H); } return fields.map(function (f, p) { return field(p, f, u, t); }); }
        return { size: size, draw: draw, spot: function (p) { return { x: G.x(p) + G.bw / 2, y: G.top - G.plant * 0.3, w: G.bw }; }, soften: function () { cap = 1; } };
    }
    root.BreederArt = { Scene: Scene, sign: sign, bag: bag, genome: genome, HUE: HUE, TINT: TINT };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.BreederArt;
})(typeof window !== 'undefined' ? window : {});
