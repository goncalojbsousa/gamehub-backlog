/** Chip and the Pea Garden · rules only, no drawing; also runs in Node (docs/nghiep-vu/84-pea-garden.md). Game9K's own code. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.PeaCore = make(); })(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    // Real genes of the garden pea. semi: the plant with one copy looks different from both pure kinds.
    var LOCI = { A: {}, Le: {}, R: {}, I: {}, Gp: {}, V: {}, Tl: { semi: true } };
    var BED = 160, MAX_PLOTS = 8, MAX_STARS = 30, AWAY_CAP = 8 * 3600, AWAY_RATE = 0.5, LINE_BONUS = 0.03, END_AT = 8, UNLOCK_AT = 18, LINK = 0.1;
    var PLOT_COST = [0, 0, 0, 60, 220, 700, 2200, 7000];
    var TOOLS = { trellis: { cost: 25, grow: 2.1, mult: 1.35 }, soil: { cost: 70, grow: 2.3, mult: 1.45 }, house: { cost: 260, grow: 2.6, mult: 1.6 } };
    /** want: 1 dominant look, 0 recessive look, 'M' the look of one copy. */
    var SEASONS = [
        { id: 'first', loci: ['A', 'Le'], lines: [[[1, 1], [1, 1]], [[0, 0], [1, 1]]], later: { at: 'name', g: [[1, 1], [0, 0]] }, tasks: [
            { id: 'water', stars: 1, kind: 'water', n: 10 }, { id: 'tool', stars: 1, kind: 'tools', n: 1 }, { id: 'cross', stars: 2, kind: 'did', did: 'pure', n: 1 },
            { id: 'keep', stars: 1, kind: 'have', het: ['A'] }, { id: 'self', stars: 3, kind: 'did', did: 'split', n: 1 }, { id: 'guess', stars: 3, kind: 'right', n: 2 },
            { id: 'supply', stars: 3, kind: 'supply', want: { A: 0 }, n: 260 }, { id: 'pure', stars: 4, kind: 'found', want: { A: 1 }, n: 1 }, { id: 'plots', stars: 2, kind: 'plots', n: 5 },
            { id: 'code', stars: 3, kind: 'code', code: 'copy' }, { id: 'name', stars: 4, kind: 'have', want: { A: 0, Le: 0 }, pure: true }, { id: 'supply2', stars: 3, kind: 'supply', want: { A: 0, Le: 0 }, n: 1600 }] },
        { id: 'seeds', loci: ['R', 'I'], lines: [[[1, 1], [1, 1]], [[0, 0], [0, 0]]], tasks: [
            { id: 'cross', stars: 1, kind: 'did', did: 'pure', n: 1 }, { id: 'keep', stars: 1, kind: 'have', het: ['R', 'I'] }, { id: 'four', stars: 3, kind: 'did', did: 'four', n: 1 },
            { id: 'guess', stars: 4, kind: 'right', n: 3 }, { id: 'tools', stars: 2, kind: 'tools', n: 4 }, { id: 'have', stars: 2, kind: 'have', want: { R: 0, I: 1 } },
            { id: 'pure', stars: 4, kind: 'have', want: { R: 0, I: 1 }, pure: true }, { id: 'pure2', stars: 4, kind: 'have', want: { R: 1, I: 0 }, pure: true }, { id: 'supply', stars: 3, kind: 'supply', want: { R: 1, I: 0 }, n: 900 },
            { id: 'code', stars: 3, kind: 'code', code: 'write' }, { id: 'supply2', stars: 3, kind: 'supply', want: { R: 0, I: 1 }, n: 2200 }] },
        { id: 'mystery', loci: ['Gp', 'V'], lines: [[[0, 0], [0, 0]]], mystery: [[[1, 0], [1, 1]], [[1, 1], [1, 0]], [[1, 0], [1, 0]]], tasks: [
            { id: 'test', stars: 2, kind: 'did', did: 'test', n: 1 }, { id: 'one', stars: 3, kind: 'solved', n: 1 }, { id: 'three', stars: 5, kind: 'solved', n: 3 },
            { id: 'guess', stars: 4, kind: 'right', n: 3 }, { id: 'plots', stars: 2, kind: 'plots', n: 6 }, { id: 'pure', stars: 4, kind: 'have', want: { Gp: 0, V: 1 }, pure: true },
            { id: 'code', stars: 3, kind: 'code', code: 'read' }, { id: 'supply', stars: 3, kind: 'supply', want: { Gp: 0, V: 1 }, n: 1500 }, { id: 'pure2', stars: 4, kind: 'have', want: { Gp: 1, V: 0 }, pure: true }] },
        { id: 'linked', loci: ['R', 'Tl'], link: LINK, lines: [[[1, 1], [1, 1]], [[0, 0], [0, 0]]], tasks: [
            { id: 'cross', stars: 1, kind: 'did', did: 'pure', n: 1 }, { id: 'keep', stars: 1, kind: 'have', het: ['R', 'Tl'] }, { id: 'test', stars: 3, kind: 'did', did: 'test', n: 1 },
            { id: 'why', stars: 2, kind: 'did', did: 'why', n: 1 }, { id: 'new1', stars: 3, kind: 'have', want: { R: 1, Tl: 0 } }, { id: 'new2', stars: 3, kind: 'have', want: { R: 0, Tl: 'M' } },
            { id: 'guess', stars: 4, kind: 'right', n: 3 }, { id: 'pure', stars: 5, kind: 'have', want: { R: 1, Tl: 0 }, pure: true }, { id: 'tools', stars: 2, kind: 'tools', n: 8 },
            { id: 'code', stars: 3, kind: 'code', code: 'change' }, { id: 'supply', stars: 3, kind: 'supply', want: { R: 1, Tl: 0 }, n: 5000 }] },
        { id: 'field', loci: ['A', 'V'], lines: [[[1, 1], [1, 1]], [[0, 0], [0, 0]]], tasks: [
            { id: 'field1', stars: 3, kind: 'field', n: 1 }, { id: 'field2', stars: 4, kind: 'field', n: 2 }, { id: 'field3', stars: 3, kind: 'field', n: 3 }, { id: 'plots', stars: 2, kind: 'plots', n: 5 },
            { id: 'field4', stars: 4, kind: 'field', n: 4 }, { id: 'have', stars: 4, kind: 'have', want: { A: 1, V: 0 }, pure: true }, { id: 'field5', stars: 3, kind: 'field', n: 5 }, { id: 'field6', stars: 4, kind: 'field', n: 6 },
            { id: 'supply', stars: 3, kind: 'supply', want: { A: 1, V: 0 }, n: 2600 }] },
    ];
    /** The big field: what to do, then one question. Numbers are shares of the whole field. */
    var FIELD = [
        { id: 'half', act: 'self', times: 1, right: 1 / 2, options: [1 / 4, 1 / 2, 3 / 4, 1] },
        { id: 'eighth', act: 'self', times: 2, right: 1 / 8, options: [1 / 16, 1 / 8, 1 / 4, 1 / 2] },
        { id: 'allele', act: '', times: 0, right: 1 / 2, options: [1 / 8, 1 / 4, 1 / 2, 3 / 4] },
        { id: 'mix', act: 'mix', times: 1, right: 1 / 4, options: [1 / 16, 1 / 8, 1 / 4, 1 / 2] },
        { id: 'root', act: 'other', times: 1, right: 0.4, options: [0.16, 0.32, 0.4, 0.84], pct: true },
        { id: 'carry', act: '', times: 0, right: 0.48, options: [0.16, 0.24, 0.48, 0.6], pct: true },
    ];
    var CODES = {
        copy: { from: 'TACGGATC', kind: 'dna' },
        write: { from: 'TACCGAAAG', kind: 'rna' },
        read: { codons: ['AUG', 'GCU', 'UUC', 'GAA', 'UAA'], kind: 'amino' },
        change: { kind: 'change' },
    };
    // The standard genetic code, in the order U C A G for each of the three bases.
    var BASES = 'UCAG', AMINO = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
    function amino(codon) { var i = BASES.indexOf(codon[0]) * 16 + BASES.indexOf(codon[1]) * 4 + BASES.indexOf(codon[2]); return AMINO[i]; }
    function partner(base, kind) { return { A: kind === 'rna' ? 'U' : 'T', T: 'A', G: 'C', C: 'G' }[base]; }

    // ─── Genetics ────────────────────────────────────────────────────────────
    function season(s) { return SEASONS[s.season]; }
    /** How a plant looks at one gene: 1, 'M' or 0. */
    function look(pair, l) { var n = pair[0] + pair[1]; return n === 0 ? 0 : n === 1 && LOCI[l].semi ? 'M' : 1; }
    function looks(g, loci) { return loci.map(function (l, i) { return look(g[i], l); }); }
    /** Egg or pollen cells of a plant: [alleles, chance]. Two linked genes mostly stay as they came. */
    function gametes(g, link) {
        var out = {}, r = link === undefined ? 0.5 : link;
        [[0, 0, (1 - r) / 2], [1, 1, (1 - r) / 2], [0, 1, r / 2], [1, 0, r / 2]].forEach(function (c) { var k = g[0][c[0]] + '' + g[1][c[1]]; out[k] = (out[k] || 0) + c[2]; });
        return Object.keys(out).sort().reverse().map(function (k) { return { h: [+k[0], +k[1]], p: out[k] }; });
    }
    /** Every kind of young from two parents, grouped by looks, commonest first. */
    function young(a, b, loci, link) {
        var by = {}, ga = gametes(a, link), gb = gametes(b, link);
        ga.forEach(function (x) { gb.forEach(function (y) {
            var g = [[x.h[0], y.h[0]], [x.h[1], y.h[1]]], look2 = looks(g, loci), k = look2.join(','), c = by[k] || (by[k] = { key: k, look: look2, p: 0, kinds: {} }), p = x.p * y.p, q = geno(g);
            c.p += p; var o = c.kinds[q] || (c.kinds[q] = { g: g, p: 0, top: 0 }); o.p += p; if (p > o.top) { o.top = p; o.g = g; }
        }); });
        return Object.keys(by).map(function (k) { var c = by[k]; c.kinds = Object.keys(c.kinds).map(function (q) { return c.kinds[q]; }).sort(function (x, y) { return y.p - x.p; }); return c; }).sort(function (x, y) { return y.p - x.p || (x.key < y.key ? 1 : -1); });
    }
    /** A genotype without which side it came from: "21" is two copies of the first gene, one of the second. */
    function geno(g) { return (g[0][0] + g[0][1]) + '' + (g[1][0] + g[1][1]); }
    function isPure(line) { return !line.open.length && line.g.every(function (p) { return p[0] === p[1]; }); }
    function matches(g, loci, want) { return loci.every(function (l, i) { return want[l] === undefined || look(g[i], l) === want[l]; }); }
    /** The share of a plant's own seeds that grow into the wanted look. Peas pollinate themselves. */
    function share(s, line, want) { var d = season(s); return young(line.g, line.g, d.loci, d.link).reduce(function (n, c) { return n + (d.loci.every(function (l, i) { return want[l] === undefined || c.look[i] === want[l]; }) ? c.p : 0); }, 0); }

    /** Count a bed of young, one by one, as Mendel did. Nothing in the game is won by these numbers. */
    function count(classes, rnd) {
        for (;;) {
            var n = classes.map(function () { return 0; }), i, u, k;
            for (i = 0; i < BED; i++) { u = rnd(); for (k = 0; k < classes.length - 1 && u >= classes[k].p; k++) u -= classes[k].p; n[k]++; }
            // With 160 plants a 1 in 16 kind is missed about once in 30,000 beds; such a bed is sown again.
            if (classes.every(function (c, j) { return n[j] > 0 || c.p < 1 / 17; })) return n;
        }
    }
    function lineOf(s, id) { return s.lines.filter(function (l) { return l.id === id; })[0]; }
    function addLine(s, g, open, m) {
        var k = geno(g), had = !open.length && !m && s.lines.filter(function (l) { return !l.open.length && geno(l.g) === k && phase(l.g) === phase(g); })[0]; if (had) return had;
        var l = { id: ++s.made, g: g, open: open.slice() }; if (m) l.m = m; s.lines.push(l); collect(s, l); return l;
    }
    function phase(g) { return g[0][0] !== g[0][1] && g[1][0] !== g[1][1] ? (g[0][0] === g[1][0] ? 'c' : 't') : ''; }
    function collect(s, l) { if (isPure(l)) s.pures[season(s).id + ':' + geno(l.g)] = 1; }
    /** What a bed of young tells about its parents. Returns the ids of parents that got clearer. */
    function learn(s, a, b, classes, n) {
        var loci = season(s).loci, out = [];
        [a, b].forEach(function (x, side) {
            if (side && a === b) return; var y = side ? a : b;
            x.open = x.open.filter(function (l) {
                var i = loci.indexOf(l), plain = classes.some(function (c, j) { return n[j] && c.look[i] === 0; }), yp = y.g[i];
                var clear = plain || x === y || (y.open.indexOf(l) < 0 && yp[0] + yp[1] < 2);
                if (clear && out.indexOf(x.id) < 0) out.push(x.id); return !clear;
            });
        });
        out.forEach(function (id) { var l = lineOf(s, id); if (l.m && !l.open.length) s.did.solved = (s.did.solved || 0) + 1; collect(s, l); });
        return out;
    }
    function crossName(s, a, b) { return geno(a.g) + phase(a.g) + 'x' + geno(b.g) + phase(b.g); }
    /** One question before sowing, only when both parents are known. The same question is not asked again once it was right. */
    function question(s, a, b) {
        var d = season(s); if (a.open.length || b.open.length) return null;
        var c = young(a.g, b.g, d.loci, d.link), name = crossName(s, a, b), list = c.slice().sort(function (x, y) { return x.p - y.p; }), t;
        if (c.length === 1) {
            var i = d.loci.map(function (l, j) { return j; }).filter(function (j) { return a.g[j].concat(b.g[j]).indexOf(0) >= 0 && c[0].look[j] !== 0; })[0];
            t = i === undefined ? { look: c[0].look, p: 1 } : { look: c[0].look.map(function (v, j) { return j === i ? 0 : v; }), p: 0 }; list = [t];
        }
        t = list.filter(function (x) { return !s.right[name + ':' + x.look.join(',')]; })[0]; if (!t) return null;
        var pool = d.link !== undefined && c.length > 2 ? [0.05, 0.25, 0.45, 0.5, 0.75] : c.some(function (x) { return Math.abs(x.p * 16 % 4) > 0.01 && x.p < 1; }) ? [1 / 16, 3 / 16, 1 / 4, 9 / 16, 1 / 2, 3 / 8] : [0, 1 / 4, 1 / 2, 3 / 4, 1];
        var opts = [t.p]; pool.forEach(function (p) { if (opts.length < 4 && !opts.some(function (q) { return Math.abs(p - q) < 1e-6; })) opts.push(p); });
        return { key: name + ':' + t.look.join(','), look: t.look, p: t.p, options: opts.sort(function (x, y) { return x - y; }) };
    }
    function answer(s, q, p) { var ok = Math.abs(p - q.p) < 1e-6; if (ok) { s.right[q.key] = 1; } return ok; }
    /** Sow the young of two lines (or of one line by itself) and count them. */
    function sow(s, idA, idB, rnd) {
        var d = season(s), a = lineOf(s, idA), b = lineOf(s, idB), classes = young(a.g, b.g, d.loci, d.link), n = count(classes, rnd), did = s.did;
        var known = !a.open.length && !b.open.length, learned = learn(s, a, b, classes, n);
        if (a !== b && known && isPure(a) && isPure(b) && geno(a.g) !== geno(b.g)) did.pure = (did.pure || 0) + 1;
        if (a === b && classes.length > 1) did.split = (did.split || 0) + 1;
        if (a === b && classes.length === 4) did.four = (did.four || 0) + 1;
        if (a !== b && (geno(a.g) === '00') !== (geno(b.g) === '00') && !(known && isPure(a) && isPure(b))) did.test = (did.test || 0) + 1;
        did.sown = (did.sown || 0) + 1;
        return { a: idA, b: idB, classes: classes, n: n, learned: learned, sure: !a.open.length && !b.open.length };
    }
    /** Plants to choose from in one group. They stand for the group by its shares (1 pure to 2 mixed), not by luck. */
    function picks(s, result, i, rnd) {
        var d = season(s), c = result.classes[i], unsure = d.loci.filter(function (l, j) { if (LOCI[l].semi || c.look[j] !== 1) return false; var k = c.kinds.map(function (x) { return x.g[j][0] + x.g[j][1]; }); return !result.sure || k.some(function (v) { return v !== k[0]; }); });
        var list = c.kinds.map(function (k) { return k.g; }); if (list.length === 2 && unsure.length) list = [c.kinds[0].g].concat(list);
        list = list.map(function (g) { return { g: g, open: unsure.slice() }; });
        for (var k = list.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)), t = list[k]; list[k] = list[j]; list[j] = t; }
        return list;
    }
    /** Sow each plant's own seeds apart: the young tell which plants are pure. */
    function progeny(s, list) { var d = season(s); list.forEach(function (x) { x.open = []; if (x.g.every(function (p) { return p[0] === p[1]; })) d.loci.forEach(function (l, i) { s.did['found' + l + look(x.g[i], l)] = 1; }); }); s.did.progeny = (s.did.progeny || 0) + 1; }

    // ─── The garden ──────────────────────────────────────────────────────────
    function fresh() { var s = { v: 1, pures: {}, best: {}, seasons: 0, read: {} }; start(s, 0); return s; }
    /** Begin a season. Kept: pure lines in the notebook, best stars, seasons done. */
    function start(s, i) {
        var d = SEASONS[i]; s.season = i; s.seeds = 0; s.total = 0; s.time = 0; s.task = 0; s.stars = 0; s.tools = { trellis: 0, soil: 0, house: 0 }; s.did = {}; s.right = {}; s.supply = 0; s.codes = {}; s.lines = []; s.made = 0; s.gift = 0; s.field = { n: [0, 1, 0], step: 0, acts: 0, gen: 0 };
        d.lines.forEach(function (g) { addLine(s, copy(g), []); });
        if (d.mystery) { var turn = s.seasons % 3; d.mystery.forEach(function (g, k) { addLine(s, copy(d.mystery[(k + turn) % 3]), d.loci, k + 1); }); }
        s.plots = [null, null, null]; s.lines.slice(0, 3).forEach(function (l, k) { s.plots[k] = l.id; }); if (d.mystery) { s.plots.push(null); s.plots[3] = s.lines[3].id; }
    }
    function copy(g) { return g.map(function (p) { return p.slice(); }); }
    function lines(s) { return Object.keys(s.pures).length; }
    function mult(s) { var m = 1 + LINE_BONUS * lines(s); Object.keys(TOOLS).forEach(function (t) { m *= Math.pow(TOOLS[t].mult, s.tools[t]); }); return m; }
    function rate(s) { return mult(s) * s.plots.filter(Boolean).length; }
    function toolCost(s, t) { return Math.round(TOOLS[t].cost * Math.pow(TOOLS[t].grow, s.tools[t])); }
    function toolAfter(s, t) { return rate(s) * TOOLS[t].mult; }
    function buyTool(s, t) { var c = toolCost(s, t); if (s.seeds < c) return false; s.seeds -= c; s.tools[t]++; return true; }
    function plotCost(s) { return s.plots.length < MAX_PLOTS ? PLOT_COST[s.plots.length] : Infinity; }
    function buyPlot(s) { var c = plotCost(s); if (s.seeds < c) return false; s.seeds -= c; s.plots.push(null); return true; }
    function plant(s, plot, id) { if (plot < 0 || plot >= s.plots.length || (id !== null && !lineOf(s, id))) return false; s.plots[plot] = id; return true; }
    function supplyShare(s, line) { var t = task(s); return t && t.kind === 'supply' ? share(s, line, t.want) : 0; }
    function supplyRate(s) { return s.plots.reduce(function (n, id) { return n + (id ? supplyShare(s, lineOf(s, id)) : 0); }, 0) * mult(s); }
    function gain(s, plot, amount) { s.seeds += amount; s.total += amount; var t = task(s); if (t && t.kind === 'supply') s.supply += amount * supplyShare(s, lineOf(s, s.plots[plot])); }
    /** Water one plant by hand: a little extra from that plant. */
    function water(s, plot) { if (!s.plots[plot]) return 0; var v = 1 + mult(s) * 0.4; s.did.water = (s.did.water || 0) + 1; gain(s, plot, v); return v; }
    /** A right prediction is worth twenty seconds of the garden's own harvest; a wrong one costs nothing. */
    function reward(s) { var v = rate(s) * 20; s.seeds += v; s.total += v; return v; }
    function step(s, dt) { var m = mult(s); s.time += dt; s.plots.forEach(function (id, i) { if (id) gain(s, i, m * dt); }); }
    function away(s, sec) { var t = Math.max(0, Math.min(AWAY_CAP, sec)), before = s.seeds; if (t) { var time = s.time; step(s, t * AWAY_RATE); s.time = time; } return { seconds: t, amount: s.seeds - before, capped: sec > AWAY_CAP }; }

    // ─── The big field ───────────────────────────────────────────────────────
    function fieldStep(s) { return FIELD[s.field.step]; }
    function fieldAct(s) {
        var f = s.field, d = fieldStep(s); if (!d || f.acts >= d.times) return false; var n = f.n, p;
        if (d.act === 'self') f.n = [n[0] + n[1] / 4, n[1] / 2, n[2] + n[1] / 4]; else { p = d.act === 'other' ? 0.6 : n[0] + n[1] / 2; f.n = [p * p, 2 * p * (1 - p), (1 - p) * (1 - p)]; }
        f.acts++; f.gen = d.act === 'other' ? 0 : f.gen + 1; return true;
    }
    function fieldAnswer(s, v) { var d = fieldStep(s); if (!d || s.field.acts < d.times || Math.abs(v - d.right) > 1e-6) return false; s.field.step++; s.field.acts = 0; return true; }

    // ─── Tasks and stars ─────────────────────────────────────────────────────
    function task(s) { return season(s).tasks[s.task]; }
    function progress(s) {
        var t = task(s), d = season(s); if (!t) return [0, 0];
        function plants(f) { return s.plots.some(function (id) { return id && f(lineOf(s, id)); }) ? 1 : 0; }
        switch (t.kind) {
            case 'water': return [s.did.water || 0, t.n];
            case 'tools': return [s.tools.trellis + s.tools.soil + s.tools.house, t.n];
            case 'did': return [s.did[t.did] || 0, t.n];
            case 'solved': return [s.did.solved || 0, t.n];
            case 'right': return [Object.keys(s.right).length, t.n];
            case 'plots': return [s.plots.length, t.n];
            case 'supply': return [Math.floor(s.supply), t.n];
            case 'code': return [s.codes[t.code] ? 1 : 0, 1];
            case 'field': return [s.field.step, t.n];
            case 'found': return [d.loci.some(function (l) { return t.want[l] !== undefined && s.did['found' + l + t.want[l]]; }) && plants(function (x) { return isPure(x) && matches(x.g, d.loci, t.want); }) ? 1 : 0, 1];
            default: return [plants(function (x) { return t.het ? !x.open.length && t.het.every(function (l) { var p = x.g[d.loci.indexOf(l)]; return p[0] + p[1] === 1; }) : matches(x.g, d.loci, t.want) && (!t.pure || isPure(x)); }), 1];
        }
    }
    /** Gives stars for the task when it is done, then moves on. Returns the finished task. */
    function check(s) {
        var t = task(s), p = progress(s), l = season(s).later; if (l && !s.gift && t && t.id === l.at) { s.gift = addLine(s, copy(l.g), []).id; }
        if (!t || p[0] < p[1]) return null; s.stars += t.stars; s.task++; s.supply = 0; return t;
    }
    function canEnd(s) { return s.stars >= END_AT; }
    function open(s, i) { return i === 0 || (s.best[SEASONS[i - 1].id] || 0) >= UNLOCK_AT; }
    function finish(s) { var id = season(s).id, n = s.stars; s.best[id] = Math.max(s.best[id] || 0, n); s.seasons++; return n; }
    /** A saved garden, or null when it cannot be trusted. */
    function load(text) {
        try {
            var s = JSON.parse(text); if (!s || s.v !== 1 || !SEASONS[s.season] || !Array.isArray(s.lines) || !Array.isArray(s.plots) || s.plots.length < 3 || s.plots.length > MAX_PLOTS) return null;
            if (![s.seeds, s.total, s.time, s.supply, s.made, s.seasons].every(function (n) { return typeof n === 'number' && isFinite(n) && n >= 0; })) return null;
            if (!(s.task >= 0 && s.task <= season(s).tasks.length)) return null;
            if (season(s).tasks.slice(0, s.task).reduce(function (n, t) { return n + t.stars; }, 0) !== s.stars) return null;
            if (!s.lines.every(function (l) { return l.id > 0 && Array.isArray(l.open) && l.g.length === 2 && l.g.every(function (p) { return p.length === 2 && p.every(function (a) { return a === 0 || a === 1; }); }); })) return null;
            if (!s.plots.every(function (id) { return id === null || lineOf(s, id); })) return null;
            if (![s.tools, s.did, s.right, s.codes, s.pures, s.best, s.read, s.field].every(function (o) { return o && typeof o === 'object'; }) || !Array.isArray(s.field.n)) return null;
            if (!Object.keys(TOOLS).every(function (t) { return Number.isInteger(s.tools[t]) && s.tools[t] >= 0; }) || !(s.field.step >= 0 && s.field.step <= FIELD.length)) return null;
            return s;
        } catch (e) { return null; }
    }
    return { LOCI: LOCI, SEASONS: SEASONS, FIELD: FIELD, CODES: CODES, TOOLS: TOOLS, BED: BED, MAX_PLOTS: MAX_PLOTS, MAX_STARS: MAX_STARS, LINES_ALL: 20, AWAY_CAP: AWAY_CAP, AWAY_RATE: AWAY_RATE, LINE_BONUS: LINE_BONUS, END_AT: END_AT, UNLOCK_AT: UNLOCK_AT, LINK: LINK,
        amino: amino, partner: partner, season: season, look: look, looks: looks, gametes: gametes, young: young, geno: geno, isPure: isPure, matches: matches, share: share, count: count, lineOf: lineOf, addLine: addLine, question: question, answer: answer, sow: sow, picks: picks, progeny: progeny,
        fresh: fresh, start: start, lines: lines, mult: mult, rate: rate, toolCost: toolCost, toolAfter: toolAfter, buyTool: buyTool, plotCost: plotCost, buyPlot: buyPlot, plant: plant, supplyRate: supplyRate, supplyShare: supplyShare, water: water, reward: reward, step: step, away: away,
        fieldStep: fieldStep, fieldAct: fieldAct, fieldAnswer: fieldAnswer, task: task, progress: progress, check: check, canEnd: canEnd, open: open, finish: finish, load: load };
});
