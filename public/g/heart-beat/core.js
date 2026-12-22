/** Chip Hoà Cùng Nhịp Đập · rules only, no drawing (docs/nghiep-vu/87-heart-beat.md). Game9K's own code. */
(function (root) {
    'use strict';
    // ml of blood per minute: resting, mild exercise, maximal exercise. One textbook table (doc 87, section 5);
    // "others" (600, 400, 400) is not a place in the game but is part of the totals.
    var FLOW = { brain: [750, 750, 750], gut: [1400, 1100, 600], muscle: [1200, 4500, 12500], skin: [500, 1500, 1900], kidney: [1100, 900, 600], coronary: [250, 350, 750] };
    var TOTAL = [5800, 9500, 17500];
    var ORGANS = [
        { id: 'brain', cost: 5, make: 0.45 }, { id: 'gut', cost: 110, make: 2.6 }, { id: 'muscle', cost: 1700, make: 7.5 },
        { id: 'skin', cost: 26000, make: 85 }, { id: 'kidney', cost: 4.2e5, make: 700 }, { id: 'coronary', cost: 1.1e7, make: 8000 },
    ];
    // The way of oxygen: lungs load it, red cells carry it, the heart moves it. The narrowest one decides.
    var CREW = [{ id: 'lung', cost: 14 }, { id: 'cell', cost: 10 }, { id: 'pump', cost: 12 }];
    var SERVES = 4, START_CREW = 2, ORGAN_GROWTH = 1.15, CREW_GROWTH = 1.19, MILESTONES = [10, 25, 50, 100, 150, 200, 300, 400];
    // Beats and breaths per minute. hr and br: the range that suits each activity, for the 13-year-old of the game.
    var ACTS = [
        { id: 'rest', hr: [60, 100], br: [12, 20], bonus: 1 },
        { id: 'walk', hr: [132, 157], br: [24, 36], bonus: 1.15 },
        { id: 'play', hr: [159, 193], br: [40, 60], bonus: 1.4 },
    ];
    // Hard play tires the muscles; rest lets them recover. Seconds from fresh to tired (or back).
    var TIRE = [-25, -90, 75], TIRED_LOSS = 0.7;
    var HR = [40, 205], BR = [6, 66];
    var DAYS = [
        { id: 'school', need: 0, organ: 'brain', times: 2 }, { id: 'bike', need: 4, organ: 'muscle', times: 2 },
        { id: 'feast', need: 12, organ: 'gut', times: 3 }, { id: 'hill', need: 30, lung: 0.75, cell: 1.5 },
    ];
    var GUIDE_COST = [900, 60000, 8e6], GUIDE_TIME = [14, 6, 2];
    var STAMINA = 0.06, OLD_EVERY = 45, OLD_WORTH = 12, AWAY_RATE = 0.5, AWAY_CAP = 8 * 3600, FED_BONUS = 1.25, TRAIT_AT = 10, TRAIT_TIMES = 3, CREW_TRAIT = 1.5;
    // The small circuit then the big one, as the red cell meets them.
    var TRIP = ['la', 'lv', 'organ', 'ra', 'rv', 'lung'];
    var TASKS = [
        { id: 'beat', stars: 1, of: 15 }, { id: 'brain', stars: 1, of: 5 }, { id: 'zone', stars: 1, of: 1 }, { id: 'gut', stars: 2, of: 3 },
        { id: 'old', stars: 1, of: 2 }, { id: 'trip', stars: 3, of: 6 }, { id: 'walk', stars: 2, of: 20 }, { id: 'trait', stars: 2, of: 1 },
        { id: 'fed', stars: 3, of: 90 }, { id: 'play', stars: 3, of: 30 }, { id: 'traits', stars: 3, of: 5 }, { id: 'day', stars: 4, of: 1 }, { id: 'all', stars: 4, of: 6 },
    ];
    var DAY_TASK = { school: ['brain', 50], bike: ['muscle', 35], feast: ['gut', 50], hill: ['lung', 36] };
    var MAX_STARS = TASKS.reduce(function (n, q) { return n + q.stars; }, 0);
    // The notebook: three things to see for each of the nine parts, one for each of the other four.
    var PARTS = ['lung', 'cell', 'pump'].concat(ORGANS.map(function (o) { return o.id; })), EXTRA = ['white', 'platelet', 'plasma', 'medulla'];
    var SEEN_TOTAL = PARTS.length * 3 + EXTRA.length, HISTORY = ['nafis', 'harvey', 'malpighi'];

    function zeros(list) { var o = {}; list.forEach(function (x) { o[x] = 0; }); return o; }
    var ids = ORGANS.map(function (o) { return o.id; }), crewIds = CREW.map(function (c) { return c.id; });
    function organ(id) { return ORGANS[ids.indexOf(id)]; }
    function crew(id) { return CREW[crewIds.indexOf(id)]; }
    function dayOf(s) { return DAYS.filter(function (d) { return d.id === s.day; })[0] || DAYS[0]; }
    function newDay(s) {
        s.bio = 0; s.total = 0; s.time = 0; s.act = 0; s.tired = 0; s.hr = 122; s.br = 16; s.n = zeros(ids); s.n.brain = 1;
        s.lv = zeros(crewIds); crewIds.forEach(function (c) { s.lv[c] = START_CREW; }); s.traits = zeros(PARTS); s.guide = 0;
        s.task = 0; s.stars = 0; s.old = 0; s.oldIn = 20; s.did = { taps: 0, zone: 0, old: 0, trip: 0, walk: 0, fed: 0, play: 0 }; s.trip = -1;
        return s;
    }
    function fresh() { return newDay({ v: 1, day: 'school', stamina: 0, days: 0, best: 0, bestBy: {}, seen: zeros(PARTS.concat(EXTRA)) }); }

    // ─── Flow ────────────────────────────────────────────────────────────────
    function need(s, id, act) { return FLOW[id][act === undefined ? s.act : act] / FLOW[id][0]; }
    function demand(s) { return ids.reduce(function (n, id) { return n + s.n[id] * need(s, id); }, 0); }
    /** 1 inside the range that suits, down to 0.35 far outside, on either side. */
    function fit(v, range) { var off = v < range[0] ? (range[0] - v) / range[0] : v > range[1] ? (v - range[1]) / range[1] : 0; return Math.max(0.35, 1 - off * 1.4); }
    function fitOf(s, id) { var a = ACTS[s.act]; return id === 'lung' ? fit(s.br, a.br) : id === 'pump' ? fit(s.hr, a.hr) : 1; }
    function inZone(s) { return fitOf(s, 'lung') === 1 && fitOf(s, 'pump') === 1; }
    function serves(s, id) { return s.lv[id] * SERVES * (s.traits[id] ? CREW_TRAIT : 1) * (dayOf(s)[id] || 1) * TOTAL[s.act] / TOTAL[0] * fitOf(s, id); }
    function narrow(s) { return crewIds.reduce(function (a, b) { return serves(s, b) < serves(s, a) - 1e-9 ? b : a; }); }
    function supply(s) { return serves(s, narrow(s)); }
    function fed(s) { var d = demand(s); return d ? Math.min(1, supply(s) / d) : 1; }
    function steps(n) { return MILESTONES.filter(function (m) { return n >= m; }).length; }
    function nextMilestone(n) { return MILESTONES.filter(function (m) { return m > n; })[0] || 0; }
    function boost(s) { return 1 + STAMINA * s.stamina; }
    /** What one capillary bed brings per second when it gets all its oxygen. */
    function perBed(s, id) {
        var d = dayOf(s);
        return organ(id).make * Math.pow(2, steps(s.n[id])) * (s.traits[id] ? TRAIT_TIMES : 1) * (d.organ === id ? d.times : 1) * need(s, id) * ACTS[s.act].bonus * boost(s);
    }
    function rate(s) { var f = fed(s), r = ids.reduce(function (n, id) { return n + s.n[id] * perBed(s, id); }, 0); return r * f * (f >= 1 ? FED_BONUS : 1) * freshness(s); }
    function freshness(s) { return s.act === 2 ? 1 - TIRED_LOSS * s.tired : 1; }

    // ─── Buying ──────────────────────────────────────────────────────────────
    function isCrew(id) { return crewIds.indexOf(id) >= 0; }
    function count(s, id) { return isCrew(id) ? s.lv[id] : s.n[id]; }
    function cost(s, id, k) { var c = isCrew(id), q = c ? CREW_GROWTH : ORGAN_GROWTH, n = c ? s.lv[id] - START_CREW : s.n[id]; return Math.ceil((c ? crew(id) : organ(id)).cost * Math.pow(q, n) * (Math.pow(q, k) - 1) / (q - 1)); }
    function maxBuy(s, id) { var k = 0; while (k < 500 && cost(s, id, k + 1) <= s.bio) k++; return k; }
    function buy(s, id, k) { var c = cost(s, id, k); if (!(k >= 1) || c > s.bio) return false; s.bio -= c; if (isCrew(id)) s.lv[id] += k; else s.n[id] += k; return true; }
    function traitCost(id) { return isCrew(id) ? crew(id).cost * 150 : organ(id).cost * 40; }
    function canTrait(s, id) { return !s.traits[id] && count(s, id) >= TRAIT_AT; }
    function buyTrait(s, id) { if (!canTrait(s, id) || s.bio < traitCost(id)) return false; s.bio -= traitCost(id); s.traits[id] = 1; see(s); return true; }
    function traitCount(s) { return PARTS.filter(function (p) { return s.traits[p]; }).length; }
    function guideCost(s) { return s.guide < GUIDE_COST.length ? GUIDE_COST[s.guide] : null; }
    function buyGuide(s) { var c = guideCost(s); if (c === null || s.bio < c) return false; s.bio -= c; s.guide++; s.seen.medulla = 1; return true; }
    /** Before and after: [now, then] of the energy per second, or of the portions for a crew part. */
    function preview(s, id, k, trait) {
        var c = JSON.parse(JSON.stringify(s)), of = isCrew(id) ? function (x) { return serves(x, id); } : rate, now = of(s);
        if (trait) c.traits[id] = 1; else if (isCrew(id)) c.lv[id] += k; else c.n[id] += k;
        return [now, of(c)];
    }

    // ─── What the player does ────────────────────────────────────────────────
    function tap(s, inTime) { var v = Math.max(1, rate(s) * 0.1) * (inTime ? 2 : 1); s.bio += v; s.total += v; s.did.taps++; return v; }
    function setHr(s, v) { s.hr = Math.round(Math.min(HR[1], Math.max(HR[0], v))); }
    function setBr(s, v) { s.br = Math.round(Math.min(BR[1], Math.max(BR[0], v))); }
    function setAct(s, i) { if (!ACTS[i] || s.act === i) return false; s.act = i; return true; }
    function takeOld(s) { if (!s.old) return 0; var v = Math.max(20, rate(s) * OLD_WORTH); s.old = 0; s.oldIn = OLD_EVERY; s.bio += v; s.total += v; s.did.old++; s.seen.white = 1; return v; }
    function tripStart(s) { s.trip = 0; }
    /** One step on the way: true when it is the right door. A wrong door costs nothing. */
    function tripGo(s, place) {
        if (s.trip < 0 || TRIP[s.trip] !== place) return false;
        s.trip++; s.did.trip = Math.max(s.did.trip, s.trip);
        if (s.trip >= TRIP.length) { s.trip = -1; s.seen.platelet = 1; }
        return true;
    }

    // ─── Notebook ────────────────────────────────────────────────────────────
    function see(s) {
        PARTS.forEach(function (p) { var n = count(s, p), k = (n > 0 ? 1 : 0) | (n >= 25 ? 2 : 0) | (s.traits[p] ? 4 : 0); s.seen[p] |= k; });
        if (s.lv.cell >= 6) s.seen.plasma = 1;
        if (s.guide) s.seen.medulla = 1;
    }
    function bits(k) { return (k & 1) + (k >> 1 & 1) + (k >> 2 & 1); }
    function seenAll(s) { return PARTS.reduce(function (n, p) { return n + bits(s.seen[p]); }, 0) + EXTRA.filter(function (p) { return s.seen[p]; }).length; }
    function historyNeed(i) { return (i + 1) * 8; }
    function historyOpen(s) { var n = seenAll(s); return HISTORY.filter(function (h, i) { return n >= historyNeed(i); }); }

    // ─── Tasks ───────────────────────────────────────────────────────────────
    function doneOf(s, id) {
        var d = s.did;
        if (id === 'beat') return d.taps;
        if (id === 'brain') return s.n.brain;
        if (id === 'gut') return fed(s) >= 1 ? s.n.gut : Math.min(2, s.n.gut);
        if (id === 'trait' || id === 'traits') return traitCount(s);
        if (id === 'day') { var q = DAY_TASK[s.day]; return count(s, q[0]) / q[1]; }
        if (id === 'all') return ids.filter(function (x) { return s.n[x] > 0; }).length;
        return d[id];
    }
    function task(s) {
        var q = TASKS[s.task]; if (!q) return null;
        var of = q.of, done = doneOf(s, q.id);
        if (q.id === 'day') { of = DAY_TASK[s.day][1]; done *= of; }
        return { id: q.id, stars: q.stars, of: of, done: Math.min(of, Math.floor(done + 1e-9)) };
    }
    function finishTask(s) { var q = task(s); if (!q || q.done < q.of) return null; s.task++; s.stars += q.stars; return q; }
    /** Where "Go to" leads. */
    function guideTo(s) {
        var q = task(s); if (!q) return null;
        var low = supply(s) < demand(s) - 1e-9 ? narrow(s) : null;
        if (q.id === 'beat') return { at: 'scene' };
        if (q.id === 'brain') return { at: 'net', id: low || 'brain' };
        if (q.id === 'zone') return { at: 'dials' };
        if (q.id === 'gut') return { at: 'net', id: low || 'gut' };
        if (q.id === 'old') return { at: 'old' };
        if (q.id === 'trip') return { at: 'trip' };
        if (q.id === 'walk') return s.act === 1 ? { at: 'dials' } : { at: 'acts', id: 1 };
        if (q.id === 'play') return s.act !== 2 ? { at: 'acts', id: 2 } : !inZone(s) ? { at: 'dials' } : { at: 'net', id: s.n.muscle < 5 ? 'muscle' : low || 'muscle' };
        if (q.id === 'fed') return !inZone(s) ? { at: 'dials' } : { at: 'net', id: low || 'gut' };
        if (q.id === 'trait' || q.id === 'traits') { var p = PARTS.filter(function (x) { return !s.traits[x]; }).sort(function (a, b) { return traitCost(a) - traitCost(b); }), r = p.filter(function (x) { return canTrait(s, x); })[0]; return r ? { at: 'up', id: r } : { at: 'net', id: p[0] }; }
        if (q.id === 'day') return { at: 'net', id: DAY_TASK[s.day][0] };
        return { at: 'net', id: ids.filter(function (x) { return !s.n[x]; })[0] || 'brain' };
    }

    // ─── Time ────────────────────────────────────────────────────────────────
    function drift(v, range, all, sec, dt) { var mid = (range[0] + range[1]) / 2, k = (all[1] - all[0]) / sec * dt; return Math.abs(mid - v) <= k ? mid : v + (mid > v ? k : -k); }
    /** held: the player's finger is on a dial, so the medulla waits. */
    function step(s, dt, held) {
        var out = [], a = ACTS[s.act];
        s.time += dt;
        if (s.guide && !held) { var t = GUIDE_TIME[s.guide - 1]; s.hr = drift(s.hr, a.hr, HR, t, dt); s.br = drift(s.br, a.br, BR, t, dt); }
        s.tired = Math.min(1, Math.max(0, s.tired + dt / TIRE[s.act]));
        var r = rate(s), f = fed(s), z = inZone(s); s.bio += r * dt; s.total += r * dt;
        if (z && !held) s.did.zone = 1;
        if (z && s.act === 1) s.did.walk += dt;
        if (z && s.act === 2 && s.n.muscle >= 5 && f >= 1) s.did.play += dt;
        if (f >= 1 && s.n.gut > 0) s.did.fed += dt;
        if (!s.old) { s.oldIn -= dt; if (s.oldIn <= 0) { s.old = 1; out.push({ type: 'old' }); } }
        see(s);
        return out;
    }
    function away(s, sec) {
        // While the player is away the body rests, and rests well: its own rhythm, no tiredness.
        var all = Math.max(0, Number(sec) || 0), t = Math.min(AWAY_CAP, all), c = JSON.parse(JSON.stringify(s));
        c.act = 0; c.tired = 0; c.hr = 80; c.br = 16;
        var v = rate(c) * t * AWAY_RATE;
        s.bio += v; s.total += v; return { seconds: t, amount: v, capped: all > AWAY_CAP };
    }

    // ─── A day ends ──────────────────────────────────────────────────────────
    function staminaFor(s) { return Math.floor(Math.pow(s.total / 4e4, 0.3) * 1.2); }
    function kinds(s) { return ids.filter(function (x) { return s.n[x] > 0; }).length; }
    function canEnd(s) { return kinds(s) >= 4 && staminaFor(s) >= 1; }
    function dayOpen(s, id) { return DAYS.some(function (d) { return d.id === id && s.stamina >= d.need; }); }
    function score(s) { return s.stars; }
    function endDay(s) {
        if (!canEnd(s)) return null;
        var r = { score: s.stars, stamina: staminaFor(s), record: s.stars > s.best, day: s.day, before: s.stamina, kinds: kinds(s), taps: s.did.taps };
        s.stamina += r.stamina; s.days++; s.best = Math.max(s.best, s.stars); s.bestBy[s.day] = Math.max(s.bestBy[s.day] || 0, s.stars);
        return r;
    }
    function start(s, id) { s.day = dayOpen(s, id) ? id : 'school'; newDay(s); }

    // ─── Saving ──────────────────────────────────────────────────────────────
    function save(s, now) { var c = JSON.parse(JSON.stringify(s)); c.at = now; return JSON.stringify(c); }
    function load(text) {
        var o; try { o = JSON.parse(text); } catch (e) { return null; }
        if (!o || o.v !== 1) return null;
        var s = fresh();
        function n(v, top) { v = Number(v); return isFinite(v) && v > 0 ? Math.min(v, top || 1e300) : 0; }
        function w(v, top) { return Math.floor(n(v, top)); }
        ['bio', 'total', 'time'].forEach(function (k) { s[k] = n(o[k]); }); s.tired = n(o.tired, 1);
        s.stamina = w(o.stamina, 1e9); s.days = w(o.days, 1e9); s.best = w(o.best, MAX_STARS); s.guide = w(o.guide, GUIDE_COST.length); s.act = w(o.act, 2);
        s.task = w(o.task, TASKS.length); s.stars = TASKS.slice(0, s.task).reduce(function (a, q) { return a + q.stars; }, 0);
        s.old = o.old ? 1 : 0; s.oldIn = n(o.oldIn, OLD_EVERY); s.hr = Math.min(HR[1], Math.max(HR[0], n(o.hr))); s.br = Math.min(BR[1], Math.max(BR[0], n(o.br)));
        ids.forEach(function (x) { s.n[x] = w((o.n || {})[x], 5000); }); s.n.brain = Math.max(1, s.n.brain);
        crewIds.forEach(function (x) { s.lv[x] = Math.max(START_CREW, w((o.lv || {})[x], 5000)); });
        PARTS.forEach(function (x) { s.traits[x] = (o.traits || {})[x] ? 1 : 0; s.seen[x] = w((o.seen || {})[x], 7); }); EXTRA.forEach(function (x) { s.seen[x] = (o.seen || {})[x] ? 1 : 0; });
        Object.keys(s.did).forEach(function (k) { s.did[k] = n((o.did || {})[k], 1e9); });
        DAYS.forEach(function (d) { if ((o.bestBy || {})[d.id]) s.bestBy[d.id] = w(o.bestBy[d.id], MAX_STARS); });
        s.day = dayOpen(s, o.day) ? o.day : 'school'; s.at = n(o.at); see(s);
        return s;
    }

    var api = { FLOW: FLOW, TOTAL: TOTAL, ORGANS: ORGANS, CREW: CREW, ACTS: ACTS, HR: HR, BR: BR, DAYS: DAYS, DAY_TASK: DAY_TASK, TRIP: TRIP, TASKS: TASKS, MAX_STARS: MAX_STARS, PARTS: PARTS, EXTRA: EXTRA, SEEN_TOTAL: SEEN_TOTAL, HISTORY: HISTORY, MILESTONES: MILESTONES, STAMINA: STAMINA, OLD_EVERY: OLD_EVERY, AWAY_CAP: AWAY_CAP, AWAY_RATE: AWAY_RATE, TRAIT_AT: TRAIT_AT, GUIDE_COST: GUIDE_COST, GUIDE_TIME: GUIDE_TIME,
        fresh: fresh, need: need, demand: demand, fit: fit, fitOf: fitOf, inZone: inZone, serves: serves, narrow: narrow, freshness: freshness, supply: supply, fed: fed, nextMilestone: nextMilestone, boost: boost, perBed: perBed, rate: rate, isCrew: isCrew, count: count, cost: cost, maxBuy: maxBuy, buy: buy, traitCost: traitCost, canTrait: canTrait, buyTrait: buyTrait, guideCost: guideCost, buyGuide: buyGuide, preview: preview,
        tap: tap, setHr: setHr, setBr: setBr, setAct: setAct, takeOld: takeOld, tripStart: tripStart, tripGo: tripGo, see: see, bits: bits, seenAll: seenAll, historyNeed: historyNeed, historyOpen: historyOpen, task: task, finishTask: finishTask, guideTo: guideTo, step: step, away: away, staminaFor: staminaFor, kinds: kinds, canEnd: canEnd, dayOpen: dayOpen, score: score, endDay: endDay, start: start, save: save, load: load };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BeatCore = api;
})(this);
