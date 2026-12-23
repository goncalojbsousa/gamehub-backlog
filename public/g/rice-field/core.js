/** Chip Chăm Ruộng Lúa · rules only, no drawing (docs/nghiep-vu/85-rice-field.md). Game9K's own code. */
(function (root) {
    'use strict';
    // One crop of a 120-day variety: vegetative 55 days, reproductive 35, ripening 30.
    var STAGES = [
        { id: 'germ', from: 0, to: 5, need: 320, water: [-2, 1] },
        { id: 'seedling', from: 5, to: 20, need: 5000, water: [1, 4] },
        { id: 'tillering', from: 20, to: 55, need: 1.4e5, water: [-15, 5] },
        { id: 'booting', from: 55, to: 82, need: 2.6e6, water: [2, 5] },
        { id: 'flowering', from: 82, to: 90, need: 1.7e7, water: [2, 5] },
        { id: 'ripening', from: 90, to: 120, need: 1e8, water: [-15, 0] },
    ];
    // Roots, stem and leaves work as a chain: the weakest one sets the pace. Tillers and panicles multiply it.
    var ORGANS = [
        { id: 'leaf', cost: 9, grow: 1.16, chain: true, stage: 0 },
        { id: 'root', cost: 11, grow: 1.16, chain: true, stage: 0 },
        { id: 'stem', cost: 13, grow: 1.16, chain: true, stage: 0 },
        { id: 'tiller', cost: 420, grow: 1.42, add: 0.25, stage: 1 },
        { id: 'panicle', cost: 9e4, grow: 1.5, add: 0.3, stage: 3 },
    ];
    var MILES = [10, 25, 50, 75, 100, 150, 200, 300];
    var HORMONES = [
        { id: 'auxin', cost: 260, stage: 1, organ: 'root', times: 2 },
        { id: 'cytokinin', cost: 5200, stage: 2, organ: 'tiller', times: 2 },
        { id: 'ethylene', cost: 1.8e4, stage: 2, water: 'high' },
        { id: 'gibberellin', cost: 6e4, stage: 2, organ: 'stem', times: 2 },
        { id: 'florigen', cost: 2.4e5, stage: 3, organ: 'panicle', times: 2 },
        { id: 'aba', cost: 1.5e6, stage: 4, water: 'low' },
    ];
    var TOOLS = [
        { id: 'chart', cost: 900 },
        { id: 'tube', cost: 9000 },
        { id: 'azolla', cost: 5e4 },
    ];
    var REGIONS = [
        { id: 'mekong', need: 0, organ: 'leaf' },
        { id: 'red', need: 4, organ: 'root' },
        { id: 'terrace', need: 12, organ: 'stem' },
        { id: 'coast', need: 24, organ: 'leaf' },
    ];
    var TASKS = [
        { id: 'tap', stars: 1, goal: 15 }, { id: 'leaf', stars: 1, goal: 4 }, { id: 'water', stars: 1, goal: 1 },
        { id: 'chain', stars: 2, goal: 6 }, { id: 'lens', stars: 1, goal: 1 }, { id: 'sign', stars: 2, goal: 1 },
        { id: 'hormone', stars: 2, goal: 1 }, { id: 'tiller', stars: 3, goal: 6 }, { id: 'band', stars: 3, goal: 90 },
        { id: 'region', stars: 4, goal: 1 }, { id: 'signs', stars: 3, goal: 3 }, { id: 'flower', stars: 4, goal: 1 },
        { id: 'ripe', stars: 3, goal: 1 },
    ];
    var REGION_GOAL = { mekong: 50, red: 9, terrace: 150, coast: 3 };
    var MAX_STARS = TASKS.reduce(function (n, t) { return n + t.stars; }, 0);
    var HISTORY = ['helmont', 'hales', 'dixon', 'nawaschin', 'photoperiod', 'kurosawa', 'genome', 'florigen'];
    var MINERALS = ['N', 'P', 'K'], EAT = { N: 0.8, P: 0.5, K: 0.62 };
    var LENSES = [{ id: 'hair', stage: 1 }, { id: 'stoma', stage: 1 }, { id: 'vessel', stage: 2 }, { id: 'flower', stage: 4 }];
    var SIGN_AT = 35, MEAL = 55, SEED_BONUS = 0.08, AWAY_CAP = 8 * 3600, AWAY_RATE = 0.5, WATER_LOW = -15, WATER_HIGH = 12, WATER_STEP = 3;
    var SEEN = STAGES.map(function (x) { return 'stage.' + x.id; }).concat(
        ORGANS.map(function (x) { return 'organ.' + x.id; }), HORMONES.map(function (x) { return 'hormone.' + x.id; }),
        MINERALS.map(function (x) { return 'sign.' + x; }), LENSES.map(function (x) { return 'lens.' + x.id; }));

    function by(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; }
    function crop(s, region) {
        s.region = region; s.sugar = 0; s.total = 0; s.time = 0; s.stage = 0; s.level = 0.5;
        s.n = { leaf: 1, root: 3, stem: 3, tiller: 0, panicle: 0 };
        s.h = {}; s.azolla = 0; s.min = { N: 100, P: 88, K: 76 }; s.sign = ''; s.lean = 0;
        s.did = { tap: 0, water: 0, band: 0, lens: 0, signs: {} }; s.task = 0; s.stars = 0;
        return s;
    }
    function fresh() { return crop({ v: 1, seeds: 0, crops: 0, best: 0, bestBy: {}, seen: {}, tools: {} }, 'mekong'); }

    function mile(n) { var k = 1; MILES.forEach(function (m) { if (n >= m) k *= 2; }); return k; }
    function nextMile(n) { for (var i = 0; i < MILES.length; i++) if (n < MILES[i]) return MILES[i]; return 0; }
    function power(s, id) {
        var k = 1;
        HORMONES.forEach(function (h) { if (h.organ === id && s.h[h.id]) k *= h.times; });
        return by(REGIONS, s.region).organ === id ? k * 1.25 : k;
    }
    function cap(s, id) { return s.n[id] * mile(s.n[id]) * power(s, id); }
    /** The chain link that holds the plant back (Liebig's law of the minimum). */
    function weak(s) {
        var a = ['leaf', 'root', 'stem'], w = a[0];
        a.forEach(function (id) { if (cap(s, id) < cap(s, w) - 1e-9) w = id; });
        return w;
    }
    function many(s, id) { return 1 + s.n[id] * by(ORGANS, id).add * power(s, id); }
    function band(s) { return STAGES[s.stage].water; }
    function waterFits(s) {
        var b = band(s);
        return (s.level >= b[0] || !!s.h.aba) && (s.level <= b[1] || !!s.h.ethylene);
    }
    function seedTimes(s) { return 1 + s.seeds * SEED_BONUS; }
    function rate(s) {
        return cap(s, weak(s)) * many(s, 'tiller') * many(s, 'panicle') * (waterFits(s) ? 1.5 : 1) * (s.sign ? 0.7 : 1) * (s.lean > 0 ? 0.9 : 1) * seedTimes(s);
    }
    function cost(s, id) { var o = by(ORGANS, id); return Math.ceil(o.cost * Math.pow(o.grow, s.n[id] - (id === 'root' || id === 'stem' ? 3 : id === 'leaf' ? 1 : 0))); }
    function open(s, id) { return s.stage >= by(ORGANS, id).stage; }
    function rateAfter(s, id) { s.n[id]++; var r = rate(s); s.n[id]--; return r; }
    function see(s, key) { if (s.seen[key]) return false; s.seen[key] = 1; return true; }
    function buy(s, id) {
        var c = cost(s, id);
        if (!open(s, id) || s.sugar < c) return false;
        s.sugar -= c; s.n[id]++; see(s, 'organ.' + id);
        return true;
    }
    function buyHormone(s, id) {
        var h = by(HORMONES, id);
        if (s.h[id] || s.stage < h.stage || s.sugar < h.cost) return false;
        s.sugar -= h.cost; s.h[id] = 1; see(s, 'hormone.' + id);
        return true;
    }
    function hasTool(s, id) { return id === 'azolla' ? !!s.azolla : !!s.tools[id]; }
    function buyTool(s, id) {
        var t = by(TOOLS, id);
        if (hasTool(s, id) || s.sugar < t.cost) return false;
        s.sugar -= t.cost;
        if (id === 'azolla') s.azolla = 1; else s.tools[id] = 1;
        return true;
    }
    function add(s, v) { s.sugar += v; s.total += v; }
    function tap(s) { var v = 1 + rate(s) * 0.4; add(s, v); s.did.tap++; return v; }
    function water(s, dir) {
        s.level = Math.max(WATER_LOW, Math.min(WATER_HIGH, s.level + dir * WATER_STEP));
        s.did.water = 1;
    }
    /** The player reads the leaves and picks a mineral. A wrong pick costs nothing; too much nitrogen makes the plants lean. */
    function feed(s, m) {
        var out = { right: s.sign === m, lean: false, gain: 0 };
        if (out.right) {
            s.sign = ''; s.did.signs[m] = (s.did.signs[m] || 0) + 1; see(s, 'sign.' + m);
            s.min[m] = Math.min(100, s.min[m] + MEAL + 10);
            out.gain = rate(s) * 12; add(s, out.gain);
        } else {
            if (m === 'N' && s.min.N + MEAL > 130) { s.lean = 15; out.lean = true; }
            s.min[m] = Math.min(100, s.min[m] + MEAL);
        }
        return out;
    }
    function lensOpen(s, id) { return s.stage >= by(LENSES, id).stage; }
    function look(s, id) { if (!lensOpen(s, id)) return false; s.did.lens++; return see(s, 'lens.' + id); }

    function signsRead(s) { return Object.keys(s.did.signs).length; }
    function signCount(s) { return MINERALS.reduce(function (n, m) { return n + (s.did.signs[m] || 0); }, 0); }
    function progress(s, i) {
        var id = TASKS[i].id, goal = TASKS[i].goal, have = 0;
        if (id === 'tap' || id === 'water' || id === 'band' || id === 'lens') have = s.did[id];
        else if (id === 'leaf' || id === 'tiller') have = s.n[id];
        else if (id === 'chain') have = Math.min(s.n.leaf, s.n.root, s.n.stem);
        else if (id === 'sign') have = signCount(s);
        else if (id === 'signs') have = signsRead(s);
        else if (id === 'hormone') have = Object.keys(s.h).length;
        else if (id === 'flower') have = s.stage >= 4 ? 1 : 0;
        else if (id === 'ripe') have = ready(s) ? 1 : 0;
        else {
            goal = REGION_GOAL[s.region];
            have = s.region === 'mekong' ? s.n.leaf : s.region === 'red' ? s.n.tiller : s.region === 'terrace' ? s.did.band : Object.keys(s.h).length;
        }
        return { have: Math.min(goal, have), goal: goal, done: have >= goal };
    }
    function tasks(s) {
        var out = [];
        while (s.task < TASKS.length && progress(s, s.task).done) { var t = TASKS[s.task++]; s.stars += t.stars; out.push({ type: 'task', id: t.id, stars: t.stars }); }
        return out;
    }
    function ready(s) { return s.total >= STAGES[5].need; }
    /** How far through the current stage, 0–1; growth is shown on a log scale. */
    function stagePart(s) {
        var lo = s.stage ? STAGES[s.stage - 1].need : 0, hi = STAGES[s.stage].need;
        if (!s.stage) return Math.min(1, s.total / hi);
        return Math.max(0, Math.min(1, Math.log(Math.max(s.total, lo) / lo) / Math.log(hi / lo)));
    }
    function day(s) { var g = STAGES[s.stage]; return Math.floor(g.from + (g.to - g.from) * stagePart(s)); }

    function step(s, dt) {
        var out = [];
        s.time += dt;
        see(s, 'stage.' + STAGES[s.stage].id);
        add(s, rate(s) * dt);
        // Leaves breathe water out, so the field dries slowly.
        s.level = Math.max(WATER_LOW, s.level - 0.085 * dt);
        if (s.tools.tube) {
            var b = band(s);
            if (s.level < b[0] + 0.1) { s.level = Math.min(b[1], b[0] + 2.8); out.push({ type: 'tube' }); }
            else if (s.level > b[1]) s.level = Math.max(b[1], s.level - 1.5 * dt);
        }
        if (waterFits(s) && s.did.water) s.did.band += dt;
        if (s.lean > 0) s.lean = Math.max(0, s.lean - dt);
        // A sprout lives on the seed; from the seedling on, minerals come through the roots.
        if (s.stage > 0 && !ready(s)) MINERALS.forEach(function (m) {
            var eat = EAT[m] * dt * (m === 'N' && s.azolla ? 0.5 : 1);
            s.min[m] = Math.max(s.sign ? SIGN_AT + 1 : 0, s.min[m] - eat);
            if (s.sign === m) s.min[m] = SIGN_AT;
            if (!s.sign && s.min[m] <= SIGN_AT) { s.sign = m; out.push({ type: 'sign', id: m }); }
        });
        while (s.stage < 5 && s.total >= STAGES[s.stage].need) { s.stage++; see(s, 'stage.' + STAGES[s.stage].id); out.push({ type: 'stage', id: STAGES[s.stage].id }); }
        return out.concat(tasks(s));
    }
    function away(s, sec) {
        if (!(sec > 0)) return { seconds: 0, amount: 0, capped: false };
        var t = Math.min(sec, AWAY_CAP), amount = rate(s) * t * AWAY_RATE;
        add(s, amount);
        return { seconds: t, amount: amount, capped: sec > AWAY_CAP };
    }
    function seedsFor(s) { return ready(s) ? 4 + Math.floor(4 * Math.log(s.total / STAGES[5].need) / Math.LN10) : 0; }
    function harvest(s) {
        if (!ready(s)) return null;
        var r = { score: s.stars, seeds: seedsFor(s), region: s.region, record: s.stars > s.best };
        s.seeds += r.seeds; s.crops++; s.best = Math.max(s.best, s.stars); s.bestBy[s.region] = Math.max(s.bestBy[s.region] || 0, s.stars);
        return r;
    }
    function regionOpen(s, id) { return s.seeds >= by(REGIONS, id).need; }
    function seenCount(s) { return SEEN.filter(function (k) { return s.seen[k]; }).length; }
    function historyOpen(s) { return Math.min(HISTORY.length, Math.floor(seenCount(s) / 3)); }

    var api = {
        STAGES: STAGES, ORGANS: ORGANS, HORMONES: HORMONES, TOOLS: TOOLS, REGIONS: REGIONS, TASKS: TASKS, REGION_GOAL: REGION_GOAL, MAX_STARS: MAX_STARS, HISTORY: HISTORY, MINERALS: MINERALS, LENSES: LENSES, SEEN: SEEN,
        SEED_BONUS: SEED_BONUS, AWAY_CAP: AWAY_CAP, AWAY_RATE: AWAY_RATE, WATER_LOW: WATER_LOW, WATER_HIGH: WATER_HIGH, SIGN_AT: SIGN_AT,
        by: by, fresh: fresh, crop: crop, cap: cap, weak: weak, many: many, band: band, waterFits: waterFits, seedTimes: seedTimes, rate: rate, rateAfter: rateAfter, cost: cost, open: open, nextMile: nextMile, buy: buy, buyHormone: buyHormone, hasTool: hasTool, buyTool: buyTool,
        see: see, tap: tap, water: water, feed: feed, lensOpen: lensOpen, look: look, progress: progress, ready: ready, stagePart: stagePart, day: day, step: step, away: away, seedsFor: seedsFor, harvest: harvest, regionOpen: regionOpen, seenCount: seenCount, historyOpen: historyOpen,
    };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.RiceCore = api;
})(typeof window === 'object' ? window : this);
