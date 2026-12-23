/** Đoàn Tàu Thời Gian · rules without a screen: order, places, points, trips (docs/nghiep-vu/110-doan-tau-thoi-gian.md). Game9K's own code. */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, D = node ? require('./facts.js') : root.TrainFacts, F = D.FACTS;
    var FULL = 8, KEEP = 2, LIVES = 3, DAY = 86400000, VN = 7 * 3600000; // wagons a train holds, wagons that stay for the next leg

    /** Trips by hand, wide gaps first. The first wagon of a list already stands on the rails. */
    var LEVELS = {
        sci: ['airplane paper gravity moon-landing battery', 'telephone printing balloon black-hole penicillin copernicus', 'first-railway jupiter-moons x-ray dna vaccine paper', 'watt-engine periodic-table gravity airplane printing moon-landing telephone', 'battery copernicus balloon x-ray penicillin first-railway jupiter-moons', 'periodic-table vaccine watt-engine telephone battery black-hole balloon dna'],
        world: ['eiffel-tower great-pyramid forbidden-city first-world-cup colosseum', 'columbus ancient-olympics everest us-independence magna-carta qin-unification', 'modern-olympics colosseum united-nations around-the-world great-pyramid french-revolution', 'magna-carta women-vote asean qin-unification columbus first-world-cup child-rights', 'us-independence modern-olympics forbidden-city everest ancient-olympics eiffel-tower around-the-world', 'women-vote united-nations french-revolution modern-olympics child-rights eiffel-tower everest asean'],
        vn: ['thang-long trung-sisters independence ho-citadel vinasat', 'long-bien-bridge van-xuan bach-dang-1288 reunification ngoc-hoi temple-of-literature', 'le-loi bach-dang-938 saigon-my-tho pham-tuan trung-sisters dien-bien-phu', 'doctoral-steles thang-long long-bien-bridge hue-heritage bach-dang-1288 van-xuan independence', 'temple-of-literature ho-citadel ngoc-hoi bach-dang-938 dien-bien-phu doctoral-steles saigon-my-tho', 'reunification le-loi vinasat ho-citadel independence pham-tuan doctoral-steles hue-heritage'],
    };
    D.ROUTES.forEach(function (r) { LEVELS[r] = LEVELS[r].map(function (s) { return s.split(' '); }); });

    function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function dayOf(ms) { return Math.floor((ms + VN) / DAY); }
    /** May the wagon go before train[i]? Wagons of one year may stand either way round. */
    function fits(train, id, i) { var y = F[id].y; return (i === 0 || F[train[i - 1]].y <= y) && (i === train.length || y <= F[train[i]].y); }
    function placesOf(train, id) { var out = []; for (var i = 0; i <= train.length; i++) if (fits(train, id, i)) out.push(i); return out; }
    /** Years to the closest wagon of the train: the smaller, the harder. */
    function near(train, id) { return train.reduce(function (n, t) { return Math.min(n, Math.abs(F[t].y - F[id].y)); }, 1e6); }
    /** The next wagon from the pool: hard 0 takes one far from the others in time, hard 1 one close to them. */
    function pick(train, pool, hard, rand) {
        var list = pool.slice().sort(function (a, b) { return near(train, b) - near(train, a) || (a < b ? -1 : 1); }), span = Math.max(1, Math.ceil(list.length * 0.34)), from = Math.round((list.length - span) * Math.max(0, Math.min(1, hard)));
        return list[Math.min(list.length - 1, from + Math.floor(rand() * span))];
    }
    function sorted(ids) { return ids.slice().sort(function (a, b) { return F[a].y - F[b].y; }); }

    /** The trip of the day: the same eight wagons in the same order for everybody, at least two from each route, no two of one year. */
    function dayDeck(n) {
        var rand = rng(n * 7919 + 17), have = [], left = { sci: 2, world: 2, vn: 2 };
        while (have.length < FULL) {
            var must = D.ROUTES.filter(function (r) { return left[r] > 0; });
            var pool = D.IDS.filter(function (id) { return have.indexOf(id) < 0 && (!must.length || must.indexOf(F[id].route) >= 0) && have.every(function (h) { return F[h].y !== F[id].y; }); });
            var id = have.length ? pick(have, pool, have.length / FULL, rand) : pool[Math.floor(rand() * pool.length)]; have.push(id); left[F[id].route]--;
        }
        return have;
    }

    /** mode: level (route, n) | day (n) | long | two */
    function create(ref, seed) {
        var g = { ref: ref, rand: rng(seed === undefined ? 1 : seed), train: [], queue: [], pool: [], cur: null, marks: [], score: 0, row: 0, best: 0, lives: LIVES, hints: 0, hinted: false, leg: 1, turn: 0, right: [0, 0], done: false };
        if (ref.mode === 'level') g.queue = LEVELS[ref.route][ref.n].slice();
        else if (ref.mode === 'day') g.queue = dayDeck(ref.n);
        else { g.pool = D.IDS.slice(); g.total = ref.mode === 'two' ? 12 : 0; for (var i = 0; i < KEEP; i++) g.train = sorted(g.train.concat(take(g, 0))); }
        if (g.queue.length) { g.train = [g.queue.shift()]; g.total = g.queue.length; }
        next(g);
        return g;
    }
    function take(g, hard) { var id = g.train.length ? pick(g.train, g.pool, hard, g.rand) : g.pool[Math.floor(g.rand() * g.pool.length)]; g.pool.splice(g.pool.indexOf(id), 1); return id; }
    function hardness(g) { return g.ref.mode === 'two' ? 0.35 : Math.min(1, 0.12 * (g.leg - 1) + 0.05 * (g.train.length - KEEP)); }
    function next(g) {
        g.hinted = false; g.cur = null;
        if (g.ref.mode === 'long' ? g.lives <= 0 || !g.pool.length : g.marks.length >= g.total) { g.done = true; return; }
        g.cur = g.queue.length ? g.queue.shift() : take(g, hardness(g));
    }
    /** Puts the waiting wagon before train[i]. Wrong or right it ends up where it belongs; says what happened. */
    function place(g, i) {
        if (g.done || !g.cur) return null;
        var id = g.cur, ok = fits(g.train, id, i), can = placesOf(g.train, id), at = ok ? i : can.reduce(function (a, b) { return Math.abs(b - i) < Math.abs(a - i) ? b : a; }), pts = 0;
        if (ok) { g.row++; g.best = Math.max(g.best, g.row); pts = g.hinted ? 50 : 100 + 20 * Math.min(5, g.row - 1); g.right[g.turn]++; } else { g.row = 0; if (g.ref.mode === 'long') g.lives--; }
        g.score += pts; g.marks.push(ok); g.train.splice(at, 0, id); if (g.ref.mode === 'two') g.turn = 1 - g.turn;
        next(g);
        return { id: id, ok: ok, tried: i, at: at, points: pts, early: i < at };
    }
    /** A full train goes off; two wagons far apart stay for the next leg, and a lantern is lit again. */
    function full(g) { return !g.done && (g.ref.mode === 'long' || g.ref.mode === 'two') && g.train.length >= FULL; }
    function depart(g) {
        var a = Math.floor(g.rand() * 3), b = g.train.length - 1 - Math.floor(g.rand() * 3); g.train = [g.train[a], g.train[b]]; g.leg++;
        if (g.ref.mode === 'long') g.lives = Math.min(LIVES, g.lives + 1);
        return g.train;
    }
    /** Chip crosses out about half of the wrong places. */
    function hint(g) {
        if (g.done || g.hinted || !g.cur) return []; g.hinted = true; g.hints++;
        var can = placesOf(g.train, g.cur), wrong = []; for (var i = 0; i <= g.train.length; i++) if (can.indexOf(i) < 0) wrong.push(i);
        wrong.sort(function (a, b) { return Math.abs(b - can[0]) - Math.abs(a - can[0]); }); return wrong.slice(0, Math.ceil(wrong.length / 2));
    }
    function hits(g) { return g.marks.filter(Boolean).length; }
    function stars(g) { var miss = g.marks.length - hits(g); return miss === 0 && !g.hints ? 3 : miss + g.hints <= 2 ? 2 : 1; }

    var api = { FULL: FULL, KEEP: KEEP, LIVES: LIVES, LEVELS: LEVELS, rng: rng, dayOf: dayOf, fits: fits, placesOf: placesOf, near: near, pick: pick, sorted: sorted, dayDeck: dayDeck, create: create, place: place, full: full, depart: depart, hint: hint, hits: hits, stars: stars };
    if (node) module.exports = api; else root.TrainCore = api;
})(this);
