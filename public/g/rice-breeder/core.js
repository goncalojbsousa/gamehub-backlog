/** Chip Lai Giống Lúa · rules without a screen: genomes, crosses, seasons, harvest (docs/nghiep-vu/123-chip-lai-giong-lua.md). Game9K's own code. */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports;
    var DAY = 86400000, VN = 7 * 3600000, SEGS = 24, SEASONS = 8, PLOTS = 3, BROOD = 8, KITS = 3, CROSSES = 2, REST = 22, KEEP = 14, FIRST = 5241; // FIRST: the very first run brings its lessons one at a time
    /** Where the three real stretches of DNA sit: one letter of the genome per half chromosome, 12 chromosomes. */
    var TRAITS = { sub: { at: 16, from: 'U' }, salt: { at: 0, from: 'F' }, dry: { at: 23, from: 'W' } }, TRAIT = ['sub', 'salt', 'dry'];
    /**
     * Real varieties, one letter each. The numbers are how much each half chromosome gives here on the farm: rules of
     * the game, not trial data. A trait's own place gives the same in every variety, so carrying it costs nothing.
     */
    var FOUNDERS = { A: '213000200103330320231322', M: '211333033130103022001002', U: '211000110002100122000002', F: '200000000100001120200012', W: '200000001001000021110002' }, FOUNDER = ['A', 'M', 'U', 'F', 'W'], BASE = 24;
    /** What a season can bring to each field. Eight seasons always hold the same cards, only the order changes. */
    var CARDS = [['fair', 'still', 'still', 'flash8', 'flash10', 'flash13', 'flash17'], ['fair', 'fair', 'dry', 'dry', 'dry', 'dry', 'flash9'], ['fair', 'saltE', 'saltE', 'saltE', 'saltL', 'saltL', 'saltL']];

    function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function mixSeed(text) { var h = 2166136261; for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; }
    function shuffled(list, rand) { list = list.slice(); for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), k = list[i]; list[i] = list[j]; list[j] = k; } return list; }
    function dayOf(ms) { return Math.floor((ms + VN) / DAY); }

    // ─── Genomes ───
    function pure(f) { return new Array(SEGS + 1).join(f); }
    function has(dna, t) { return dna[TRAITS[t].at] === TRAITS[t].from; }
    function base(dna) { var n = BASE; for (var i = 0; i < SEGS; i++) n += +FOUNDERS[dna[i]][i]; return n; }
    /** The part of the genome that comes from one variety, 0 to 1. */
    function share(dna, f) { return dna.split(f).length / SEGS - 1 / SEGS; }
    /**
     * Eight young plants of a cross. Every place where the parents differ goes to exactly four of them, and with one,
     * two or three traits to share out, each mix of traits is there equally often: nothing hangs on chance.
     */
    function brood(a, b, rand) {
        var kids = [], c, i, half = [0, 0, 0, 0, 1, 1, 1, 1], differ = TRAIT.filter(function (t) { return has(a, t) !== has(b, t); }), side = [];
        for (i = 0; i < BROOD; i++) { kids.push([]); side.push({}); differ.forEach(function (t, k) { side[i][TRAITS[t].at] = i >> k & 1; }); }
        for (c = 0; c < SEGS; c += 2) {
            var fixed = side[0][c] !== undefined ? c : side[0][c + 1] !== undefined ? c + 1 : -1, first = fixed < 0 ? shuffled(half, rand) : side.map(function (s) { return s[fixed]; }), swap = [0, 0], cut = 1 + Math.floor(rand() * 2);
            // the two halves of a chromosome travel together more often than not
            [0, 1].forEach(function (v) { var mine = shuffled([0, 1, 2, 3, 4, 5, 6, 7].filter(function (k) { return first[k] === v; }), rand); swap[v] = mine.slice(0, cut); });
            for (i = 0; i < BROOD; i++) { var other = swap[first[i]].indexOf(i) >= 0 ? 1 - first[i] : first[i], up = fixed === c + 1 ? other : first[i], low = fixed === c + 1 ? first[i] : other; kids[i].push((up ? b : a)[c], (low ? b : a)[c + 1]); }
        }
        return shuffled(kids.map(function (k) { return k.join(''); }), rand);
    }

    // ─── Seasons ───
    function card(text) { var d = /\d+$/.exec(text); return d ? { kind: 'flash', days: +d[0] } : { kind: text, days: 0 }; }
    /** The weather of season s (from 0) for the three fields. The first season is mild everywhere. */
    function weather(g, s) {
        if (g.ref.mode !== 'long') return g.deck.map(function (d) { return card(s ? d[s - 1] : 'fair'); });
        if (!s) return CARDS.map(function () { return card('fair'); });
        return CARDS.map(function (d, p) { var r = rng(mixSeed(g.seed + ':' + s + ':' + p)); r(); return card(d[Math.floor(r() * d.length)]); });
    }
    /** How much of its harvest a plant keeps. early: sown ahead of time, so it is ripe before the salt of the late season. */
    function factor(dna, w, early) {
        var f = w.kind === 'flash' ? has(dna, 'sub') ? w.days <= 14 ? 0.92 : 0.6 : 0.35
            : w.kind === 'still' ? has(dna, 'sub') ? 0.25 : 0.45
                : w.kind === 'saltE' ? has(dna, 'salt') ? 0.9 : 0.35
                    : w.kind === 'saltL' ? early ? 1 : 0.35
                        : w.kind === 'dry' ? has(dna, 'dry') ? 0.85 : 0.4 : 1;
        return early ? f * 0.88 : f;
    }
    function crop(dna, w, early) { return Math.round(base(dna) * factor(dna, w, early)); }
    /** Which stretch of DNA a season puts to the test. */
    function tests(w) { return w.kind === 'flash' || w.kind === 'still' ? 'sub' : w.kind === 'saltE' ? 'salt' : w.kind === 'dry' ? 'dry' : null; }

    // ─── A run ───
    /** mode: eight | day (n) | long */
    function create(ref, seed) {
        if (ref.mode === 'day') seed = ref.n * 7919 + 17;
        var g = { ref: ref, seed: seed >>> 0, log: [], s: 0, lines: [], made: 0, kits: 2, crosses: CROSSES, pair: null, plan: [], got: [], total: 0, store: 90, done: false, pairs: {} }, rand = rng(g.seed);
        g.deck = CARDS.map(function (d) { return shuffled(d, rand); });
        FOUNDER.forEach(function (f, i) { g.lines.push({ id: i, dna: pure(f), real: f, many: true, read: true, known: { sub: 1, salt: 1, dry: 1 } }); });
        for (var p = 0; p < PLOTS; p++) g.plan.push({ line: p === 1 ? 1 : 0, early: false });
        return g;
    }
    function line(g, id) { return g.lines.filter(function (l) { return l.id === id; })[0] || null; }
    function now(g) { return weather(g, g.s); }
    function last(g) { return g.ref.mode !== 'long' && g.s >= SEASONS - 1; }
    /** What the village eats from the store in the endless mode. */
    function need(g, s) { return 90 + 7 * (s === undefined ? g.s : s); }

    function cross(g, a, b) {
        var A = line(g, a), B = line(g, b); if (g.done || g.pair || !g.crosses || !A || !B || A.dna === B.dna) return null;
        var key = [A.dna, B.dna].sort().join(), n = g.pairs[key] = (g.pairs[key] || 0) + 1; g.crosses--; g.log.push([1, a, b]);
        g.pair = { a: a, b: b, read: false, kids: brood(A.dna, B.dna, rng(mixSeed(g.seed + key + n))), sure: {} };
        TRAIT.forEach(function (t) { if (has(A.dna, t) === has(B.dna, t) && A.known[t] && B.known[t]) g.pair.sure[t] = 1; });
        return g.pair;
    }
    function readDna(g) { if (!g.pair || g.pair.read || !g.kits) return false; g.kits--; g.pair.read = true; g.log.push([2]); return true; }
    /** Keeps young plant i, or none with -1. A new line has seed for one field until it has been harvested once. */
    function keep(g, i) {
        var p = g.pair; if (!p || i < -1 || i >= BROOD) return null; g.log.push([3, i]); g.pair = null; if (i < 0) return null;
        var l = { id: FOUNDER.length + g.made++, dna: p.kids[i], real: null, many: false, read: p.read, known: p.read ? { sub: 1, salt: 1, dry: 1 } : Object.assign({}, p.sure), from: [p.a, p.b] };
        g.lines.push(l);
        if (g.lines.length > KEEP) { var idle = g.lines.filter(function (x) { return !x.real && x !== l && g.plan.every(function (q) { return q.line !== x.id; }); }).sort(function (x, y) { return worth(x) - worth(y); }); if (idle.length) g.lines.splice(g.lines.indexOf(idle[0]), 1); }
        return l;
    }
    function worth(l) { return base(l.dna) + 12 * TRAIT.filter(function (t) { return has(l.dna, t); }).length; }
    /** Puts a line, or -1 for a field at rest, on field p. A single bag moves from the field it was on. */
    function put(g, p, id, early) {
        var l = line(g, id); if (id !== -1 && !l) return -1; var moved = -1;
        if (l && !l.many) g.plan.forEach(function (q, i) { if (i !== p && q.line === id) { q.line = l.from ? bestReal(g) : 0; moved = i; } });
        g.plan[p] = { line: id, early: id !== -1 && !!early }; return moved;
    }
    function bestReal() { return 1; }
    function sow(g) {
        if (g.done || g.pair) return null; var w = now(g), out = [], sum = 0, flat = [4];
        g.plan.forEach(function (q, p) {
            flat.push(q.line, q.early ? 1 : 0); var l = q.line < 0 ? null : line(g, q.line), n = l ? crop(l.dna, w[p], q.early) : REST;
            out.push({ line: q.line, early: q.early, w: w[p], crop: n, factor: l ? factor(l.dna, w[p], q.early) : 1, base: l ? base(l.dna) : 0 }); sum += n;
        });
        out.forEach(function (o) { var l = line(g, o.line), t = tests(o.w); if (!l) return; l.many = true; if (t) l.known[t] = 1; });
        g.log.push(flat); g.got.push(sum); g.total += sum; var ate = g.ref.mode === 'long' ? need(g) : 0; g.store += sum - ate;
        if (g.ref.mode === 'long' ? g.store < 0 : last(g)) g.done = true; else { g.s++; g.crosses = CROSSES; g.kits = Math.min(KITS, g.kits + 1); }
        return { fields: out, sum: sum, ate: ate };
    }

    // ─── What is kept: one small JSON object, through G9K.save (docs/nghiep-vu/100-ban-luu-toan-cuc.md) ───
    function pack(g) { return { mode: g.ref.mode, n: g.ref.n || 0, seed: g.seed, log: g.log.map(function (e) { return e.slice(); }), plan: [].concat.apply([], g.plan.map(function (q) { return [q.line, q.early ? 1 : 0]; })) }; }
    function setPlan(g, a, from) { if (a.length !== from + PLOTS * 2) return false; for (var p = 0; p < PLOTS; p++) { var id = a[from + p * 2], l = line(g, id); if (id !== -1 && !l) return false; if (l && !l.many) for (var q = 0; q < p; q++) if (g.plan[q].line === id) return false; g.plan[p] = { line: id, early: id !== -1 && a[from + p * 2 + 1] === 1 }; } return true; }
    /** The run made again by the rules from its log. null when anything does not fit. */
    function resume(o, today) {
        if (!o || typeof o !== 'object' || !Array.isArray(o.log) || o.log.length > 900 || !Number.isInteger(o.seed) || o.seed < 0 || o.seed > 4294967295) return null;
        if (o.mode !== 'eight' && o.mode !== 'long' && !(o.mode === 'day' && o.n === today && today > 0)) return null;
        var g = create(o.mode === 'day' ? { mode: 'day', n: today } : { mode: o.mode }, o.seed);
        for (var i = 0; i < o.log.length; i++) {
            var e = o.log[i]; if (!Array.isArray(e) || !e.every(Number.isInteger) || g.done) return null;
            if (e[0] === 1) { if (!cross(g, e[1], e[2])) return null; } else if (e[0] === 2) { if (!readDna(g)) return null; } else if (e[0] === 3) { if (!g.pair || !(e[1] >= -1 && e[1] < BROOD)) return null; keep(g, e[1]); }
            else if (e[0] === 4) { if (g.pair || !setPlan(g, e, 1) || !sow(g)) return null; } else return null;
        }
        if (g.done) return null; if (Array.isArray(o.plan) && o.plan.every(Number.isInteger)) { var was = g.plan.slice(); if (!setPlan(g, o.plan, 0)) g.plan = was; }
        return g;
    }
    function clean(o, notes, today) {
        var k = { v: 1, best: 0, long: 0, far: 0, day: { n: 0, score: 0, got: [] }, met: [], plays: 0, sum: 0, now: null }, whole = function (x, top) { return typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(top, Math.floor(x))) : 0; };
        if (!o || typeof o !== 'object') return k;
        ['best', 'long', 'far', 'plays', 'sum'].forEach(function (f) { k[f] = whole(o[f], 1e9); });
        if (o.day && whole(o.day.n, 1e6)) k.day = { n: whole(o.day.n, 1e6), score: whole(o.day.score, 1e6), got: Array.isArray(o.day.got) ? o.day.got.slice(0, SEASONS).map(function (x) { return whole(x, 1000); }) : [] };
        if (Array.isArray(o.met)) k.met = (notes || o.met).filter(function (id) { return typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id) && o.met.indexOf(id) >= 0; }).slice(0, 60);
        var g = resume(o.now, today === undefined ? o.now && o.now.n : today); if (g) k.now = pack(g); return k;
    }
    /** How far the player has come, a number that only grows. */
    function reached(o) { var k = clean(o); return k.sum + k.met.length * 10; }
    function again(o) { var k = clean(o); k.now = null; k.met = []; k.plays = 0; return k; }
    function label(o) { var g = resume(o && o.now, o && o.now && o.now.n); return g ? { level: g.s + 1, score: g.total, done: false } : { done: true }; }

    var api = { SEGS: SEGS, SEASONS: SEASONS, PLOTS: PLOTS, BROOD: BROOD, KITS: KITS, CROSSES: CROSSES, REST: REST, KEEP: KEEP, FIRST: FIRST, TRAITS: TRAITS, TRAIT: TRAIT, FOUNDERS: FOUNDERS, FOUNDER: FOUNDER, CARDS: CARDS, rng: rng, dayOf: dayOf, pure: pure, has: has, base: base, share: share, brood: brood, weather: weather, now: now, factor: factor, crop: crop, tests: tests, create: create, line: line, last: last, need: need, cross: cross, readDna: readDna, keep: keep, put: put, sow: sow, pack: pack, resume: resume, clean: clean, reached: reached, again: again, label: label };
    if (node) module.exports = api; else root.RiceBreeder = api;
})(this);
