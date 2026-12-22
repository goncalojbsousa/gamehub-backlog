/** Chip Du Lịch Trong Bụng · the rules, no drawing, runs in Node too (docs/nghiep-vu/86-meal-journey.md). Game9K's own code. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.MealCore = make(); })(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /** Five kinds of pieces. `steps`: how many cuts until the lining can take it in. */
    var KINDS = { starch: { steps: 2 }, protein: { steps: 3 }, fat: { steps: 2 }, fibre: { steps: 1 }, vitamin: { steps: 0 } };
    var KIND_IDS = Object.keys(KINDS);
    /** The way down, in game seconds (true order and true contrasts, not true times: see the notebook). */
    var ZONES = [['mouth', 2], ['gullet', 1.8], ['stomach', 6.2], ['duodenum', 5.6], ['small', 9.4], ['large', 7]];
    var TRIP = ZONES.reduce(function (n, z) { return n + z[1]; }, 0), at = 0, SPAN = {};
    ZONES.forEach(function (z) { SPAN[z[0]] = [at / TRIP, (at + z[1]) / TRIP]; at += z[1]; });
    /**
     * Ten helpers. v: nutrients added to a piece per level, cost: first price, dose: has a dropper.
     * jobs: [kind, step before, step after, zones].
     */
    var HELPERS = [
        { id: 'amylase', v: 1, cost: 12, dose: 1, jobs: [['starch', 0, 1, ['mouth', 'duodenum']]] },
        { id: 'teeth', v: 0.5, cost: 18, jobs: [] },
        { id: 'brush', v: 1, cost: 30, jobs: [['starch', 1, 2, ['small']], ['protein', 2, 3, ['small']]] },
        { id: 'villi', v: 1, cost: 22, jobs: [] },
        { id: 'pepsin', v: 9, cost: 130, dose: 1, jobs: [['protein', 0, 1, ['stomach']]] },
        { id: 'trypsin', v: 26, cost: 700, dose: 1, jobs: [['protein', 1, 2, ['duodenum']], ['protein', 0, 2, ['duodenum']]] },
        { id: 'bile', v: 90, cost: 3000, dose: 1, jobs: [['fat', 0, 1, ['duodenum']]] },
        { id: 'lipase', v: 150, cost: 7000, dose: 1, jobs: [['fat', 1, 2, ['duodenum', 'small']]] },
        { id: 'bacteria', v: 1500, cost: 55000, jobs: [['fibre', 0, 1, ['large']], ['starch', 0, 2, ['large']], ['starch', 1, 2, ['large']]] },
        { id: 'muscle', v: 1200, cost: 300000, jobs: [] },
    ];
    var BY = {}; HELPERS.forEach(function (h) { BY[h.id] = h; });
    var DOSES = HELPERS.filter(function (h) { return h.dose; }).map(function (h) { return h.id; });
    var GROW = 1.145, MILES = [10, 25, 50, 100, 150, 200, 300], DOSE_WAIT = 2.6, DOSE_MAX = 4, DOSE_BONUS = 2;
    var AWAY_RATE = 0.5, AWAY_CAP = 8 * 3600, RECIPE_BONUS = 0.1, BALANCE = [1, 1, 1.1, 1.2, 1.3, 1.5], RECENT = 30, ENOUGH = 2;
    /** The auto chopsticks: seconds between two bites, and their prices. */
    var STICKS = { every: [0, 6, 4.4, 3.3, 2.5, 1.9], cost: [45, 1500, 60000, 3e6, 2e8] };
    var s4 = function (t) { return t.split('').map(function (c) { return { s: 'starch', p: 'protein', f: 'fat', x: 'fibre', v: 'vitamin' }[c]; }); };
    /** Five meals, four dishes each. The four letters say what the dish is mostly made of; they are not weights. */
    var MEALS = [
        { id: 'home', need: 0, dishes: [['rice', s4('sssp')], ['fish', s4('ppfp')], ['greens', s4('xvxv')], ['peanut', s4('fpfx')]], task: { kinds: ['protein'], each: 30 } },
        { id: 'pho', need: 3, dishes: [['noodle', s4('ssss')], ['chicken', s4('ppfp')], ['herbs', s4('xvxv')], ['broth', s4('vfvf')]], task: { kinds: ['starch'], each: 60 } },
        { id: 'bread', need: 7, dishes: [['baguette', s4('sssp')], ['egg', s4('pfpf')], ['carrot', s4('xvxv')], ['avocado', s4('fxfv')]], task: { kinds: ['fat'], each: 45 } },
        { id: 'sticky', need: 13, dishes: [['stickyrice', s4('ssss')], ['mungbean', s4('spxp')], ['sesame', s4('fpfx')], ['orange', s4('vxvx')]], task: { kinds: ['fibre'], each: 45 } },
        { id: 'tet', need: 21, dishes: [['chungcake', s4('sspf')], ['giolua', s4('ppfp')], ['bamboo', s4('xvxv')], ['nem', s4('fpsf')]], task: { kinds: KIND_IDS, each: 25 } },
    ];
    function meal(id) { return MEALS.filter(function (m) { return m.id === id; })[0] || MEALS[0]; }
    function dish(s, id) { return meal(s.meal).dishes.filter(function (d) { return d[0] === id; })[0]; }

    /** One task at a time; 30 stars in all, the only thing that goes on the score board. */
    var TASKS = [
        { id: 'bites', stars: 1, of: 5 }, { id: 'absorb', stars: 1, of: 10 }, { id: 'amylase', stars: 1, of: 5 },
        { id: 'pepsin', stars: 2, of: 8 }, { id: 'right', stars: 2, of: 8 }, { id: 'sticks', stars: 1, of: 1 },
        { id: 'fat', stars: 3, of: 8 }, { id: 'stretch', stars: 1, of: 1 }, { id: 'fibre', stars: 3, of: 10 },
        { id: 'balance', stars: 3, of: 45 }, { id: 'awake', stars: 4, of: 10 }, { id: 'meal', stars: 4, of: 0 }, { id: 'skilled', stars: 4, of: 8 },
    ];
    var MAX_STARS = TASKS.reduce(function (n, t) { return n + t.stars; }, 0);
    /** Three things to see of each helper, kept for ever in the notebook. */
    var SEE = { work: 60, grow: 25 }, SEEN_TOTAL = HELPERS.length * 3;
    /** History opens with what was seen. */
    var HISTORY = [[1833, 4], [1836, 9], [1849, 14], [1899, 20], [1902, 26]].map(function (h) { return { year: h[0], need: h[1] }; });

    function zero(ids, v) { var o = {}; ids.forEach(function (k) { o[k] = v || 0; }); return o; }
    var IDS = HELPERS.map(function (h) { return h.id; });
    function clean(s) { // what every meal starts with
        s.food = 0; s.total = 0; s.time = 0; s.n = zero(IDS); ['teeth', 'amylase', 'brush', 'villi'].forEach(function (k) { s.n[k] = 1; });
        s.stars = 0; s.task = 0; s.sticks = 0; s.biteIn = 0; s.turn = 0; s.pieces = []; s.recent = []; s.next = 1; s.pay = 0;
        s.wait = zero(DOSES); s.busy = zero(IDS); s.did = { bites: 0, absorbed: 0, right: 0, balance: 0, stretch: 0, pepsin: 0 }; s.got = zero(KIND_IDS);
        // A bite from a moment ago is already on its way, so the first tap is not followed by a long wait.
        [['starch', 1, 0.02], ['vitamin', 0, 0.05], ['starch', 1, 0.1], ['starch', 0, -0.16], ['vitamin', 0, -0.2]].forEach(function (x, i) { s.pieces.push({ id: s.next++, k: x[0], step: x[1], u: SPAN.small[0] + x[2], lane: i % 3 - 1, val: 1, from: '' }); });
        return s;
    }
    function fresh() { return clean({ v: 1, meal: 'home', recipes: 0, meals: 0, best: 0, bestBy: {}, worked: zero(IDS), seen: zero(IDS), grown: zero(IDS), labs: {} }); }

    // ─── Money: nutrients ────────────────────────────────────────────────────
    function value(id, n) { var m = 1; MILES.forEach(function (x) { if (n >= x) m *= 2; }); return BY[id].v * n * m; }
    function nextMile(n) { for (var i = 0; i < MILES.length; i++) if (n < MILES[i]) return MILES[i]; return 0; }
    function cost(s, id, k) { var c = BY[id].cost, n = s.n[id] - (BY[id].cost < 100 && id !== 'pepsin' ? 1 : 0); return Math.ceil(c * Math.pow(GROW, n) * (Math.pow(GROW, k || 1) - 1) / (GROW - 1)); }
    function maxBuy(s, id) { var k = 0; while (k < 200 && cost(s, id, k + 1) <= s.food) k++; return k; }
    function buy(s, id, k) { var c = cost(s, id, k); if (c > s.food) return false; s.food -= c; s.n[id] += k; look(s); return true; }
    function sticksCost(s) { return s.sticks < STICKS.cost.length ? STICKS.cost[s.sticks] : null; }
    function buySticks(s) { var c = sticksCost(s); if (c === null || c > s.food) return false; s.food -= c; s.sticks++; s.biteIn = Math.min(s.biteIn, STICKS.every[s.sticks]); return true; }
    function shared(s) { return value('teeth', s.n.teeth) + value('villi', s.n.villi) + value('muscle', s.n.muscle); }
    function lift(s) { return 1 + RECIPE_BONUS * s.recipes; }
    function variety(s) { var c = zero(KIND_IDS), k = 0; s.recent.forEach(function (x) { c[x]++; }); KIND_IDS.forEach(function (x) { if (c[x] >= ENOUGH) k++; }); return k; }
    function counts(s) { var c = zero(KIND_IDS); s.recent.forEach(function (x) { c[x]++; }); return c; }
    function balance(s) { return BALANCE[variety(s)]; }
    /** Kinds the awake helpers can finish: what a full plate is worth, for the price cards and for time away. */
    function worth(s, kind) {
        var n = s.n, base = shared(s);
        if (kind === 'vitamin') return base;
        if (kind === 'starch') return base + value('amylase', n.amylase) + value('brush', n.brush);
        if (kind === 'protein') return n.trypsin ? base + value('pepsin', n.pepsin) + value('trypsin', n.trypsin) + value('brush', n.brush) : 0;
        if (kind === 'fat') return n.bile && n.lipase ? base + value('bile', n.bile) + value('lipase', n.lipase) : 0;
        return n.bacteria ? base + value('bacteria', n.bacteria) : 0;
    }
    function biteWorth(s) { var sum = 0, d = meal(s.meal).dishes; d.forEach(function (x) { x[1].forEach(function (k) { sum += worth(s, k); }); }); return sum / d.length * lift(s) * balance(s); }
    function rate(s) { return s.sticks ? biteWorth(s) / STICKS.every[s.sticks] : 0; }

    // ─── Eating ──────────────────────────────────────────────────────────────
    function speed(s) { return Math.min(2, 1 + 0.02 * s.n.muscle); }
    function room(s) { return Math.min(56, 36 + 4 * Math.floor(s.n.muscle / 5)); }
    /** Why no bite right now: 'mouth' is still chewing, or the way is 'full'. */
    function blocked(s) {
        if (s.pieces.length + 4 > room(s)) return 'full';
        return s.pieces.filter(function (p) { return p.u < SPAN.mouth[1]; }).length > 7 ? 'mouth' : '';
    }
    function bite(s, id, auto) {
        var d = dish(s, id); if (!d || blocked(s)) return null;
        var made = d[1].map(function (k, i) { return { id: s.next++, k: k, step: 0, u: -0.012 * i, lane: ((i * 5 + s.next) % 7) / 3 - 1, val: value('teeth', s.n.teeth), from: id }; });
        made.forEach(function (p) { s.pieces.push(p); }); s.worked.teeth += 4; if (!auto) s.did.bites++; look(s);
        return made;
    }
    function zoneOf(u) { for (var i = 0; i < ZONES.length; i++) if (u < SPAN[ZONES[i][0]][1]) return ZONES[i][0]; return 'large'; }
    function done(p) { return p.step >= KINDS[p.k].steps; }
    function jobFor(id, p) {
        var z = zoneOf(p.u); if (p.u < 0) return null;
        for (var i = 0, j = BY[id].jobs; i < j.length; i++) if (j[i][0] === p.k && j[i][1] === p.step && j[i][3].indexOf(z) >= 0) return j[i];
        return null;
    }
    function work(s, id, p, times) { var j = jobFor(id, p); if (!j) return false; p.step = j[2]; p.val += value(id, s.n[id]) * times; s.worked[id]++; if (id === 'pepsin') s.did.pepsin++; return true; }
    /** Juices work by themselves once a piece is half way through the place; before that the player's drop counts double. */
    function ripe(h, p) { var z = zoneOf(p.u), a = SPAN[z]; return !h.dose || z === 'small' || p.u > (a[0] + a[1]) / 2; }
    function pace(s, id) { return Math.max(0.3, 1.5 / (1 + 0.05 * s.n[id])); }
    function pay(s, p, part) {
        var v = (p.val + value('villi', s.n.villi) + value('muscle', s.n.muscle)) * lift(s) * balance(s) * (part || 1);
        s.food += v; s.total += v; s.pay = v; s.did.absorbed++; s.got[p.k]++; s.recent.push(p.k); if (s.recent.length > RECENT) s.recent.shift(); p.gone = true;
        return v;
    }
    /** What a dropper would do now: pieces it can cut, or why it can not. */
    function targets(s, id) { return s.pieces.filter(function (p) { return jobFor(id, p); }); }
    function dose(s, id) {
        if (!s.n[id]) return { ok: false, why: 'asleep' };
        if (s.wait[id] > 0) return { ok: false, why: 'refill' };
        var list = targets(s, id).sort(function (a, b) { return b.u - a.u; }).slice(0, DOSE_MAX);
        if (!list.length) return { ok: false, why: id === 'lipase' && s.pieces.some(function (p) { return p.k === 'fat' && p.step === 0 && zoneOf(p.u) === 'duodenum'; }) ? 'bilefirst' : 'nothing' };
        list.forEach(function (p) { work(s, id, p, DOSE_BONUS); }); s.did.right++; s.wait[id] = DOSE_WAIT; look(s);
        return { ok: true, pieces: list };
    }
    /** One tick. Returns what happened, for the drawing. */
    function step(s, dt) {
        var ev = [], v = speed(s) * dt / TRIP;
        s.time += dt;
        DOSES.forEach(function (d) { if (s.wait[d] > 0) s.wait[d] = Math.max(0, s.wait[d] - dt); });
        if (s.sticks) { s.biteIn -= dt; if (s.biteIn <= 0) { var d = pickDish(s), m = bite(s, d, true); s.biteIn = m ? STICKS.every[s.sticks] : 0.5; if (m) ev.push({ type: 'bite', dish: d, pieces: m }); } }
        s.pieces.forEach(function (p) { p.was = zoneOf(Math.max(0, p.u)); p.u += v; if (p.u > 0 && zoneOf(p.u) !== p.was) ev.push({ type: 'zone', piece: p, zone: zoneOf(p.u) }); });
        HELPERS.forEach(function (h) {
            if (!s.n[h.id] || !(h.jobs.length || h.id === 'villi')) return;
            s.busy[h.id] -= dt; if (s.busy[h.id] > 0) return;
            for (var i = 0; i < s.pieces.length; i++) {
                var p = s.pieces[i];
                if (p.gone) continue;
                if (h.id === 'villi') {
                    var z = zoneOf(p.u);
                    if (done(p) && (z === 'small' || z === 'large')) { s.worked.villi++; ev.push({ type: 'absorb', piece: p, value: pay(s, p, z === 'large' && p.k === 'vitamin' ? 0.5 : 1), zone: z }); s.busy.villi = pace(s, 'villi') * 0.45; return; }
                } else if (ripe(h, p) && work(s, h.id, p, 1)) { ev.push({ type: 'cut', helper: h.id, piece: p }); s.busy[h.id] = pace(s, h.id); return; }
            }
            s.busy[h.id] = 0;
        });
        s.pieces = s.pieces.filter(function (p) { if (!p.gone && p.u >= 1) { ev.push({ type: 'out', piece: p }); return false; } return !p.gone; });
        if (variety(s) === 5) s.did.balance += dt;
        look(s);
        return ev;
    }
    /** The chopsticks reach for what was missing lately, in the order of the plate when all is well. */
    function pickDish(s) {
        var c = counts(s), m = meal(s.meal).dishes, low = KIND_IDS.filter(function (k) { return worth(s, k) > 0 && c[k] < ENOUGH; })[0];
        s.turn++;
        if (low && s.turn % 2) { var best = m.slice().sort(function (a, b) { return share(b, low) - share(a, low); })[0]; if (share(best, low)) return best[0]; }
        return m[s.turn % m.length][0];
    }
    function share(d, k) { return d[1].filter(function (x) { return x === k; }).length; }

    // ─── Tasks and stars ─────────────────────────────────────────────────────
    function awake(s) { return IDS.filter(function (k) { return s.n[k] > 0; }).length; }
    function task(s) {
        var t = TASKS[s.task]; if (!t) return null;
        var of = t.of, n = 0, m = meal(s.meal).task;
        if (t.id === 'bites') n = s.did.bites; else if (t.id === 'absorb') n = s.did.absorbed; else if (t.id === 'amylase') n = s.n.amylase;
        else if (t.id === 'pepsin') n = s.did.pepsin; else if (t.id === 'right') n = s.did.right; else if (t.id === 'sticks') n = Math.min(1, s.sticks);
        else if (t.id === 'fat') n = s.got.fat; else if (t.id === 'stretch') n = s.did.stretch; else if (t.id === 'fibre') n = s.got.fibre;
        else if (t.id === 'balance') n = Math.floor(s.did.balance); else if (t.id === 'awake') n = awake(s);
        else if (t.id === 'meal') { of = m.each * m.kinds.length; n = m.kinds.reduce(function (a, k) { return a + Math.min(m.each, s.got[k]); }, 0); }
        else n = IDS.filter(function (k) { return s.n[k] >= SEE.grow; }).length;
        return { id: t.id, stars: t.stars, of: of, done: Math.min(of, n) };
    }
    function finishTask(s) { var t = task(s); if (!t || t.done < t.of) return null; s.stars += t.stars; s.task++; return t; }
    /** Where the "Go to" button leads. */
    function guide(s) {
        var t = task(s); if (!t) return null;
        var need = function (list) { return list.filter(function (k) { return !s.n[k]; })[0]; };
        if (t.id === 'bites' || t.id === 'absorb') return { at: 'plate' };
        if (t.id === 'amylase') return { at: 'helper', id: 'amylase' };
        if (t.id === 'pepsin') return s.n.pepsin ? { at: 'plate' } : { at: 'helper', id: 'pepsin' };
        if (t.id === 'right') return { at: 'doses' };
        if (t.id === 'sticks') return { at: 'sticks' };
        if (t.id === 'fat') return need(['bile', 'lipase']) ? { at: 'helper', id: need(['bile', 'lipase']) } : { at: 'plate' };
        if (t.id === 'stretch') return { at: 'stretch' };
        if (t.id === 'fibre') return s.n.bacteria ? { at: 'plate' } : { at: 'helper', id: 'bacteria' };
        if (t.id === 'balance') return need(['trypsin']) ? { at: 'helper', id: 'trypsin' } : { at: 'plate' };
        if (t.id === 'awake') return { at: 'helper', id: need(IDS) };
        if (t.id === 'meal') return { at: 'plate' };
        return { at: 'helper', id: IDS.filter(function (k) { return s.n[k] < SEE.grow; }).sort(function (a, b) { return cost(s, a, SEE.grow - s.n[a]) - cost(s, b, SEE.grow - s.n[b]); })[0] };
    }

    // ─── The notebook, the next meal ─────────────────────────────────────────
    function look(s) { IDS.forEach(function (k) { if (s.n[k]) s.seen[k] = 1; if (s.n[k] >= SEE.grow) s.grown[k] = 1; }); }
    function features(s, id) { return [!!s.seen[id], s.worked[id] >= SEE.work || (id === 'muscle' && !!s.seen.muscle && s.meals > 0), !!s.grown[id]]; }
    function seenAll(s) { return IDS.reduce(function (n, k) { return n + features(s, k).filter(Boolean).length; }, 0); }
    function historyOpen(s) { var n = seenAll(s); return HISTORY.filter(function (h) { return n >= h.need; }).length; }
    function recipesFor(s) { return Math.floor(Math.pow(s.total / 2e4, 0.27)); }
    function canEnd(s) { return awake(s) >= 6 && recipesFor(s) > 0; }
    function mealOpen(s, id) { return s.recipes >= meal(id).need; }
    /** Ends the meal: the score is its stars. */
    function end(s) {
        if (!canEnd(s)) return null;
        var r = { score: s.stars, recipes: recipesFor(s), before: lift(s), got: s.got, absorbed: s.did.absorbed, record: s.stars > s.best, meal: s.meal, opened: [] }, had = s.recipes;
        s.recipes += r.recipes; s.meals++; s.best = Math.max(s.best, s.stars); s.bestBy[s.meal] = Math.max(s.bestBy[s.meal] || 0, s.stars); r.after = lift(s);
        MEALS.forEach(function (m) { if (m.need > had && m.need <= s.recipes) r.opened.push(m.id); });
        clean(s); return r;
    }
    function start(s, id) { if (!mealOpen(s, id)) return false; clean(s); s.meal = id; return true; }
    /** Closed or in another tab: half speed, eight hours at most, nothing is lost. */
    function away(s, sec) { var t = Math.max(0, Math.min(AWAY_CAP, sec || 0)), v = rate(s) * AWAY_RATE * t; s.food += v; s.total += v; return { seconds: t, food: v }; }

    // ─── Three experiments: numbers from the sources in doc 86 ───────────────
    var LAB = {
        /** Pepsin, 0..1: best at pH 1.5–2, asleep above 6. The line between is the game's own. */
        pepsin: function (ph) { return ph <= 2 ? 1 : ph >= 6 ? 0 : (6 - ph) / 4; },
        /** Total surface of `n` equal balls made from one drop, against one ball: the cube root of n. */
        surface: function (n) { return Math.pow(n, 1 / 3); },
        /** Length of a wall with f folds, each `high` times as tall as it is wide, against a flat one. */
        wall: function (f, high) { return 1 + f * 2 * high / 12; },
    };

    // ─── Saving ──────────────────────────────────────────────────────────────
    function save(s, now) { var o = {}; Object.keys(s).forEach(function (k) { o[k] = s[k]; }); o.at = now; o.pieces = s.pieces.map(function (p) { return { id: p.id, k: p.k, step: p.step, u: Math.round(p.u * 1e4) / 1e4, lane: p.lane, val: p.val, from: p.from }; }); return JSON.stringify(o); }
    function load(text) {
        var o; try { o = JSON.parse(text); } catch (e) { return null; }
        if (!o || o.v !== 1 || typeof o.n !== 'object') return null;
        var s = fresh(), ok = function (x) { return typeof x === 'number' && isFinite(x) && x >= 0; };
        ['food', 'total', 'time', 'recipes', 'meals', 'best', 'stars', 'task', 'sticks', 'biteIn', 'turn', 'next', 'at'].forEach(function (k) { if (ok(o[k])) s[k] = o[k]; });
        ['n', 'worked', 'seen', 'grown', 'did', 'got', 'wait'].forEach(function (k) { Object.keys(s[k]).forEach(function (i) { if (o[k] && ok(o[k][i])) s[k][i] = o[k][i]; }); });
        ['teeth', 'amylase', 'brush', 'villi'].forEach(function (k) { s.n[k] = Math.max(1, s.n[k]); }); IDS.forEach(function (k) { s.n[k] = Math.floor(s.n[k]); });
        s.recipes = Math.floor(s.recipes); s.task = Math.min(TASKS.length, Math.floor(s.task)); s.sticks = Math.min(STICKS.cost.length, Math.floor(s.sticks));
        s.stars = TASKS.slice(0, s.task).reduce(function (n, t) { return n + t.stars; }, 0); s.best = Math.min(MAX_STARS, Math.floor(s.best));
        if (o.bestBy) MEALS.forEach(function (m) { if (ok(o.bestBy[m.id])) s.bestBy[m.id] = Math.min(MAX_STARS, o.bestBy[m.id]); });
        if (o.labs) ['ph', 'drops', 'folds'].forEach(function (k) { if (o.labs[k]) s.labs[k] = 1; });
        if (typeof o.meal === 'string' && meal(o.meal).id === o.meal && mealOpen(s, o.meal)) s.meal = o.meal;
        if (Array.isArray(o.recent)) s.recent = o.recent.filter(function (k) { return KINDS[k]; }).slice(-RECENT);
        if (Array.isArray(o.pieces)) s.pieces = o.pieces.filter(function (p) { return p && KINDS[p.k] && typeof p.u === 'number' && p.u < 1 && ok(p.val) && ok(p.step); }).slice(0, 56).map(function (p) { return { id: p.id, k: p.k, step: Math.min(KINDS[p.k].steps, p.step), u: p.u, lane: +p.lane || 0, val: p.val, from: p.from }; });
        look(s); return s;
    }
    return { KINDS: KINDS, KIND_IDS: KIND_IDS, ZONES: ZONES, SPAN: SPAN, TRIP: TRIP, HELPERS: HELPERS, IDS: IDS, DOSES: DOSES, DOSE_WAIT: DOSE_WAIT, DOSE_BONUS: DOSE_BONUS, MEALS: MEALS, TASKS: TASKS, MAX_STARS: MAX_STARS, MILES: MILES, SEE: SEE, SEEN_TOTAL: SEEN_TOTAL, HISTORY: HISTORY, STICKS: STICKS, AWAY_RATE: AWAY_RATE, AWAY_CAP: AWAY_CAP, RECIPE_BONUS: RECIPE_BONUS, BALANCE: BALANCE, LAB: LAB,
        fresh: fresh, meal: meal, value: value, nextMile: nextMile, cost: cost, maxBuy: maxBuy, buy: buy, sticksCost: sticksCost, buySticks: buySticks, lift: lift, variety: variety, counts: counts, balance: balance, worth: worth, biteWorth: biteWorth, rate: rate, room: room, speed: speed, blocked: blocked, bite: bite, zoneOf: zoneOf, done: done, targets: targets, dose: dose, step: step, awake: awake, task: task, finishTask: finishTask, guide: guide, features: features, seenAll: seenAll, historyOpen: historyOpen, recipesFor: recipesFor, canEnd: canEnd, mealOpen: mealOpen, end: end, start: start, away: away, save: save, load: load };
});
