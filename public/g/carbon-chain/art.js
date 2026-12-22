/**
 * Chip Nối Mạch Carbon · pictures, all drawn by code (docs/nghiep-vu/83-carbon-chain.md). Game9K's own code.
 * Atoms wear the usual model colours: carbon dark, hydrogen white, oxygen red, nitrogen blue, chlorine green.
 * Everything is flat and stylised; bond angles and sizes are not to scale.
 */
(function (root) {
    'use strict';
    var TAU = Math.PI * 2;
    var ATOM = { C: ['#6b7694', '#343c57', '#fff'], H: ['#ffffff', '#cfd9ea', '#5b6785'], O: ['#ff8d75', '#dd3f2e', '#fff'], N: ['#86a8ff', '#3560d8', '#fff'], Cl: ['#7fdc98', '#2c9a55', '#fff'] };
    var COLOR = { pe: '#58b4ec', pp: '#35bfae', pvc: '#67b84d', ps: '#e58bc0', pet: '#4f8fe8', rubber: '#e8a13a', starch: '#f2dc9a', cellulose: '#a6cf6a', nylon: '#7d74dd', silk: '#f2a29a' };
    var balls = {};
    function ball(c, type, x, y, r, px, bare) {
        var size = Math.max(6, Math.round(r * 2 * (px || 1))), k = type + size + (bare ? '-' : ''), s = balls[k];
        if (!s) { // painted once for each kind and size
            s = balls[k] = document.createElement('canvas'); s.width = s.height = size + 4; var g = s.getContext('2d'), q = size / 2, m = q + 2, a = ATOM[type], f = g.createRadialGradient(m - q * 0.35, m - q * 0.4, q * 0.1, m, m, q);
            f.addColorStop(0, a[0]); f.addColorStop(1, a[1]); g.fillStyle = f; g.beginPath(); g.arc(m, m, q, 0, TAU); g.fill();
            g.lineWidth = Math.max(1, q * 0.09); g.strokeStyle = 'rgba(30,38,70,.35)'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(m - q * 0.36, m - q * 0.44, q * 0.26, q * 0.17, -0.7, 0, TAU); g.fill();
            if (!bare && size > 17) { g.fillStyle = a[2]; g.font = '800 ' + Math.round(q * (type === 'Cl' ? 0.88 : 1.08)) + 'px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(type, m, m + q * 0.1); }
        }
        var w = r * 2 * (size + 4) / size; c.drawImage(s, x - w / 2, y - w / 2, w, w);
    }
    function forget() { balls = {}; }
    function bond(c, x1, y1, x2, y2, n, w, color) {
        var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, ox = -dy / d, oy = dx / d, gap = w * 1.55; c.lineCap = 'round';
        for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) * gap; c.beginPath(); c.moveTo(x1 + ox * o, y1 + oy * o); c.lineTo(x2 + ox * o, y2 + oy * o); c.lineWidth = w + 2; c.strokeStyle = 'rgba(30,38,70,.25)'; c.stroke(); c.lineWidth = w; c.strokeStyle = color || '#8d97b5'; c.stroke(); }
    }
    function ring(c, x, y, r, a, w) { // benzene: six equal bonds, so a circle inside
        c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(x + Math.cos(a + i * TAU / 6) * r, y + Math.sin(a + i * TAU / 6) * r); c.closePath();
        c.fillStyle = 'rgba(255,214,120,.55)'; c.fill(); c.lineJoin = 'round'; c.lineWidth = w * 1.3; c.strokeStyle = '#4a5474'; c.stroke(); c.beginPath(); c.arc(x, y, r * 0.55, 0, TAU); c.lineWidth = w; c.strokeStyle = '#e0962a'; c.stroke();
    }
    function sugar(c, x, y, r, flip, w, five) { // a glucose ring seen flat, its oxygen in one corner
        var n = five ? 5 : 6, up = flip ? 1 : -1; c.beginPath(); for (var i = 0; i < n; i++) c.lineTo(x + Math.cos(i * TAU / n) * r * 1.12, y + Math.sin(i * TAU / n) * r * 0.82); c.closePath();
        c.fillStyle = five ? '#ffd9b0' : '#fff0c4'; c.fill(); c.lineJoin = 'round'; c.lineWidth = w * 1.3; c.strokeStyle = '#c28a2e'; c.stroke();
        bond(c, x - r * 0.55, y + up * r * 0.7, x - r * 0.75, y + up * r * 1.25, 1, w * 0.8, '#c28a2e'); ball(c, 'C', x - r * 0.75, y + up * r * 1.3, r * 0.26, 2, true); ball(c, 'O', x + r * 0.56, y + up * r * 0.72, r * 0.27, 2, true);
    }
    /** A group or an H at the end of a bond, seen from its carbon. */
    function hang(c, k, x, y, a, L, r, px) {
        var ca = Math.cos(a), sa = Math.sin(a), far = k === 'H' ? L * 0.8 : k === 'Ph' ? L * 1.12 : L * 0.98, ex = x + ca * far, ey = y + sa * far, w = r * 0.3;
        bond(c, x, y, ex, ey, k === 'O' ? 2 : 1, w);
        function hs(n, spread) { for (var i = 0; i < n; i++) { var b = a + (i - (n - 1) / 2) * spread; bond(c, ex, ey, ex + Math.cos(b) * r * 1.35, ey + Math.sin(b) * r * 1.35, 1, w * 0.8); ball(c, 'H', ex + Math.cos(b) * r * 1.45, ey + Math.sin(b) * r * 1.45, r * 0.42, px, true); } }
        if (k === 'H') ball(c, 'H', ex, ey, r * 0.58, px); else if (k === 'O') ball(c, 'O', ex, ey, r * 0.86, px); else if (k === 'Cl') ball(c, 'Cl', ex, ey, r * 1.02, px);
        else if (k === 'OH') { hs(1, 0); ball(c, 'O', ex, ey, r * 0.86, px); } else if (k === 'NH2') { hs(2, 1.5); ball(c, 'N', ex, ey, r * 0.88, px); } else if (k === 'CH3') { hs(3, 1.05); ball(c, 'C', ex, ey, r * 0.86, px); }
        else if (k === 'Ph') ring(c, ex + ca * r * 0.35, ey + sa * r * 0.35, r * 1.25, a, w);
    }
    /**
     * A molecule of the bench inside W x H. Returns where its carbons and bonds are, to be touched.
     * o: { pick, pop: seconds since the last change, px, free: called with (i) → number of H }
     */
    function molecule(c, m, W, H, o) {
        o = o || {}; var n = m.g.length, step = Math.min(o.max || 86, (W - 14) / (n + 1.9), H / 2.7), r = step * 0.3, rise = n > 1 ? step * 0.24 : 0, x0 = W / 2 - (n - 1) * step / 2, at = [], bonds = [], i, px = o.px || 2;
        for (i = 0; i < n; i++) at.push({ x: x0 + i * step, y: H / 2 + (i % 2 ? -rise : rise), r: r, i: i });
        for (i = 0; i < n - 1; i++) { var a = at[i], b = at[i + 1]; bond(c, a.x, a.y, b.x, b.y, m.b[i], r * (m.b[i] > 1 ? 0.27 : 0.34), m.b[i] === 1 ? '' : m.b[i] === 2 ? '#e8952c' : '#d8553d'); bonds.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, i: i }); }
        for (i = 0; i < n; i++) {
            var out = i % 2 ? -Math.PI / 2 : Math.PI / 2, list = m.g[i].slice(), h = root.CarbonCore.hydrogens(m, i), slots; while (h-- > 0) list.push('H');
            var k = list.length, end = n > 1 && (i === 0 || i === n - 1);
            if (n === 1) slots = [[], [0], [Math.PI, 0], [-Math.PI / 2, Math.PI * 0.17, Math.PI * 0.83], [-Math.PI / 4, Math.PI * 0.75, Math.PI / 4, -Math.PI * 0.75]][k];
            else if (end) { var face = i ? 0 : Math.PI, turn = (i ? 1 : -1) * (i % 2 ? -1 : 1); slots = [[], [face], [out - turn * 0.1, face - turn * 0.5], [out + turn * 0.12, face + turn * 0.12, face - turn * 0.95]][k]; }
            else slots = [[], [out], [out - 0.55, out + 0.55]][k];
            for (var j = 0; j < k; j++) hang(c, list[j], at[i].x, at[i].y, slots[j], step * 0.72, r, px);
        }
        for (i = 0; i < n; i++) { var pop = o.pick === i && o.pop < 0.25 ? 1 + 0.25 * Math.sin(o.pop / 0.25 * Math.PI) : 1; if (o.pick === i) { c.beginPath(); c.arc(at[i].x, at[i].y, r * 1.28, 0, TAU); c.fillStyle = 'rgba(255,197,66,.9)'; c.fill(); } ball(c, 'C', at[i].x, at[i].y, r * pop, px); }
        return { atoms: at, bonds: bonds, step: step };
    }

    // ─── Chains: a row of tokens. s: what hangs on it; d: double bond to the next one, drawn cis. ───
    function C() { return { t: 'C', s: [].slice.call(arguments) }; }
    var O = { t: 'O', s: [] }, N = { t: 'N', s: ['H'] }, R = { t: 'R', w: 2.1 }, G = { t: 'G', w: 2.5 }, CO = C('O');
    var CHAIN = {
        pe: [C(), C()], pp: [C(), C('CH3')], pvc: [C(), C('Cl')], ps: [C(), C('Ph')], pet: [CO, R, CO, O, C(), C(), O],
        rubber: [C(), { t: 'C', s: ['CH3'], d: 1 }, { t: 'C', s: [], e: 1 }, C()], starch: [G, O], cellulose: [G, O, { t: 'G', w: 2.5, flip: 1 }, O],
        nylon: [N, C(), C(), C(), C(), C(), C(), N, CO, C(), C(), C(), C(), CO], silk: [N, C(), CO, N, C('CH3'), CO],
    };
    var JOINED = { ethylacetate: [C(), CO, O, C(), C()], isoamylacetate: [C(), CO, O, C(), C(), C('CH3'), C()], maltose: [G, O, G], sucrose: [G, O, { t: 'G', w: 2.3, five: 1 }], glycylglycine: [N, C(), CO, N, C(), C('O', 'OH')] };
    function lengthOf(list) { return list.reduce(function (a, k) { return a + (k.w || 1); }, 0); }
    /** Draws tokens one after another. pos(d) gives { x, y, a } of the point d steps along; ends: a small molecule, not an endless chain. */
    function row(c, list, from, to, step, pos, px, ends) {
        var total = lengthOf(list), flips = list.filter(function (k) { return !k.d; }).length, r = step * 0.33, round = Math.floor(from / total), d = round * total, side = (round * flips) % 2 ? 1 : -1, prev = null, later = [];
        for (var i = 0; d < to; i = (i + 1) % list.length) {
            var k = list[i], w = k.w || 1, p = pos(d + w / 2), up = k.t === 'G' || k.t === 'R' ? 0 : side * step * 0.22, x = p.x - Math.sin(p.a) * up, y = p.y + Math.cos(p.a) * up, first = ends && i === 0, last = ends && i === list.length - 1;
            if (prev && prev.end > from) bond(c, prev.x, prev.y, x, y, prev.k.d ? 2 : 1, r * 0.32, prev.k.d ? '#e8952c' : '');
            later.push([k, x, y, p.a, side, first, last]); prev = { x: x, y: y, k: k, end: d + w }; d += w; if (!k.d) side = -side;
            if (ends && last) break;
        }
        later.forEach(function (q) {
            var k = q[0], x = q[1], y = q[2], out = q[3] + (q[4] > 0 ? Math.PI / 2 : -Math.PI / 2); if (k.t === 'R') return ring(c, x, y, step * 0.72, q[3], r * 0.3); if (k.t === 'G') return sugar(c, x, y, step * 0.86, k.flip, r * 0.32, k.five);
            var on = (k.s || []).slice(), room = k.t === 'C' ? 2 - (k.d || k.e ? 1 : 0) + (q[5] || q[6] ? 1 : 0) - on.reduce(function (a, g) { return a + (g === 'O' ? 2 : 1); }, 0) : k.t === 'N' && q[5] ? 1 : 0; while (room-- > 0) on.push('H');
            on.forEach(function (g, j) { hang(c, g, x, y, on.length === 1 ? out : on.length === 2 ? out + (j ? 0.52 : -0.52) : out + (j - 1) * 0.95, step * 0.78, r, px); }); ball(c, k.t, x, y, r, px);
        });
    }
    function setup(canvas, size) { var c = canvas.getContext('2d'), k = canvas.width / size; c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.scale(k, k); return { c: c, k: k }; }
    function flat(cx, cy) { return function (step, half) { return function (d) { return { x: cx + (d - half) * step, y: cy, a: 0 }; }; }; }
    var SHORT = { pet: [CO, R, CO, O], nylon: [N, CO, C(), C()], silk: [N, C('CH3'), CO], rubber: null };
    /** Icon of a polymer: a piece of its chain on its own colour. */
    function polymer(canvas, id, ghost) {
        var q = setup(canvas, 100), c = q.c, g = c.createLinearGradient(0, 0, 100, 100); g.addColorStop(0, '#fff'); g.addColorStop(1, COLOR[id]); c.fillStyle = g; c.fillRect(0, 0, 100, 100); if (ghost) c.globalAlpha = 0.32;
        var list = SHORT[id] || CHAIN[id], L = id === 'pe' || id === 'pp' || id === 'pvc' || id === 'ps' ? 3.4 : id === 'starch' || id === 'cellulose' ? 3.6 : lengthOf(list), step = 100 / Math.max(3.4, L), pos = flat(50, id === 'ps' ? 44 : 50)(step, L / 2); c.save(); if (id === 'starch') { c.translate(50, 50); c.rotate(-0.3); c.translate(-50, -50); }
        row(c, list, id.length < 4 && L < 3.5 ? 0 : -1, L + 0.7, step, pos, q.k); c.restore();
    }
    /** Icon of a substance: its own atoms, without letters. */
    function substance(canvas, id, ghost) {
        var q = setup(canvas, 100), c = q.c, s = root.CarbonCore.substance(id); if (ghost) c.globalAlpha = 0.25;
        if (id === 'urea') return molecule(c, { b: [], g: [['O', 'NH2', 'NH2']] }, 100, 100, { px: q.k, max: 46 }); // three pictures for the pages of history
        if (id === 'benzene') return ring(c, 50, 50, 30, 0, 4); if (id === 'phenol') { hang(c, 'OH', 50, 58, -Math.PI / 2, 38, 13, q.k); return ring(c, 50, 60, 23, Math.PI / 6, 3.4); }
        if (s.build) return molecule(c, s.build, 100, 100, { px: q.k, max: 40 });
        var list = JOINED[id], L = lengthOf(list), step = 94 / (L + 0.9); row(c, list, 0, L, step, flat(50, 50)(step, L / 2), q.k, true);
    }

    // ─── Things to make, in a box of 100 x 100 ───────────────────────────────
    var INK = '#2a3358';
    function thing(c, id) {
        c.lineJoin = c.lineCap = 'round'; c.lineWidth = 4;
        function p(d, fill, line, w) { var q = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(q); } if (line !== 0) { c.lineWidth = w || 4; c.strokeStyle = line || INK; c.stroke(q); } }
        switch (id) {
            case 'bag': p('M36 36C36 10 64 10 64 36'); p('M22 34H78L84 90H16Z', '#8fd0f5'); p('M30 48L27 78', 0, 'rgba(255,255,255,.8)', 5); break;
            case 'box': p('M16 46H84L77 84Q76 88 72 88H28Q24 88 23 84Z', '#8ce0d4'); p('M12 34Q12 28 18 28H82Q88 28 88 34V46H12Z', '#35bfae'); p('M42 37H58', 0, '#fff', 5); break;
            case 'bottle': p('M42 10H58V22Q72 32 72 46V84Q72 92 64 92H36Q28 92 28 84V46Q28 32 42 22Z', 'rgba(160,212,255,.85)'); p('M40 8H60V20H40Z', '#ff7a59'); p('M29 52H71V70H29Z', '#fff'); p('M36 60C42 54 48 66 54 60S62 58 65 60', 0, '#4f8fe8', 4); p('M38 78h.1M52 82h.1M61 77h.1', 0, '#fff', 6); break;
            case 'gloves': p('M30 92V58L16 46Q12 38 22 36L34 44V18Q38 8 44 18V40V12Q49 4 55 12V40V16Q61 8 66 18V44L70 28Q77 22 80 32L72 66V92Z', '#ffd34f'); p('M29 80H73', 0, '#e8952c', 5); break;
            case 'pipe': p('M10 34H56Q76 34 76 54V90H54V58Q54 56 52 56H10Z', '#c9d4e2'); p('M8 28H20V62H8Z', '#9fb0c6'); p('M48 80H82V92H48Z', '#9fb0c6'); p('M28 42H52', 0, '#fff', 5); break;
            case 'raincoat': p('M50 8Q66 12 64 28L84 42L90 66L76 70L72 58V92H28V58L24 70L10 66L16 42L36 28Q34 12 50 8Z', '#ffd34f'); p('M50 34V90M40 24Q50 36 60 24'); p('M57 50h.1M57 66h.1', 0, '#fff', 7); break;
            case 'cooler': p('M14 38H86V86H14Z', '#fdfdff'); p('M10 24H90V40H10Z', '#e58bc0'); p('M50 50V76M38 56L62 70M62 56L38 70', 0, '#58b4ec', 5); break;
            case 'tyre': c.beginPath(); c.arc(50, 50, 36, 0, TAU); c.lineWidth = 15; c.strokeStyle = INK; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#596180'; c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); c.lineWidth = 2.5; c.strokeStyle = '#a9b4cb'; for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(50 + Math.cos(i * TAU / 12) * 28, 50 + Math.sin(i * TAU / 12) * 28); c.lineTo(50 - Math.cos(i * TAU / 12) * 28, 50 - Math.sin(i * TAU / 12) * 28); c.stroke(); } c.beginPath(); c.arc(50, 50, 6, 0, TAU); c.fillStyle = '#ffc542'; c.fill(); break;
            case 'band': [['#f0654a', -0.5], ['#35bfae', 0.5], ['#ffc542', 1.5]].forEach(function (b) { c.beginPath(); c.ellipse(50, 50, 40, 22, b[1], 0, TAU); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = b[0]; c.stroke(); }); break;
            case 'notebook': p('M20 12H78Q84 12 84 18V84Q84 90 78 90H20Z', '#fffdf3'); p('M20 12H34V90H20Z', '#a6cf6a'); p('M44 34H74M44 48H74M44 62H66', 0, '#9fb0e0', 4); p('M14 28H26M14 50H26M14 72H26'); break;
            case 'crate': p('M10 40H90L82 88H18Z', '#58b4ec'); c.fillStyle = '#ff8a4a'; [28, 50, 72].forEach(function (x) { c.beginPath(); c.arc(x, 34, 13, Math.PI, TAU); c.fill(); c.lineWidth = 4; c.stroke(); }); p('M10 40H90'); p('M27 54V76M42 54V76M58 54V76M73 54V76', 0, '#fff', 6); break;
            case 'bucket': p('M22 34C22 0 78 0 78 34', 0, '#8d97b5', 5); p('M16 34H84L74 90H26Z', '#ff8a6b'); c.beginPath(); c.ellipse(50, 35, 34, 9, 0, 0, TAU); c.fillStyle = '#8fd0f5'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); break;
            case 'scarf': p('M20 24Q50 6 80 24Q72 46 50 46T20 24Z', '#ff9fb0'); p('M44 42L30 90L48 84L54 46Z', '#f2708c'); p('M54 44L74 84L58 90L48 48Z', '#ff9fb0'); p('M36 26Q50 20 64 26', 0, '#fff', 4); break;
            case 'shirt': p('M34 14Q50 28 66 14L90 32L78 50L70 44V88H30V44L22 50L10 32Z', '#fdfdff'); c.fillStyle = '#a6cf6a'; for (i = 0; i < 5; i++) { c.beginPath(); c.arc(50 + Math.cos(i * TAU / 5) * 8, 60 + Math.sin(i * TAU / 5) * 8, 6, 0, TAU); c.fill(); } break;
            case 'jacket': p('M36 12H64L88 36L80 72L70 68V90H30V68L20 72L12 36Z', '#7d74dd'); p('M36 12L50 30L64 12Z', '#ffc542'); p('M50 30V90M36 64H42M58 64H64', 0, '#fff', 4); break;
            case 'stocking': p('M34 8H62V56Q62 62 68 66L84 76Q90 88 76 90H52Q34 88 34 70Z', '#e7b58f'); p('M34 8H62V20H34Z', '#b8795a'); p('M46 28V62', 0, 'rgba(255,255,255,.6)', 5); break;
            case 'noodles': p('M8 44H92Q90 80 64 88H36Q10 80 8 44Z', '#f0654a'); p('M16 44C20 22 32 40 38 26S54 40 60 24S80 30 84 44Z', '#fffbe8'); p('M28 44C32 34 40 44 46 34S60 44 70 34', 0, '#d9cfa6', 3); p('M58 36L88 8M66 38L94 14', 0, '#8a5a34', 4); p('M26 58H74', 0, '#fff', 4); break;
            case 'net': p('M50 8Q86 34 88 74Q50 94 12 74Q14 34 50 8Z', 'rgba(125,116,221,.28)'); p('M50 8L30 82M50 8L70 82M50 8V88M22 40Q50 54 78 40M14 60Q50 78 86 60', 0, '#5a51b8', 3); p('M12 74h.1M31 83h.1M50 87h.1M69 83h.1M88 74h.1', 0, '#ffc542', 10); break;
            case 'sack': p('M30 22Q14 50 20 86Q50 96 80 86Q86 50 70 22Z', '#f3ead0'); p('M28 22Q50 6 72 22Q50 32 28 22Z', '#35bfae'); p('M50 44V76M50 54Q38 52 36 44M50 54Q62 52 64 44M50 66Q38 64 36 56M50 66Q62 64 64 56', 0, '#d99a2b', 4); break;
            case 'mulch': p('M6 74Q26 44 50 74T94 74V90H6Z', '#8a5a34'); p('M6 72Q28 40 50 72T94 72', 0, '#aebbd0', 9); p('M28 54V28M28 38Q16 36 14 24Q28 24 28 38M28 34Q40 32 42 20Q28 20 28 34M72 54V28M72 38Q60 36 58 24Q72 24 72 38M72 34Q84 32 86 20Q72 20 72 34', '#67b84d', '#3e8a35', 3); break;
        }
    }
    function thingIcon(canvas, id, ghost) { var q = setup(canvas, 100); if (ghost) q.c.globalAlpha = 0.3; q.c.translate(8, 8); q.c.scale(0.84, 0.84); thing(q.c, id); }

    // ─── Places, painted once for each size ──────────────────────────────────
    var SKY = { kitchen: ['#fff0d2', '#ffd9b3'], yard: ['#bfe6ff', '#eaf8ff'], grove: ['#d6f0c4', '#a6d69a'], village: ['#ffe3c9', '#ffc7b5'], paddy: ['#c5ebff', '#fdf6cf'] };
    function place(c, id, W, H) {
        var g = c.createLinearGradient(0, 0, 0, H), i, x, y, seed = 77, big = Math.max(0.7, Math.min(1.7, H / 420)); function r() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
        function box(x, y, w, h, q, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); } function hill(y, a, f, k) { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (var t = 0; t <= 40; t++) c.lineTo(W * t / 40, y + Math.sin(t / 40 * k + a) * H * 0.05); c.lineTo(W, H); c.fill(); }
        g.addColorStop(0, SKY[id][0]); g.addColorStop(1, SKY[id][1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
        if (id === 'kitchen') {
            c.strokeStyle = 'rgba(222,160,100,.22)'; c.lineWidth = 2; for (y = 0; y < H * 0.72; y += 44 * big) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (x = (y / (44 * big)) % 2 * 38 * big; x < W; x += 76 * big) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 44 * big); c.stroke(); } }
            var wx = W * 0.5 - 88 * big; box(wx - 8, H * 0.1, 192 * big, 150 * big, 16, '#fff'); box(wx, H * 0.1 + 8, 176 * big, 134 * big, 10, '#bfe6ff'); c.save(); c.beginPath(); c.rect(wx, H * 0.1 + 8, 176 * big, 134 * big); c.clip(); c.fillStyle = '#9fd58d'; c.beginPath(); c.ellipse(wx + 60 * big, H * 0.1 + 160 * big, 110 * big, 60 * big, 0, 0, TAU); c.fill(); c.fillStyle = '#fff6c4'; c.beginPath(); c.arc(wx + 134 * big, H * 0.1 + 40 * big, 20 * big, 0, TAU); c.fill(); c.restore(); box(wx + 84 * big, H * 0.1, 8, 150 * big, 0, '#fff');
            // Curtains, a hanging rail with tools, a plant and a kettle: a kitchen somebody lives in.
            [[wx - 14, 1], [wx + 190 * big, -1]].forEach(function (q) { c.fillStyle = '#f7a48c'; c.beginPath(); c.moveTo(q[0], H * 0.1 - 6); c.lineTo(q[0] + q[1] * 46 * big, H * 0.1 - 6); c.quadraticCurveTo(q[0] + q[1] * 38 * big, H * 0.1 + 84 * big, q[0] - q[1] * 4, H * 0.1 + 128 * big); c.fill(); });
            box(wx - 26, H * 0.1 - 12, 228 * big, 9, 4, '#a8683c'); var rail = H * (H > 480 ? 0.2 : 0.42); box(W * 0.03, rail, W * 0.2, 5, 2, '#8d97b5'); box(W * 0.76, rail, W * 0.2, 5, 2, '#8d97b5');
            [0.06, 0.12, 0.18, 0.8, 0.86, 0.92].forEach(function (k, n) { var tx = W * k, ty = rail; c.lineWidth = 4 * big; c.strokeStyle = '#8a5a34'; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx, ty + 34 * big); c.stroke(); c.fillStyle = ['#8d97b5', '#f0654a', '#35bfae'][n % 3]; c.beginPath(); c.ellipse(tx, ty + 44 * big, (n % 3 ? 11 : 7) * big, 13 * big, 0, 0, TAU); c.fill(); });
            var px = W * 0.36, sy = H * 0.72; c.fillStyle = '#67b84d'; [-0.9, -0.35, 0.3, 0.85].forEach(function (a) { c.beginPath(); c.ellipse(px + Math.sin(a) * 22 * big, sy - 34 * big - Math.cos(a) * 18 * big, 8 * big, 20 * big, a, 0, TAU); c.fill(); }); box(px - 15 * big, sy - 28 * big, 30 * big, 28 * big, 6, '#d9774f');
            var kx = W * 0.64; c.lineWidth = 6 * big; c.strokeStyle = '#3d4a73'; c.beginPath(); c.arc(kx, sy - 34 * big, 18 * big, Math.PI, TAU); c.stroke(); c.fillStyle = '#58b4ec'; c.beginPath(); c.moveTo(kx + 20 * big, sy - 26 * big); c.lineTo(kx + 42 * big, sy - 36 * big); c.lineTo(kx + 40 * big, sy - 24 * big); c.lineTo(kx + 22 * big, sy - 8 * big); c.fill(); c.beginPath(); c.moveTo(kx - 26 * big, sy); c.quadraticCurveTo(kx - 28 * big, sy - 36 * big, kx, sy - 37 * big); c.quadraticCurveTo(kx + 28 * big, sy - 36 * big, kx + 26 * big, sy); c.fill();
            box(0, H * 0.72, W, H, 0, '#e8a56b'); box(0, H * 0.72, W, 12, 0, '#c97f45'); for (x = W * 0.02; x < W; x += W / 4) { box(x, H * 0.77, W / 4 - W * 0.02, H * 0.3, 10, '#dd9558'); box(x + W / 8 - W * 0.04, H * 0.8, W * 0.06, 6, 3, '#a8683c'); } [0.06, 0.2, 0.78, 0.92].forEach(function (k, n) { var h = (34 + n % 2 * 14) * big; box(W * k - 16 * big, H * 0.72 - h, 32 * big, h, 8, ['#35bfae', '#ffc542', '#f0654a', '#7d74dd'][n]); box(W * k - 12 * big, H * 0.72 - h - 7, 24 * big, 9, 4, 'rgba(42,51,88,.35)'); });
        } else if (id === 'yard') {
            hill(H * 0.52, 0.5, '#a8dc8e', 5); box(W * 0.08, H * 0.24, W * 0.34, H * 0.36, 6, '#fff3dc'); c.fillStyle = '#e0694f'; c.beginPath(); c.moveTo(W * 0.04, H * 0.25); c.lineTo(W * 0.25, H * 0.09); c.lineTo(W * 0.46, H * 0.25); c.fill(); box(W * 0.14, H * 0.38, W * 0.09, H * 0.22, 4, '#8a5a34'); box(W * 0.28, H * 0.34, W * 0.09, H * 0.1, 4, '#8fd0f5');
            for (x = W * 0.48; x < W; x += 26 * big) { box(x, H * 0.42, 14 * big, H * 0.2, 4, '#fff'); } box(W * 0.47, H * 0.48, W, 8, 0, '#fff'); hill(H * 0.62, 2, '#7cc56a', 4); for (i = 0; i < 34; i++) { c.fillStyle = ['#ffd34f', '#ff9fb0', '#fff'][i % 3]; c.beginPath(); c.arc(r() * W, H * (0.68 + r() * 0.3), 3.4 * big, 0, TAU); c.fill(); }
        } else if (id === 'grove') {
            for (var k = 0; k < 3; k++) for (i = 0; i < 7; i++) { x = W * (i + 0.5 * (k % 2)) / 6.3; var tw = (9 + k * 9) * big; c.fillStyle = ['#b7d3a4', '#a08a6a', '#7a5a42'][k]; c.fillRect(x - tw / 2, 0, tw, H * (0.55 + k * 0.1)); if (k === 2) { c.strokeStyle = '#f6efe0'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - tw / 2, H * 0.36); c.lineTo(x + tw / 2, H * 0.42); c.stroke(); box(x - tw * 0.4, H * 0.44, tw * 0.8, 14 * big, 5, '#8a4f33'); box(x - tw * 0.32, H * 0.44, tw * 0.64, 5 * big, 3, '#fff'); } }
            for (i = 0; i < 40; i++) { c.fillStyle = ['#7cc56a', '#5aa956', '#93d47f'][i % 3]; c.beginPath(); c.ellipse(r() * W, r() * H * 0.13, 40 * big, 20 * big, r() * 3, 0, TAU); c.fill(); } hill(H * 0.7, 1, '#8fbf6a', 5); hill(H * 0.8, 3, '#77ab58', 4);
        } else if (id === 'village') {
            hill(H * 0.42, 0, '#f3b99a', 4); hill(H * 0.52, 2, '#c9d88a', 5); [[0.12, 1], [0.8, 0.9], [0.5, 0.65]].forEach(function (q) { var s = 120 * big * q[1], hx = W * q[0], hy = H * 0.56; box(hx - s * 0.42, hy - s * 0.5, s * 0.84, s * 0.55, 4, '#fff0d8'); c.fillStyle = '#b8593f'; c.beginPath(); c.moveTo(hx - s * 0.62, hy - s * 0.46); c.quadraticCurveTo(hx - s * 0.3, hy - s * 0.62, hx - s * 0.22, hy - s * 0.9); c.lineTo(hx + s * 0.22, hy - s * 0.9); c.quadraticCurveTo(hx + s * 0.3, hy - s * 0.62, hx + s * 0.62, hy - s * 0.46); c.fill(); box(hx - s * 0.12, hy - s * 0.34, s * 0.24, s * 0.38, 3, '#8a4f33'); });
            hill(H * 0.62, 1, '#a9cc7a', 5); c.strokeStyle = '#8a5a34'; c.lineWidth = 5; [0.02, 0.98].forEach(function (q) { c.beginPath(); c.moveTo(W * q, H * 0.6); c.lineTo(W * q, H * 0.95); c.stroke(); }); c.lineWidth = 2; c.beginPath(); c.moveTo(0, H * 0.66); c.quadraticCurveTo(W / 2, H * 0.7, W, H * 0.66); c.stroke(); ['#f2708c', '#ffc542', '#7d74dd', '#35bfae', '#ff9f6b'].forEach(function (f, n) { c.fillStyle = f; x = W * (0.08 + n * 0.18); c.beginPath(); c.moveTo(x, H * 0.675); c.lineTo(x + W * 0.13, H * 0.68); c.quadraticCurveTo(x + W * 0.1, H * 0.8, x + W * 0.13, H * 0.92); c.lineTo(x, H * 0.92); c.quadraticCurveTo(x + W * 0.03, H * 0.8, x, H * 0.675); c.fill(); });
        } else {
            c.fillStyle = '#ffe48a'; c.beginPath(); c.arc(W * 0.8, H * 0.2, 34 * big, 0, TAU); c.fill(); hill(H * 0.4, 0, '#a9cfd8', 7); hill(H * 0.46, 2, '#8dbf9c', 5); c.fillStyle = '#dcd56a'; c.fillRect(0, H * 0.52, W, H);
            for (y = H * 0.54, i = 0; y < H * 1.05; y += (13 + i * 2.2) * big, i++) { c.fillStyle = i % 2 ? '#c6c64e' : '#e6d977'; c.beginPath(); for (x = -10; x < W + 20; x += (9 + i) * big) { c.moveTo(x, y + 16 * big); c.quadraticCurveTo(x + 2, y, x + (7 + i) * big * (r() - 0.3), y - 10 * big); c.lineTo(x + 5 * big, y + 16 * big); } c.fill(); }
        }
    }
    function mat(c, W, H) { // the bench: a calm drawing mat
        var g = c.createLinearGradient(0, 0, 0, H), s = 30; g.addColorStop(0, '#eaf3ff'); g.addColorStop(1, '#cfe2fb'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(79,143,232,.14)'; c.lineWidth = 1.5; c.beginPath(); for (var x = W / 2 % s; x < W; x += s) { c.moveTo(x, 0); c.lineTo(x, H); } for (var y = H / 2 % s; y < H; y += s) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    }
    root.CarbonArt = { COLOR: COLOR, ball: ball, bond: bond, molecule: molecule, CHAIN: CHAIN, lengthOf: lengthOf, row: row, polymer: polymer, substance: substance, thing: thing, thingIcon: thingIcon, place: place, mat: mat, forget: forget };
})(this);
