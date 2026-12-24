/** Rules of "Chip tập gọi tên gia phả 18 đời": questions, score, save. No screen here. docs/nghiep-vu/119-chip-family-tree-18.md */
(function (root) {
    'use strict';
    var D = typeof module === 'object' && module.exports ? require('./generations.js') : root.FamilyGens;
    var LAMPS = 3, TREE = 6, TOP = 48; // wrong answers in a climb, right ones that fill a tree, questions in a climb
    /** Each stage: the steps of the tree it shows, and its questions as [kind, step, form]. */
    var STAGES = [
        { lo: -4, hi: 4, list: [['place', 1, 'day'], ['place', -1, 'day'], ['place', 2, 'day'], ['place', -2, 'day'], ['place', 3, 'day'], ['place', -3, 'day'], ['up1', 3, 'day'], ['down1', -3, 'day']] },
        { lo: -4, hi: 5, list: [['place', 3, 'north'], ['place', 3, 'south'], ['place', 4, 'north'], ['place', 4, 'south'], ['up1', 4, 'day'], ['mirror', -3, 'day'], ['place', -4, 'day'], ['mirror', -4, 'day']] },
        { lo: -1, hi: 9, list: [['place', 3, 'hv'], ['place', 4, 'hv'], ['place', 5, 'hv'], ['place', 6, 'hv'], ['place', 7, 'hv'], ['place', 8, 'hv'], ['place', 9, 'hv'], ['up1', 5, 'hv'], ['up1', 8, 'hv']] },
        { lo: -9, hi: 1, list: [['place', -3, 'hv'], ['place', -4, 'hv'], ['place', -5, 'hv'], ['place', -6, 'hv'], ['place', -7, 'hv'], ['place', -8, 'hv'], ['place', -9, 'hv'], ['down1', -5, 'hv'], ['down1', -8, 'hv']] },
        { lo: -9, hi: 9, list: [['place', 3, 'han'], ['place', -3, 'han'], ['place', 5, 'han'], ['place', 9, 'han'], ['place', -8, 'han'], ['place', 8, 'han'], ['up2', 5, 'hv'], ['down2', -6, 'hv'], ['mirror', -5, 'hv']] },
        { lo: -9, hi: 9, list: D.GENS.filter(function (g) { return g.n; }).map(function (g) { return ['place', g.n, 'hv']; }) },
    ];

    function dice(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function mix(list, rand) { list = list.slice(); for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), k = list[i]; list[i] = list[j]; list[j] = k; } return list; }

    /** The name of a step in one form; an everyday name where there is none becomes the old one. */
    function name(n, form) {
        var g = D.of(n);
        if (form === 'han') return g.han;
        if ((form === 'north' || form === 'south') && g[form]) return g[form];
        return form !== 'hv' && g.day && g.day.length ? g.day.join(', ') : g.hv;
    }
    /** Steps from the name in the question to its answer. */
    var FROM = { up1: 1, up2: 2, down1: -1, down2: -2 };
    function ask(kind, n, form, rand) {
        var q = { kind: kind, at: n, form: form };
        if (kind === 'place') { q.name = name(n, form); return q; }
        // mirror: "What are you to X?" X stands as far on the other side.
        var from = kind === 'mirror' ? -n : n - FROM[kind];
        q.name = name(from, form);
        // Chút and chít trade places in some books, so the two are never offered together as everyday words.
        var clash = function (k) { return form !== 'hv' && ((n === -4 && k === -5) || (n === -5 && k === -4)); };
        var near = [n + 1, n - 1, -n, n + 2, n - 2, n + 3, n - 3, n > 0 ? 9 : -9].filter(function (k, i, all) { return k && k !== n && k !== from && Math.abs(k) <= 9 && !clash(k) && all.indexOf(k) === i && (form === 'hv' || (k <= 4 && k >= -4)); });
        q.options = mix([n].concat(mix(near.slice(0, 5), rand).slice(0, 3)), rand);
        q.names = q.options.map(function (k) { return name(k, form); });
        return q;
    }
    function pick(list, rand) { return list[Math.floor(rand() * list.length)]; }
    /** The next question of a climb: everyday words first, then the old names, two steps at once, then characters. */
    function climbAsk(g) {
        var wave = Math.floor(g.done / TREE), r = g.rand, kinds, form, n, tries = 0;
        do {
            kinds = wave < 1 ? ['place', 'up1', 'down1'] : wave < 2 ? ['place', 'place', 'up1', 'down1'] : ['place', 'up1', 'down1', 'up2', 'down2', 'mirror'];
            var kind = pick(kinds, r), far = wave < 1 ? 4 : 9;
            form = wave < 1 ? 'day' : wave > 2 && kind === 'place' && r() < 0.5 ? 'han' : 'hv';
            n = (kind[0] === 'u' ? 1 : kind[0] === 'd' ? -1 : r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * far));
            // The name in the question must be on the tree, on the same side, and never "you".
            if (FROM[kind] && (n - FROM[kind]) * n <= 0) continue;
            if (wave > 0 && Math.abs(n) < 3) continue;
            // The tree of a climb keeps its lit lamps: a name already hanging there is no question.
            if (g.lit.indexOf(n) < 0 && g.recent.indexOf(n) < 0) return ask(kind, n, form, r);
        } while (++tries < 400);
        return ask('place', [3, 4, 5, 6, 7, 8, 9].filter(function (k) { return g.lit.indexOf(k) < 0; })[0], 'hv', r);
    }

    function create(ref, seed) {
        var g = { ref: ref, rand: dice(seed || 1), score: 0, streak: 0, slips: 0, tries: 0, done: 0, hits: 0, lamps: LAMPS, lit: [], recent: [], q: null, over: false };
        if (ref.mode === 'stage') {
            var s = STAGES[ref.n]; g.lo = s.lo; g.hi = s.hi;
            g.list = (ref.n === 0 ? s.list : mix(s.list, g.rand)).map(function (x) { return ask(x[0], x[1], x[2], g.rand); });
            g.total = g.list.length; g.q = g.list[0];
        } else { g.lo = -9; g.hi = 9; g.total = TOP; g.q = climbAsk(g); }
        return g;
    }
    /**
     * The player says step n. In a stage the first slip may be tried again; in a climb a slip costs a lamp.
     * Returns { ok, at, points, again, side: 1 when the name is higher than n, -1 when lower }.
     */
    function answer(g, n) {
        if (g.over || !g.q || g.told) return null;
        var ok = n === g.q.at, r = { ok: ok, at: g.q.at, points: 0, again: false, side: g.q.at > n ? 1 : -1 };
        if (ok) {
            r.points = g.tries ? 40 : 100 + 20 * Math.min(5, g.streak);
            g.streak = g.tries ? 0 : g.streak + 1; g.score += r.points; g.hits++;
            if (g.lit.indexOf(n) < 0) g.lit.push(n);
        } else {
            g.streak = 0; g.slips++;
            if (g.ref.mode === 'climb') g.lamps--;
            else if (!g.tries) { g.tries = 1; r.again = true; return r; }
            // Told the place: the lamp lights up all the same.
            if (g.lit.indexOf(g.q.at) < 0) g.lit.push(g.q.at);
        }
        g.told = true;
        return r;
    }
    /** After the answer was read. Returns 'fresh' when a full tree makes room for a new one. */
    function next(g) {
        if (!g.told) return '';
        g.told = false; g.tries = 0; g.done++; g.recent = g.recent.concat(g.q.at).slice(-3);
        if (g.done >= g.total || g.lamps <= 0) { g.over = true; g.q = null; return ''; }
        if (g.ref.mode === 'stage') { g.q = g.list[g.done]; return ''; }
        var fresh = g.done % TREE === 0;
        if (fresh) g.lit = [];
        g.q = climbAsk(g);
        return fresh ? 'fresh' : '';
    }
    function stars(g) { return g.slips === 0 ? 3 : g.slips <= 2 ? 2 : 1; }

    // ─── The save: stars of the six stages, best climb, names met. Nothing about the player or a real family. ───
    function whole(v, max) { return typeof v === 'number' && isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0; }
    function clean(o) {
        o = o && typeof o === 'object' && !Array.isArray(o) ? o : {};
        var s = Array.isArray(o.stars) ? o.stars : [], met = Array.isArray(o.met) ? o.met : [];
        return { v: 1, stars: STAGES.map(function (x, i) { return whole(s[i], 3); }), best: whole(o.best, 1e5), plays: whole(o.plays, 1e6), met: D.GENS.map(function (g) { return g.n; }).filter(function (n) { return n && met.indexOf(n) >= 0; }) };
    }
    function starsOf(k) { return k.stars.reduce(function (a, b) { return a + b; }, 0); }
    function reached(o) { var k = clean(o); return starsOf(k) * 100 + k.met.length; }
    /** The first stage not done yet; all done: the last one. */
    function stageOf(k) { var i = k.stars.indexOf(0); return i < 0 ? STAGES.length - 1 : i; }
    function open(k, i) { return i <= stageOf(k); }
    function label(o) { var k = clean(o); return { level: stageOf(k) + 1, score: k.best, done: starsOf(k) === 0 || k.stars.indexOf(0) < 0 }; }
    function restart(k) { k = clean(k); return clean({ best: k.best, met: k.met, plays: k.plays }); }

    var api = { LAMPS: LAMPS, TREE: TREE, TOP: TOP, STAGES: STAGES, name: name, ask: ask, create: create, answer: answer, next: next, stars: stars, clean: clean, starsOf: starsOf, reached: reached, stageOf: stageOf, open: open, label: label, restart: restart };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.FamilyCore = api;
})(typeof self === 'object' ? self : this);
