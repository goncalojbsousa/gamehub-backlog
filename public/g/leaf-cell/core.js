/**
 * Chip Thăm Tế Bào Lá · rules without a screen (docs/nghiep-vu/82-leaf-cell.md). Game9K's own code.
 *
 * One young leaf cell of Arabidopsis thaliana. Its work is a chain: chloroplasts make sugar in the light,
 * mitochondria turn sugar into ATP, ribosomes use ATP to join amino acids into protein, the Golgi packs and
 * ships it. The chain is as fast as its narrowest step, so the player looks for the narrow step and widens it.
 * Sugar left over by day is kept as starch and feeds the cell at night. When the cell has grown and copied its
 * DNA it can divide: that is the round. Its score is the stars of the tasks done, never protein or cells, so a
 * newcomer can reach the same score as anyone.
 *
 * Unit: 1 protein unit = one amino acid joined. Everything in the chain is kept in that unit; sugar and ATP are
 * shown through SUGAR_TO_ATP and ATP_PER_LINK (text.js says where these come from).
 * Nothing here reads a clock or draws: step(state, seconds) moves the cell. No chance is used anywhere.
 */
(function (root) {
    'use strict';

    // chain: a step of the chain, with what one can do per second. help: a part that makes others work better.
    var PARTS = [
        { id: 'ribosome', chain: 2, start: 3, cost: 6, rate: 0.4 },
        { id: 'mitochondrion', chain: 1, start: 4, cost: 9, rate: 0.6 },
        { id: 'chloroplast', chain: 0, start: 6, cost: 14, rate: 0.9 },
        { id: 'golgi', chain: 3, start: 2, cost: 40, rate: 1.4 },
        { id: 'membrane', cost: 260, step: 0.1 },
        { id: 'er', cost: 900, step: 0.14 },
        { id: 'nucleus', cost: 4000, step: 0.1 },
        { id: 'vacuole', cost: 12000, step: 0 },
    ];
    var CHAIN = ['chloroplast', 'mitochondrion', 'ribosome', 'golgi'];
    var HELPS = { membrane: CHAIN, er: ['ribosome', 'golgi'], nucleus: ['ribosome', 'mitochondrion', 'chloroplast'] };
    var GROWTH = 1.13, HELP_GROWTH = 1.32;
    var MILESTONES = [10, 25, 40, 55, 70, 85, 100, 120, 140, 160, 180, 200];
    var ENZYME_AT = 10, ENZYME_AT_HELP = 5, ENZYME_COST = 45, ENZYME_MULT = 3, ENZYME_STEP = 1.6;
    // What real numbers the shown sugar and ATP use: about 30 ATP from one glucose, about 4 ATP for each amino acid joined.
    var SUGAR_TO_ATP = 30, ATP_PER_LINK = 4, LINKS = SUGAR_TO_ATP / ATP_PER_LINK;
    var DAY = 80;             // seconds of play for 24 hours in the cell
    var STORE = 45;           // starch: how many seconds of full sugar making the chloroplasts can keep
    var RESERVE = 0.25;       // with no light and no starch the cell lives on other reserves, slowly; it never dies
    var EVERY = 40;           // seconds: water, CO2 or nitrate waits outside, at a fixed pace and in a fixed order
    var IONS = ['co2', 'water', 'nitrate'];
    var CELL_BONUS = 0.06, CELL_UNIT = 1.2e5, NEIGHBOURS = 0.3; // cells next to this one divide too, so the leaf grows faster and faster
    var ROOM = 160;           // organelles share the cytoplasm; the vacuole lets the cell grow larger
    var CYCLE = { g1: 9000, s: 25, g2: 1.2e5 }; // protein made, seconds of DNA copying, protein made
    var CHROMOSOMES = 10;     // Arabidopsis: 2n = 10, five pairs
    var MANY = 25, MANY_HELP = 10;
    var AWAY_CAP = 8 * 3600, AWAY_RATE = 0.5, LIMIT = 1e300;
    // Real growing conditions. light: share of the 24 hours that is day.
    var PLACES = [
        { id: 'window', need: 0, light: 0.5, boost: {}, task: { ids: ['chloroplast', 'mitochondrion', 'ribosome'], each: 25 } },
        { id: 'long', need: 3, light: 2 / 3, boost: { chloroplast: 1.5 }, task: { ids: ['chloroplast'], each: 40 } },
        { id: 'short', need: 12, light: 1 / 3, boost: { mitochondrion: 1.5, chloroplast: 1.5 }, task: { ids: ['chloroplast', 'mitochondrion'], each: 35 } },
        { id: 'bright', need: 30, light: 0.5, boost: { ribosome: 1.5, golgi: 1.5 }, task: { ids: ['golgi'], each: 40 } },
        { id: 'shade', need: 80, light: 0.5, boost: { golgi: 2, mitochondrion: 1.5 }, task: { ids: ['chloroplast'], each: 60 } },
    ];

    var BY_ID = {}, IDS = PARTS.map(function (p, i) { p.i = i; BY_ID[p.id] = p; return p.id; });
    function zeros(list) { var o = {}; list.forEach(function (k) { o[k] = 0; }); return o; }
    function reach(state, ids, each) { return ids.reduce(function (a, id) { return a + Math.min(each, state.n[id]); }, 0); }

    // One at a time, always in this order; nothing counts down, nothing is lost, every cell offers MAX_STARS.
    var TASKS = [
        { id: 'tap', stars: 1, now: function (s) { return [s.did.taps, 15]; } },
        { id: 'ribosome', stars: 1, now: function (s) { return [s.n.ribosome, 8]; } },
        { id: 'power', stars: 1, now: function (s) { return [s.n.mitochondrion, 8]; } },
        { id: 'sugar', stars: 2, now: function (s) { return [s.n.chloroplast, 10]; } },
        { id: 'ion', stars: 1, now: function (s) { return [s.did.ions, 2]; } },
        { id: 'night', stars: 2, now: function (s) { return [Math.floor(s.did.night), 20]; } },
        { id: 'enzyme', stars: 2, now: function (s) { return [enzymes(s), 1]; } },
        { id: 'ship', stars: 3, now: function (s) { return [reach(s, ['golgi'], 10) + reach(s, ['er'], 2), 12]; } },
        { id: 'flow', stars: 3, now: function (s) { return [Math.floor(s.did.flow), 60]; } },
        { id: 'enzymes', stars: 3, now: function (s) { return [enzymes(s), 4]; } },
        { id: 'place', stars: 4, now: function (s) { var t = place(s.place).task; return [reach(s, t.ids, t.each), t.ids.length * t.each]; } },
        { id: 'parts', stars: 4, now: function (s) { return [IDS.filter(function (id) { return s.n[id] >= 5; }).length, 8]; } },
        { id: 'ready', stars: 3, now: function (s) { return [phaseIndex(s), 3]; } },
    ];
    var MAX_STARS = TASKS.reduce(function (a, q) { return a + q.stars; }, 0);
    var HISTORY = ['hooke', 'brown', 'flemming', 'golgi', 'calvin', 'palade', 'mitchell', 'genome'], HISTORY_STEP = 4;
    var SEEN_TOTAL = PARTS.length * 4;

    function freshCell(state, where) {
        state.place = where; state.bio = 0; state.total = 0; state.time = 0; state.clock = 0.04 * DAY;
        state.n = zeros(IDS); CHAIN.forEach(function (id) { state.n[id] = BY_ID[id].start; });
        // A real cell never starts without these; the other parts are there too and their count is what was added.
        state.enz = zeros(IDS); state.starch = 0; state.copy = 0; state.ion = EVERY * 0.7; state.ionAt = 0;
        state.task = 0; state.stars = 0; state.did = { taps: 0, ions: 0, night: 0, flow: 0 };
        CHAIN.forEach(function (id) { state.seen[id] = 1; });
        return state;
    }
    function fresh() {
        return freshCell({ v: 1, cells: 0, rounds: 0, best: 0, bestBy: {}, seen: zeros(IDS), seenWork: zeros(IDS), seenMany: zeros(IDS), seenEnz: zeros(IDS), ions: zeros(IONS) }, 'window');
    }
    function place(id) { for (var i = 0; i < PLACES.length; i++) if (PLACES[i].id === id) return PLACES[i]; return PLACES[0]; }
    function milestoneCount(n) { var c = 0; while (c < MILESTONES.length && n >= MILESTONES[c]) c++; return c; }
    function nextMilestone(n) { for (var i = 0; i < MILESTONES.length; i++) if (n < MILESTONES[i]) return MILESTONES[i]; return null; }

    // ─── Day and night ───────────────────────────────────────────────────────
    function hour(state) { return state.clock / DAY * 24; } // 0 = dawn
    /** 0..1: how bright it is now, with a short dawn and dusk. */
    function light(state) {
        var t = state.clock / DAY, d = place(state.place).light, e = 0.04;
        if (t >= d) return 0;
        return Math.min(1, t / e, (d - t) / e);
    }
    /** Seconds until the next dawn. */
    function toDawn(state) { return DAY - state.clock; }
    function isNight(state) { return state.clock / DAY >= place(state.place).light; }

    // ─── The chain ───────────────────────────────────────────────────────────
    function helper(state, id) { return 1 + BY_ID[id].step * state.n[id] * (state.enz[id] ? ENZYME_STEP : 1); }
    /** What a step of the chain can do in a second. Chloroplasts: in full light. */
    function capacity(state, id) {
        var m = BY_ID[id].rate * state.n[id] * Math.pow(2, milestoneCount(state.n[id]));
        if (state.enz[id]) m *= ENZYME_MULT;
        Object.keys(HELPS).forEach(function (h) { if (HELPS[h].indexOf(id) >= 0) m *= helper(state, h); });
        m *= place(state.place).boost[id] || 1;
        return Math.min(LIMIT, m * (1 + CELL_BONUS * state.cells));
    }
    function starchRoom(state) { return capacity(state, 'chloroplast') * STORE; }
    /** Sugar one second of an average day and night gives: what the cell can live on for good. */
    function sugarMean(state) { return capacity(state, 'chloroplast') * place(state.place).light * 0.92; }
    /** The three steps after sugar, the narrowest one decides. */
    function demand(state) { return Math.min(capacity(state, 'mitochondrion'), capacity(state, 'ribosome'), capacity(state, 'golgi')); }
    /** What the cell makes over a whole day and night: used for "before → after" on every button. */
    function mean(state) { return Math.min(sugarMean(state), demand(state)); }
    /** What it makes this very second. */
    function rate(state) {
        var want = demand(state), have = capacity(state, 'chloroplast') * light(state);
        if (state.starch > 0 || have >= want) return want;
        return Math.min(want, Math.max(have, Math.min(want, sugarMean(state)) * RESERVE));
    }
    /** How wide each step is over a whole day, for the diagram. */
    function widths(state) { var o = {}; CHAIN.forEach(function (id) { o[id] = id === 'chloroplast' ? sugarMean(state) : capacity(state, id); }); return o; }
    /** The narrowest step: the one worth widening. */
    function narrow(state) { var w = widths(state); return CHAIN.reduce(function (a, id) { return w[id] < w[a] * 0.999 ? id : a; }, CHAIN[0]); }
    /** Every step at least half as wide as the widest: nothing is badly stuck. */
    function flowing(state) { var w = widths(state), v = CHAIN.map(function (id) { return w[id]; }); return Math.min.apply(null, v) >= 0.4 * Math.max.apply(null, v); }
    /** Will the starch last until dawn at this pace? 0..1+ */
    function lasts(state) { var need = demand(state) * toDawn(state); return need ? state.starch / need : 1; }

    function tapValue(state) { return Math.max(1, (1 + CELL_BONUS * state.cells) + rate(state) * 0.07); }
    function ionValue(state) { return Math.max(12, mean(state) * 12); }
    function earn(state, v) { state.bio = Math.min(LIMIT, state.bio + v); state.total = Math.min(LIMIT, state.total + v); }

    // ─── Building ────────────────────────────────────────────────────────────
    function count(state) { return CHAIN.reduce(function (a, id) { return a + state.n[id]; }, 0); }
    function roomOf(state) { return ROOM * (1 + 0.25 * state.n.vacuole * (state.enz.vacuole ? ENZYME_STEP : 1)); }
    function crowdCost(state) { return 1 + Math.pow(count(state) / roomOf(state), 2); }
    function crowd(state) { var n = count(state); return n / (n + roomOf(state)); }
    function growth(id) { return BY_ID[id].chain === undefined ? HELP_GROWTH : GROWTH; }
    function cost(state, id, k) {
        var g = growth(id), first = BY_ID[id].cost * Math.pow(g, Math.max(0, state.n[id] - (BY_ID[id].start || 0)));
        return Math.ceil(first * (Math.pow(g, k) - 1) / (g - 1) * (id === 'vacuole' ? 1 : crowdCost(state)) - 1e-9);
    }
    function maxBuy(state, id) { var k = 0; while (k < 500 && cost(state, id, k + 1) <= state.bio) k++; return k; }
    function open(state, id) { // parts show one after another so that the first minute stays simple
        var p = BY_ID[id]; if (p.chain !== undefined || state.n[id]) return true;
        return state.total >= p.cost * 0.5;
    }
    function buy(state, id, k) {
        var price = cost(state, id, k);
        if (!(k > 0) || price > state.bio) return false;
        state.bio -= price; state.n[id] += k; state.seen[id] = 1; look(state);
        return true;
    }
    function isHelp(id) { return BY_ID[id].chain === undefined; }
    function enzymeAt(id) { return isHelp(id) ? ENZYME_AT_HELP : ENZYME_AT; }
    function enzymeCost(id) { return BY_ID[id].cost * (isHelp(id) ? 9 : ENZYME_COST); }
    function enzymeOpen(state, id) { return !state.enz[id] && state.n[id] >= enzymeAt(id); }
    function buyEnzyme(state, id) {
        if (!enzymeOpen(state, id) || state.bio < enzymeCost(id)) return false;
        state.bio -= enzymeCost(id); state.enz[id] = 1; state.seenEnz[id] = 1; return true;
    }
    function enzymes(state) { return IDS.filter(function (id) { return state.enz[id]; }).length; }
    /** What the cell makes before and after a purchase. */
    function preview(state, id, k, enzyme) {
        var n = Object.assign({}, state.n), e = Object.assign({}, state.enz), copy = Object.assign({}, state, { n: n, enz: e });
        if (enzyme) e[id] = 1; else n[id] += k;
        return [mean(state), mean(copy)];
    }

    // ─── The cell cycle: G1 → S → G2 → ready ─────────────────────────────────
    function phaseIndex(state) { return state.total < CYCLE.g1 ? 0 : state.copy < CYCLE.s ? 1 : state.total < CYCLE.g2 ? 2 : 3; }
    function phase(state) {
        var i = phaseIndex(state);
        return { id: ['g1', 's', 'g2', 'ready'][i], i: i, part: i === 0 ? state.total / CYCLE.g1 : i === 1 ? state.copy / CYCLE.s : i === 2 ? (state.total - CYCLE.g1) / (CYCLE.g2 - CYCLE.g1) : 1 };
    }
    function canDivide(state) { return phaseIndex(state) === 3; }
    function cellsFor(state) { return canDivide(state) ? Math.max(1, Math.floor(4 * Math.pow(state.total / CELL_UNIT, 0.5) + NEIGHBOURS * state.cells)) : 0; }
    function placeOpen(state, id) { return state.cells >= place(id).need; }
    /** Ends the round. The next cell starts with start(). */
    function divide(state) {
        if (!canDivide(state)) return null;
        var gain = cellsFor(state), r = { score: state.stars, cells: gain, record: state.stars > state.best, time: state.time, n: Object.assign({}, state.n), place: state.place, enzymes: enzymes(state), total: state.total };
        state.cells += gain; state.rounds++; state.best = Math.max(state.best, r.score);
        state.bestBy[state.place] = Math.max(state.bestBy[state.place] || 0, r.score);
        start(state, state.place); return r;
    }
    function start(state, where) { freshCell(state, placeOpen(state, where) ? where : 'window'); }

    // ─── Tasks and the notebook ──────────────────────────────────────────────
    function task(state) { var q = TASKS[state.task]; if (!q) return null; var p = q.now(state); return { id: q.id, stars: q.stars, done: Math.min(p[0], p[1]), of: p[1] }; }
    function finishTask(state) { var q = task(state); if (!q || q.done < q.of) return null; state.stars += q.stars; state.task++; return q; }
    /** Where the "Go to" button of a task leads. */
    function guide(state) {
        var q = task(state); if (!q) return null;
        switch (q.id) {
            case 'tap': return { at: 'cell' };
            case 'ion': return { at: 'ion' };
            case 'ribosome': return { at: 'part', id: 'ribosome' };
            case 'power': return { at: 'part', id: 'mitochondrion' };
            case 'sugar': case 'night': return { at: 'part', id: 'chloroplast' };
            case 'ship': return { at: 'part', id: state.n.golgi < 10 ? 'golgi' : 'er' };
            case 'flow': return { at: 'part', id: narrow(state) };
            case 'enzyme': case 'enzymes': return { at: 'enzyme', id: IDS.filter(function (id) { return !state.enz[id]; }).sort(function (a, b) { return (state.n[b] >= enzymeAt(b)) - (state.n[a] >= enzymeAt(a)); })[0] };
            case 'place': var t = place(state.place).task; return { at: 'part', id: t.ids.filter(function (id) { return state.n[id] < t.each; })[0] || t.ids[0] };
            case 'parts': return { at: 'part', id: IDS.filter(function (id) { return state.n[id] < 5; })[0] };
        }
        return { at: 'divide' };
    }
    /** Four things to see of each part: its shape, its work, how it becomes many, its own machine. */
    function look(state) {
        IDS.forEach(function (id) {
            if (!state.seen[id]) return;
            if (state.n[id] >= (isHelp(id) ? 3 : 8)) state.seenWork[id] = 1;
            if (state.n[id] >= (isHelp(id) ? MANY_HELP : MANY)) state.seenMany[id] = 1;
        });
    }
    function seenOf(state, id) { return state.seen[id] + state.seenWork[id] + state.seenMany[id] + state.seenEnz[id]; }
    function seenAll(state) { return IDS.reduce(function (a, id) { return a + seenOf(state, id); }, 0); }
    function historyNeed(i) { return (i + 1) * HISTORY_STEP; }
    function historyOpen(state) { var n = seenAll(state); return HISTORY.filter(function (h, i) { return n >= historyNeed(i); }); }

    // ─── Time ────────────────────────────────────────────────────────────────
    function tap(state) { var v = tapValue(state); earn(state, v); state.did.taps++; return v; }
    function takeIon(state) { var v = ionValue(state), id = IONS[(state.ionAt + IONS.length - 1) % IONS.length]; earn(state, v); state.did.ions++; state.ions[id] = 1; return { value: v, id: id }; }
    function step(state, dt) {
        var out = [], was = phaseIndex(state), night = isNight(state);
        var made = capacity(state, 'chloroplast') * light(state) * dt, got = rate(state) * dt;
        state.starch = Math.max(0, Math.min(starchRoom(state), state.starch + made - got));
        earn(state, got); state.time += dt;
        if (night && state.starch > 0) state.did.night += dt;
        if (flowing(state) && count(state) >= 32) state.did.flow += dt;
        if (was === 1) state.copy = Math.min(CYCLE.s, state.copy + dt);
        state.clock += dt; if (state.clock >= DAY) state.clock -= DAY;
        if (isNight(state) !== night) out.push({ type: night ? 'dawn' : 'dusk' });
        state.ion -= dt;
        if (state.ion <= 0) { state.ion += EVERY; out.push({ type: 'ion', id: IONS[state.ionAt] }); state.ionAt = (state.ionAt + 1) % IONS.length; }
        if (phaseIndex(state) !== was) out.push({ type: 'phase', id: phase(state).id });
        look(state);
        return out;
    }
    /** Time away: half speed, at most eight hours. Nothing is lost and nothing waits to be collected. */
    function away(state, sec) {
        var s = Math.max(0, Math.min(AWAY_CAP, sec || 0)), amount = Math.min(LIMIT, mean(state) * s * AWAY_RATE);
        earn(state, amount); state.copy = phaseIndex(state) >= 1 ? Math.min(CYCLE.s, state.copy + s) : state.copy;
        return { seconds: s, amount: amount, capped: sec > AWAY_CAP };
    }

    // ─── Saving ──────────────────────────────────────────────────────────────
    function save(state, now) { var o = Object.assign({}, state); o.at = now; return JSON.stringify(o); }
    function good(v, max) { return typeof v === 'number' && isFinite(v) && v >= 0 ? Math.min(v, max || LIMIT) : 0; }
    function load(text) {
        var o; try { o = JSON.parse(text); } catch (e) { return null; }
        if (!o || typeof o !== 'object' || o.v !== 1 || !o.n || typeof o.n !== 'object') return null;
        var s = fresh();
        ['bio', 'total', 'time', 'starch', 'cells', 'rounds'].forEach(function (k) { s[k] = good(o[k]); });
        s.cells = Math.floor(s.cells); s.rounds = Math.floor(s.rounds);
        s.clock = good(o.clock, DAY - 0.001); s.copy = good(o.copy, CYCLE.s); s.ion = o.ion === undefined ? s.ion : good(o.ion, EVERY); s.ionAt = Math.floor(good(o.ionAt, IONS.length - 1));
        s.task = Math.floor(good(o.task, TASKS.length)); s.stars = TASKS.slice(0, s.task).reduce(function (a, q) { return a + q.stars; }, 0); s.best = Math.floor(good(o.best, MAX_STARS));
        s.place = PLACES.some(function (p) { return p.id === o.place; }) ? o.place : 'window';
        function each(key, list, max) { var from = o[key] && typeof o[key] === 'object' ? o[key] : {}; list.forEach(function (k) { if (from[k] !== undefined) s[key][k] = Math.floor(good(from[k], max)); }); }
        each('n', IDS, 1e5); ['enz', 'seen', 'seenWork', 'seenMany', 'seenEnz'].forEach(function (k) { each(k, IDS, 1); }); each('ions', IONS, 1);
        CHAIN.forEach(function (id) { s.n[id] = Math.max(BY_ID[id].start, s.n[id]); s.seen[id] = 1; });
        ['taps', 'ions', 'night', 'flow'].forEach(function (k) { s.did[k] = good(o.did && o.did[k]); });
        PLACES.forEach(function (p) { var b = o.bestBy && good(o.bestBy[p.id], MAX_STARS); if (b) s.bestBy[p.id] = Math.floor(b); });
        s.at = good(o.at);
        return s;
    }

    var api = {
        PARTS: PARTS, IDS: IDS, CHAIN: CHAIN, HELPS: HELPS, PLACES: PLACES, TASKS: TASKS, MAX_STARS: MAX_STARS, IONS: IONS, DAY: DAY, STORE: STORE, EVERY: EVERY, CYCLE: CYCLE, CHROMOSOMES: CHROMOSOMES, HISTORY: HISTORY, SEEN_TOTAL: SEEN_TOTAL,
        SUGAR_TO_ATP: SUGAR_TO_ATP, ATP_PER_LINK: ATP_PER_LINK, LINKS: LINKS, CELL_BONUS: CELL_BONUS, AWAY_CAP: AWAY_CAP, AWAY_RATE: AWAY_RATE, ENZYME_MULT: ENZYME_MULT, ENZYME_STEP: ENZYME_STEP, MANY: MANY, MANY_HELP: MANY_HELP,
        fresh: fresh, part: function (id) { return BY_ID[id]; }, isHelp: isHelp, place: place, milestoneCount: milestoneCount, nextMilestone: nextMilestone, hour: hour, light: light, isNight: isNight, toDawn: toDawn, lasts: lasts,
        helper: helper, capacity: capacity, starchRoom: starchRoom, sugarMean: sugarMean, demand: demand, mean: mean, rate: rate, widths: widths, narrow: narrow, flowing: flowing, tapValue: tapValue, ionValue: ionValue,
        count: count, crowd: crowd, crowdCost: crowdCost, cost: cost, maxBuy: maxBuy, open: open, buy: buy, enzymeAt: enzymeAt, enzymeCost: enzymeCost, enzymeOpen: enzymeOpen, buyEnzyme: buyEnzyme, enzymes: enzymes, preview: preview,
        phase: phase, canDivide: canDivide, cellsFor: cellsFor, placeOpen: placeOpen, divide: divide, start: start, task: task, finishTask: finishTask, guide: guide, seenOf: seenOf, seenAll: seenAll, historyNeed: historyNeed, historyOpen: historyOpen,
        tap: tap, takeIon: takeIon, step: step, away: away, save: save, load: load,
    };
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.CellCore = api;
})(typeof window === 'object' ? window : globalThis);
