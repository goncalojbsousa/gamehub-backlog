/**
 * Chip Thám Tử Qua Sông · rules, solver, daily puzzle, puzzle codes (docs/nghiep-vu/92-river-detective.md).
 * Game9K's own code. Runs in the page and in Node; no network, no clock ticking.
 *
 * A puzzle: { kind, who: [{ a: animal, v: kg or minutes }], cap, clash: [[i, j]] }
 *   kg     anybody can row; the kilograms aboard stay within cap
 *   guard  only Chip rows, taking at most cap others; a clashing pair is never left without Chip
 *   lamp   at most two on the bridge, always with the lamp; a crossing takes the slower one's minutes
 * Where everybody is = a bit mask of who has reached the far bank, and the side the boat (or the lamp) is on.
 */
(function (root) {
    'use strict';
    var SEATS = 4;

    function load(p, mask) { var n = 0; p.who.forEach(function (w, i) { if (mask >> i & 1) n += p.kind === 'kg' ? w.v : 1; }); return n; }
    function clashOn(p, mask) { for (var i = 0; i < (p.clash || []).length; i++) { var c = p.clash[i]; if (mask >> c[0] & 1 && mask >> c[1] & 1) return c; } return null; }
    /** Why this group cannot leave now; null when it can. */
    function refuse(p, far, side, mask) {
        var all = (1 << p.who.length) - 1, here = side ? far : all & ~far;
        if (mask & ~here) return { why: 'away' };
        if (!mask && p.kind !== 'guard') return { why: 'empty' };
        if (load(p, mask) > p.cap) return { why: 'heavy' };
        if (p.kind === 'guard') { var c = clashOn(p, here & ~mask); if (c) return { why: 'clash', pair: c }; }
        return null;
    }
    function cost(p, mask) { if (p.kind !== 'lamp') return 1; var m = 0; p.who.forEach(function (w, i) { if (mask >> i & 1) m = Math.max(m, w.v); }); return m; }
    function moves(p, far, side) { var out = [], all = (1 << p.who.length) - 1; for (var m = 0; m <= all; m++) if (!refuse(p, far, side, m)) out.push(m); return out; }

    /**
     * The shortest way across, from any position: spread out from the start, always the cheapest position
     * next, until everybody is over. With one trip = 1 this is breadth-first search; with minutes, Dijkstra's.
     * Returns null when there is no way. layers[n] = positions first reached after n trips.
     */
    function solve(p, far, side) {
        var all = (1 << p.who.length) - 1, start = (far || 0) * 2 + (side || 0), goal = all * 2 + 1, best = {}, from = {}, done = {}, queue = [start], layers = [], seen = 0;
        best[start] = 0; from[start] = null;
        while (queue.length) {
            var k = 0; for (var i = 1; i < queue.length; i++) if (best[queue[i]] < best[queue[k]]) k = i;
            var at = queue.splice(k, 1)[0]; if (done[at]) continue; done[at] = true; seen++;
            if (p.kind !== 'lamp') layers[best[at]] = (layers[best[at]] || 0) + 1;
            if (at === goal) break;
            var f = at >> 1, s = at & 1;
            moves(p, f, s).forEach(function (m) { var to = (f ^ m) * 2 + (1 - s), c = best[at] + cost(p, m); if (best[to] === undefined || c < best[to]) { best[to] = c; from[to] = { at: at, m: m }; queue.push(to); } });
        }
        if (best[goal] === undefined || !done[goal]) return null;
        var path = []; for (var q = goal; from[q]; q = from[q].at) path.unshift(from[q].m);
        return { cost: best[goal], path: path, seen: seen, layers: layers };
    }

    // ─── One game ───
    function create(p) { var a = solve(p); return { p: p, far: 0, side: 0, aboard: 0, cost: 0, trips: 0, hints: 0, log: [], best: a.cost, bestTrips: a.path.length, answer: a, done: false }; }
    /** On or off the boat. Answers false when that one stands on the other bank or there is no seat. */
    function toggle(s, i) {
        if (s.done) return false; var bit = 1 << i;
        if (s.aboard & bit) { s.aboard &= ~bit; return true; }
        if ((s.far >> i & 1) !== s.side) return false;
        var n = 0; for (var k = 0; k < s.p.who.length; k++) n += s.aboard >> k & 1;
        if (n >= (s.p.kind === 'kg' ? SEATS : s.p.cap)) return false;
        s.aboard |= bit; return true;
    }
    function row(s) {
        if (s.done) return { why: 'done' };
        var no = refuse(s.p, s.far, s.side, s.aboard); if (no) return no;
        s.log.push([s.far, s.side, s.cost, s.aboard]); s.cost += cost(s.p, s.aboard); s.trips++; s.far ^= s.aboard; s.side = 1 - s.side; s.aboard = 0;
        s.done = s.side === 1 && s.far === (1 << s.p.who.length) - 1; return null;
    }
    function undo(s) { if (s.aboard) { s.aboard = 0; return true; } var b = s.log.pop(); if (!b || s.done) return false; s.far = b[0]; s.side = b[1]; s.cost = b[2]; s.trips--; return true; }
    function restart(s) { s.far = s.side = s.aboard = s.cost = s.trips = 0; s.log = []; s.done = false; }
    function hint(s) { var a = solve(s.p, s.far, s.side); s.hints++; return a.path[0]; }
    /** 3 for the shortest way without help, 2 for close to it, 1 for getting everybody across. */
    function stars(s) { var over = s.cost - s.best; return over === 0 && !s.hints ? 3 : over <= (s.p.kind === 'lamp' ? Math.ceil(s.best * 0.2) : 2) ? 2 : 1; }
    /**
     * The number sent to Game9K, HIGHER IS BETTER: 100 for each trip of the shortest way (a longer puzzle is worth
     * more), less 40 for each trip too many (10 for each minute on the bridge) and 30 for each hint.
     * Within one puzzle fewer trips always give more points.
     */
    function points(s) { return Math.max(10, s.bestTrips * 100 - (s.cost - s.best) * (s.p.kind === 'lamp' ? 10 : 40) - s.hints * 30); }

    // ─── Puzzles ───
    /** Kilograms a grown animal of that kind can weigh; sources: docs/nghiep-vu/92b-river-detective-sources.md */
    var KG = { panda: [80, 120], bear: [65, 110], boar: [50, 90], deer: [40, 80], capybara: [35, 65], goat: [25, 60], wolf: [30, 50], beaver: [15, 30], porcupine: [10, 20], otter: [5, 10], monkey: [5, 10] };
    /** Who cannot be trusted alone with whom. */
    var CLASH = [['wolf', 'goat'], ['wolf', 'rabbit'], ['wolf', 'duck'], ['goat', 'cabbage'], ['goat', 'corn'], ['rabbit', 'cabbage'], ['rabbit', 'carrot'], ['duck', 'corn'], ['bear', 'honey'], ['monkey', 'corn'], ['monkey', 'honey']];
    function kg(cap, list) { return { kind: 'kg', cap: cap, who: list }; }
    function many(text) { return text.split(' ').map(function (t) { var q = t.split(':'); return { a: q[0], v: +q[1] || 0 }; }); }
    function guard(cap, names) { var who = many(names), clash = []; who.forEach(function (x, i) { who.forEach(function (y, j) { if (i !== j && CLASH.some(function (c) { return c[0] === x.a && c[1] === y.a; })) clash.push([i, j]); }); }); return { kind: 'guard', cap: cap, who: who, clash: clash }; }
    function lamp(list) { return { kind: 'lamp', cap: 2, who: many(list) }; }
    var LEVELS = {
        kg: [
            [10, 'mother:7 sister:5 brother:3'], [10, 'mother:8 sister:5 brother:4'], [10, 'father:9 mother:7 sister:6 brother:3'], [10, 'father:10 mother:10 sister:5 brother:5'],
            [55, 'wolf:45 beaver:30 porcupine:20'], [95, 'bear:85 boar:65 capybara:60 goat:30'], [65, 'capybara:55 boar:50 wolf:45 beaver:20 monkey:10'], [70, 'boar:65 deer:45 capybara:40 wolf:35 beaver:25'],
            [65, 'boar:65 goat:60 wolf:40 porcupine:20 monkey:10'], [105, 'panda:105 bear:100 boar:65 wolf:30 beaver:20 porcupine:15'], [105, 'panda:105 bear:80 deer:75 capybara:50 wolf:40 beaver:30'], [75, 'boar:75 bear:70 deer:60 capybara:55 wolf:35 beaver:30'],
        ].map(function (l) { return kg(l[0], many(l[1])); }),
        guard: [[1, 'goat cabbage'], [1, 'wolf goat cabbage'], [1, 'goat rabbit carrot duck'], [2, 'goat duck corn monkey'], [2, 'wolf goat rabbit carrot corn'], [1, 'wolf rabbit cabbage corn'], [2, 'wolf rabbit cabbage carrot duck corn'], [1, 'wolf goat carrot duck bear monkey']].map(function (l) { return guard(l[0], l[1]); }),
        lamp: ['rabbit:1 goat:3 beaver:4', 'rabbit:1 wolf:2 boar:4 tortoise:9', 'deer:1 bear:4 duck:5 porcupine:7', 'deer:2 goat:3 beaver:6 tortoise:9', 'rabbit:1 deer:2 duck:5 porcupine:7 tortoise:9', 'rabbit:1 monkey:3 boar:4 panda:8 tortoise:9', 'rabbit:1 goat:3 bear:5 porcupine:7 panda:9 tortoise:12', 'deer:1 wolf:2 duck:5 beaver:6 panda:9 tortoise:10'].map(lamp),
    };

    function rng(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    /** The same number always gives the same puzzle, and one that can be solved, in 7 to 13 trips. */
    function make(seed) {
        var r = rng(seed * 7919 + 13), names = Object.keys(KG);
        for (var t = 0; t < 600; t++) {
            var n = r() < 0.55 ? 5 : 6, pool = names.slice(), who = [];
            while (who.length < n) { var a = pool.splice(Math.floor(r() * pool.length), 1)[0], k = KG[a], v = k[0] + 5 * Math.floor(r() * ((k[1] - k[0]) / 5 + 1)); who.push({ a: a, v: v }); }
            who.sort(function (x, y) { return y.v - x.v; });
            if (who.some(function (w, i) { return i && w.v === who[i - 1].v; })) continue;
            var cap = who[0].v + 5 * Math.floor(r() * 3), p = kg(cap, who), light = who.slice(-SEATS - 1).reduce(function (m, w) { return m + w.v; }, 0);
            if (light <= cap) continue; // five could sit in a boat with four seats
            var s = solve(p); if (s && s.cost >= 7 && s.cost <= 13) return p;
        }
        return kg(80, many('panda:80 capybara:50 goat:35 beaver:30 porcupine:15'));
    }
    /** Days are counted in Vietnam time, so everybody has the same puzzle on the same day. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }

    // ─── Codes: a puzzle and how well a friend did, in seven letters ───
    var ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', TYPES = ['kg', 'guard', 'lamp', 'day', 'free'];
    function check(t) { var n = 7; for (var i = 0; i < t.length; i++) n = (n * 5 + ABC.indexOf(t[i]) + 1) % ABC.length; return ABC[n]; }
    function encode(ref, result) { var n = (ref.n * 5 + TYPES.indexOf(ref.type)) * 100 + Math.min(99, result || 0), t = ''; for (var i = 0; i < 6; i++) { t = ABC[n % ABC.length] + t; n = Math.floor(n / ABC.length); } return t + check(t); }
    function decode(text) {
        var t = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); if (t.length !== 7 || check(t.slice(0, 6)) !== t[6]) return null;
        var n = 0; for (var i = 0; i < 6; i++) { var d = ABC.indexOf(t[i]); if (d < 0) return null; n = n * ABC.length + d; }
        var result = n % 100, rest = Math.floor(n / 100), ref = { type: TYPES[rest % 5], n: Math.floor(rest / 5) };
        return puzzle(ref) ? { ref: ref, result: result } : null;
    }
    var FREE = 1e6;
    function puzzle(ref) { if (LEVELS[ref.type]) return LEVELS[ref.type][ref.n] || null; if (ref.type === 'day') return ref.n < FREE ? make(ref.n) : null; return ref.type === 'free' && ref.n < FREE ? make(ref.n + FREE) : null; }

    /** How far a save is, for G9K.save(): stars held. */
    var MOST = 0; Object.keys(LEVELS).forEach(function (k) { MOST += LEVELS[k].length * 3; });
    function reached(kept) { var n = 0; Object.keys(LEVELS).forEach(function (k) { LEVELS[k].forEach(function (_, i) { n += Math.max(0, Math.min(3, (kept.stars && kept.stars[k] && kept.stars[k][i]) | 0)); }); }); return n; }
    /** For "Đang chơi dở" on Game9K: the next case to solve. */
    function label(kept) { var all = 0, got = 0; Object.keys(LEVELS).forEach(function (k) { LEVELS[k].forEach(function (_, i) { all++; if (kept.stars && kept.stars[k] && kept.stars[k][i] > 0) got++; }); }); return { level: Math.min(all, got + 1), done: !kept.now && (!got || got === all) }; }
    /** The saved case with its crossings made again by the rules, or null when anything does not fit. */
    function resume(now) {
        if (!now || typeof now.type !== 'string' || !(now.n >= 0) || !Array.isArray(now.log) || now.log.length > 500) return null;
        var p = puzzle({ type: now.type, n: now.n | 0 }), s; if (!p) return null; s = create(p);
        for (var i = 0; i < now.log.length; i++) { for (var k = 0; k < p.who.length; k++) if (now.log[i] >> k & 1 && !toggle(s, k)) return null; if (row(s)) return null; }
        s.hints = Math.max(0, now.hints | 0); return s.done ? null : s;
    }

    var api = { MOST: MOST, reached: reached, label: label, resume: resume, SEATS: SEATS, KG: KG, CLASH: CLASH, LEVELS: LEVELS, FREE: FREE, load: load, refuse: refuse, moves: moves, solve: solve, create: create, toggle: toggle, row: row, undo: undo, restart: restart, hint: hint, stars: stars, points: points, make: make, dayOf: dayOf, encode: encode, decode: decode, puzzle: puzzle, guard: guard, lamp: lamp, weigh: function (cap, list) { return kg(cap, many(list)); } };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RiverCore = api;
})(this);
