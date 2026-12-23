/**
 * Giọt Nước Ao · rules without a screen (docs/nghiep-vu/74-pond-drop.md). Game9K's own code.
 *
 * One drop of pond water. Nine kinds of real living things and one virus (the phage: it
 * has no cell and does not live by itself, so it is never counted with them) make "biomass" by themselves; hunters
 * need prey, prey grows faster when hunters recycle nutrients; mutations are random (odds shown) and
 * the environment the player sets decides which of them spread. A drop ends when the player packs the
 * survivors into cysts and starts the next drop: that is the round. Its score is the stars of the tasks
 * done in that drop, never the biomass or the cysts, so a newcomer can reach the same score as anyone.
 *
 * Nothing here reads a clock or draws: step(state, seconds, random) moves the world.
 */
(function (root) {
    'use strict';

    // g: which condition of the water helps it. eats: its main prey in this game.
    var SPECIES = [
        { id: 'bacteria', g: 'leaf', cost: 10, rate: 0.5 },
        { id: 'algae', g: 'sun', cost: 90, rate: 3 },
        { id: 'paramecium', g: 'leaf', cost: 800, rate: 17, eats: 'bacteria' },
        { id: 'cyano', g: 'sun', cost: 8500, rate: 105 },
        { id: 'phage', virus: true, g: 'leaf', cost: 90000, rate: 720, eats: 'bacteria' },
        { id: 'euglena', g: 'sun', cost: 7.5e5, rate: 5200 },
        { id: 'amoeba', g: 'air', cost: 1.15e7, rate: 42000, eats: 'paramecium' },
        { id: 'rotifer', g: 'air', cost: 1.35e8, rate: 360000, eats: 'algae' },
        { id: 'didinium', g: 'air', cost: 1.6e9, rate: 3.1e6, eats: 'paramecium' },
        { id: 'tardigrade', g: 'air', cost: 2e10, rate: 2.8e7, eats: 'algae' },
    ];
    var ENVS = ['sun', 'leaf', 'air'];
    var HABITATS = [
        { id: 'pond', need: 0, boost: {}, task: { ids: ['algae', 'cyano', 'euglena'], each: 10 } },
        { id: 'paddy', need: 3, boost: { cyano: 2.5, algae: 1.5 }, task: { ids: ['cyano'], each: 40 } },
        { id: 'puddle', need: 12, boost: { algae: 2, euglena: 2.5 }, task: { ids: ['euglena'], each: 20 } },
        { id: 'moss', need: 30, boost: { rotifer: 2, tardigrade: 2.5 }, task: { ids: ['rotifer'], each: 5 } },
        { id: 'lake', need: 80, boost: { bacteria: 2, phage: 2.5, paramecium: 1.5 }, task: { ids: ['phage'], each: 25 } },
    ];
    var GROWTH = 1.14;        // each new group costs 14% more than the one before
    var PREY_PER_HUNTER = 2;  // groups of prey one group of hunters needs (a simplification, see the doc)
    var RECYCLE = 0.5;        // prey of well-fed hunters: +50% (nutrients come back faster)
    var ENV_BOOST = 1.5;      // the chosen condition helps its group at once
    var ADAPT = 1.15;         // each helpful mutation that spread: x1.15 for that group
    var ODDS = { good: 0.2, neutral: 0.5, bad: 0.3 }; // shown as they are; helpful ones are far rarer in nature (text.js ODDS_NOTE)
    var MILESTONES = [10, 25, 50, 100, 150, 200, 300, 400];
    var TRAIT_AT = 10;        // groups needed before the species' own trait can evolve
    var TRAIT_COST = 40;      // times the base cost
    var TRAIT_MULT = 3;
    var CYST_BONUS = 0.06;
    var CYST_UNIT = 1.5e7;
    var MIN_KINDS = 5;        // a drop can be packed once five kinds live in it
    var LEAF_EVERY = 45;      // seconds: a leaf bit sinks at a fixed pace, never by luck
    var AWAY_CAP = 8 * 3600;  // seconds counted while away
    var AWAY_RATE = 0.5;
    var LIMIT = 1e300;

    // Tasks of one drop, one at a time, always in this order. now() → [done, of]; nothing counts down,
    // nothing is lost, and every drop everywhere offers the same number of stars (MAX_STARS).
    function kindsAtLeast(state, ids, each) { return ids.reduce(function (a, id) { return a + Math.min(each, state.n[id]); }, 0); }
    var TASKS = [
        { id: 'tap', stars: 1, now: function (s) { return [s.did.taps, 15]; } },
        { id: 'colony', stars: 1, now: function (s) { return [s.n.bacteria, 5]; } },
        { id: 'water', stars: 1, now: function (s) { return [s.did.waters, 1]; } },
        { id: 'hunter', stars: 2, now: function (s) { return [Math.min(3, s.n.paramecium, Math.floor(s.n.bacteria / PREY_PER_HUNTER)), 3]; } },
        { id: 'mutations', stars: 2, now: function (s) { return [s.mutations.good + s.mutations.neutral + s.mutations.bad, 3]; } },
        { id: 'leaf', stars: 1, now: function (s) { return [s.did.leaves, 2]; } },
        { id: 'trait', stars: 2, now: function (s) { return [traitCount(s), 1]; } },
        { id: 'kinds', stars: 3, now: function (s) { return [kinds(s), 5]; } },
        { id: 'balance', stars: 3, now: function (s) { return [Math.floor(s.did.calm), 60]; } },
        { id: 'traits', stars: 3, now: function (s) { return [traitCount(s), 4]; } },
        { id: 'home', stars: 4, now: function (s) { var h = habitat(s.habitat).task; return [kindsAtLeast(s, h.ids, h.each), h.ids.length * h.each]; } },
        { id: 'chain', stars: 4, now: function (s) { return [Math.min(3, s.n.amoeba, fedOn(s, 'paramecium') >= 1 && fedOn(s, 'bacteria') >= 1 ? 3 : 2), 3]; } },
        { id: 'web', stars: 3, now: function (s) { return [kinds(s), 7]; } },
    ];
    var MAX_STARS = TASKS.reduce(function (a, q) { return a + q.stars; }, 0);
    // The dropper: a lab tool that feeds the drop by itself. Bought with biomass, for this drop only.
    var DROPPER = { every: 4, power: [0, 1, 2, 4, 6, 8, 10], cost: [300, 9000, 2.5e5, 8e6, 3e8, 1e10] };
    // The lab bench: five real tools, bought only with biomass (the fifth is the dropper above, shown as an automatic
    // pipette). The first step of the microscope is cheap on purpose. A lens stays for good; the rest is set up anew in each drop.
    var LAB = { scope: [60, 8000, 4e5], heat: [30000, 2e7, 5e9], uv: [1.5e5, 5e7], spin: [1e6, 1e9] };
    // Incubator, in °C: from, to = grows best; hot = where doc 74b, section 21, has a source for "stops growing or dies".
    // 0 means no such number was found: that kind only slows down and never dwindles. A single number is taken as ±2.
    var HEAT = { min: 10, max: 45, room: 20, every: 8, bonus: [0, 0.25, 0.4, 0.5] };
    var WARM = { bacteria: [25, 30, 37], algae: [25, 28, 39], paramecium: [28, 31, 37], cyano: [23, 35, 42], phage: [25, 30, 37], euglena: [29, 32, 0], amoeba: [20, 24, 0], rotifer: [18, 22, 0], didinium: [25, 29, 0], tardigrade: [18, 22, 37] };
    // Experiments: one sentence, one thing to do, the result at once on the bench. Short chapters, easy first; a later one
    // uses what an earlier one showed. They may be done in any order, give nothing but the result, and never expire.
    var TRIALS = [
        { id: 'lens', chapter: 0, tool: 'scope' }, { id: 'drop', chapter: 0, tool: 'drip' },
        { id: 'warm', chapter: 1, tool: 'heat' }, { id: 'both', chapter: 1, tool: 'heat', after: 'warm' },
        { id: 'closer', chapter: 2, tool: 'scope', after: 'lens' }, { id: 'sink', chapter: 2, tool: 'spin', after: 'closer' },
        { id: 'flash', chapter: 3, tool: 'uv' }, { id: 'more', chapter: 3, tool: 'uv', after: 'flash' },
    ];
    // UV: the share of groups a dose kills and the mutations it brings among the rest (numbers of the game).
    var UV = { low: { level: 1, kill: 0.1, mutations: 1 }, high: { level: 2, kill: 0.5, mutations: 6 } };
    var SPIN_WITH = ['algae', 'cyano']; // down in the second layer: a chain is long but only about 4 µm wide (doc 74b, section 23)
    var SPIN = [2, 3, 4]; // zygotes in the next cross, by level: cleaner algae, more young to choose from, never rarer ones
    // Moments of real science open by features SEEN in the notebook: earned, never bought or spent.
    var HISTORY = ['leeuwenhoek', 'pasteur', 'mendel', 'koch', 'winogradsky', 'phage', 'gause', 'luria', 'margulis', 'herron'], HISTORY_STEP = 4;
    // Carrying capacity: the fuller the drop, the slower it grows. Each new group costs x(1 + (n/ROOM)^2):
    // a curve without a wall, and nothing already living ever makes less.
    var ROOM = 300;
    // Real lengths in micrometres [from, to, as drawn], checked in doc 74b, section 18. The chain of
    // cyanobacteria is drawn short, with nine cells of about 4.5 µm.
    var SIZE = { bacteria: [2, 4, 3.1], algae: [7, 13, 10], paramecium: [140, 311, 242], cyano: [4, 6, 40], phage: [0.2, 0.2, 0.2], euglena: [45, 50, 47], amoeba: [500, 500, 500], rotifer: [350, 400, 375], didinium: [80, 200, 126], tardigrade: [125, 240, 240] };
    var SCOPE = [40, 100, 400], FIELD = 1400; // at x40 the short side of the view is 1400 µm; x100 and x400 shrink it by the same ratio
    var SCALE_BAR = { 40: 500, 100: 200, 400: 50 }; // µm
    // Breeding, only within one kind and only where sex is known (doc 74b, section 20).
    // Green algae carry ONE copy of each gene: no dominant, no recessive. two lines join, and each zygote
    // gives four young by meiosis: for every gene, two of the four take it from one side and two from the other.
    // Paramecia conjugate: two cells trade half of their nuclei and part with the same new genome; no young.
    var BREED = { genes: 4, seconds: 12, grown: 10, zygotes: 2, keep: 6, algae: 0.2, paramecium: 0.2 };
    var MANY = 25; // groups needed to see how a kind reproduces (notebook)

    var BY_ID = {};
    SPECIES.forEach(function (s, i) { s.i = i; BY_ID[s.id] = s; });
    var HUNTERS = {}; // prey id → hunter ids
    SPECIES.forEach(function (s) { if (s.eats) (HUNTERS[s.eats] = HUNTERS[s.eats] || []).push(s.id); });

    function zeros(list, value) { var o = {}; list.forEach(function (k) { o[k] = value; }); return o; }
    var IDS = SPECIES.map(function (s) { return s.id; });
    var LIVING = IDS.filter(function (id) { return !BY_ID[id].virus; });

    function freshBreed() { return { strains: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], pair: null, left: 0, kids: null, chart: [], first: '', conj: 0, joined: 0 }; }
    function freshDrop(state, habitat) {
        if (state.lab) { state.lab.heat = 0; state.lab.on = 0; state.lab.temp = HEAT.room; state.lab.warm = 0; state.lab.uv = 0; state.lab.spin = 0; state.lab.clean = 0; }
        if (state.breed) { state.breed.pair = null; state.breed.left = 0; state.breed.conj = 0; state.breed.joined = 0; } // strains stay, a cross under way does not
        state.habitat = habitat;
        state.bio = 0; state.total = 0; state.time = 0;
        state.n = zeros(IDS, 0); state.n.bacteria = 1; state.seen.bacteria = 1; state.traits = zeros(IDS, 0);
        state.env = 'sun'; state.adapt = zeros(ENVS, 0);
        state.gen = 0; state.mutations = { good: 0, neutral: 0, bad: 0 };
        state.leaf = LEAF_EVERY * 0.6;
        state.dropper = 0; state.drip = 0;
        state.task = 0; state.stars = 0; state.did = { taps: 0, waters: 0, leaves: 0, calm: 0 };
        return state;
    }
    function fresh() {
        return freshDrop({ v: 2, cysts: 0, drops: 0, best: 0, bestBy: {}, seen: zeros(IDS, 0), seenTraits: zeros(IDS, 0), seenWater: zeros(IDS, 0), seenMany: zeros(IDS, 0), spotted: {}, papers: {}, breed: freshBreed(), lab: { scope: 0, heat: 0, on: 0, temp: HEAT.room, warm: 0, uv: 0, spin: 0, clean: 0, done: {} } }, 'pond');
    }

    function habitat(id) { for (var i = 0; i < HABITATS.length; i++) if (HABITATS[i].id === id) return HABITATS[i]; return HABITATS[0]; }
    function milestoneCount(n) { var c = 0; while (c < MILESTONES.length && n >= MILESTONES[c]) c++; return c; }
    function nextMilestone(n) { for (var i = 0; i < MILESTONES.length; i++) if (n < MILESTONES[i]) return MILESTONES[i]; return null; }

    /** 0..1: how much of the prey they need the hunters of `prey` find. They all share it. */
    function fedOn(state, prey) {
        var need = 0;
        (HUNTERS[prey] || []).forEach(function (h) { need += state.n[h] * PREY_PER_HUNTER; });
        return need ? Math.min(1, state.n[prey] / need) : 1;
    }
    /** Groups of prey still missing for every hunter of `prey` to be full. */
    function preyMissing(state, prey) {
        var need = 0;
        (HUNTERS[prey] || []).forEach(function (h) { need += state.n[h] * PREY_PER_HUNTER; });
        return Math.max(0, need - state.n[prey]);
    }
    function hasHunter(state, id) { return (HUNTERS[id] || []).some(function (h) { return state.n[h] > 0; }); }

    function goodGenes(line) { return line.reduce(function (a, g) { return a + g; }, 0); }
    function bestStrain(state) { return Math.max.apply(null, state.breed.strains.map(goodGenes)); }
    function busy(state) { return state.breed.left > 0 || state.breed.conj > 0; }
    /** Why a cross cannot start now, or '' when it can. */
    function crossBlock(state, i, j) {
        var b = state.breed;
        if (state.n.algae < BREED.grown) return 'young';
        if (busy(state)) return 'busy';
        if (b.kids) return 'choose';
        return i === j || !b.strains[i] || !b.strains[j] ? 'pair' : '';
    }
    function cross(state, i, j) { if (crossBlock(state, i, j)) return false; state.breed.pair = [i, j]; state.breed.left = BREED.seconds; return true; }
    function young(a, b, random, count) {
        var out = [];
        for (var z = 0; z < (count || BREED.zygotes); z++) {
            var four = [[], [], [], []];
            for (var g = 0; g < BREED.genes; g++) {
                var from = [a, a, b, b]; // meiosis: two and two, in random order, each gene by itself
                for (var k = 3; k > 0; k--) { var r = Math.min(k, Math.floor(random() * (k + 1))), t = from[k]; from[k] = from[r]; from[r] = t; }
                for (k = 0; k < 4; k++) four[k].push(from[k][g]);
            }
            out = out.concat(four);
        }
        return out;
    }
    /** Chance that one young has every good gene of both parents: 1/2 for each gene only one of them has. */
    function crossChance(a, b) {
        var differ = []; for (var g = 0; g < BREED.genes; g++) if (a[g] !== b[g]) differ.push(g);
        return { differ: differ, of: Math.pow(2, differ.length) };
    }
    /** The weakest line that can go: every good gene it has is in another line too. The newest always stays. */
    function spare(lines) {
        var low = -1;
        for (var i = 0; i < lines.length - 1; i++) {
            var safe = lines[i].every(function (g, k) { return !g || lines.some(function (o, j) { return j !== i && o[k]; }); });
            if (safe && (low < 0 || goodGenes(lines[i]) < goodGenes(lines[low]))) low = i;
        }
        return Math.max(0, low);
    }
    /** The player picks which young to breed on with, or none (-1). */
    function keepYoung(state, k, day) {
        var b = state.breed; if (!b.kids) return false;
        if (k >= 0 && b.kids[k]) {
            if (!b.first && goodGenes(b.kids[k]) > bestStrain(state)) b.first = day || '';
            var id = b.kids[k].join(''); if (!b.strains.some(function (s) { return s.join('') === id; })) b.strains.push(b.kids[k]);
            while (b.strains.length > BREED.keep) b.strains.splice(spare(b.strains), 1);
        }
        b.kids = null; b.pair = null; return true;
    }
    function conjugate(state) { if (state.n.paramecium < BREED.grown || busy(state) || state.breed.joined) return false; state.breed.conj = BREED.seconds; return true; }
    /** Moves only the breeding on: also while its own page is open. */
    function stepBreed(state, dt, random) {
        var b = state.breed, out = [];
        if (b.left > 0) {
            b.left = Math.max(0, b.left - dt);
            if (!b.left && b.pair) {
                b.kids = young(b.strains[b.pair[0]], b.strains[b.pair[1]], random, zygotes(state)); state.lab.clean = 0;
                var sum = b.kids.map(goodGenes); b.chart.push([Math.round(sum.reduce(function (a, n) { return a + n; }, 0) / sum.length * 100) / 100, Math.max.apply(null, sum)]); if (b.chart.length > 12) b.chart.shift();
                out.push({ type: 'young' });
            }
        }
        if (b.conj > 0) { b.conj = Math.max(0, b.conj - dt); if (!b.conj) { b.joined = 1; out.push({ type: 'joined' }); } }
        return out;
    }
    /** Biomass per second of one group of a species, everything counted. */
    function perGroup(state, id) {
        var s = BY_ID[id], m = s.rate * Math.pow(2, milestoneCount(state.n[id]));
        if (state.traits[id]) m *= TRAIT_MULT;
        if (state.env === s.g) m *= ENV_BOOST;
        m *= Math.pow(ADAPT, state.adapt[s.g]);
        m *= habitat(state.habitat).boost[id] || 1;
        m *= 1 + CYST_BONUS * state.cysts;
        if (id === 'algae') m *= 1 + BREED.algae * (bestStrain(state) - 1);
        if (id === 'paramecium' && state.breed.joined) m *= 1 + BREED.paramecium;
        m *= warmth(state, id);
        if (s.eats) m *= fedOn(state, s.eats);
        if (hasHunter(state, id)) m *= 1 + RECYCLE * fedOn(state, id);
        return m;
    }
    function rate(state) {
        var sum = 0;
        for (var i = 0; i < IDS.length; i++) if (state.n[IDS[i]]) sum += state.n[IDS[i]] * perGroup(state, IDS[i]);
        return Math.min(LIMIT, sum);
    }
    function tapValue(state) { return Math.max(1, (1 + CYST_BONUS * state.cysts) + rate(state) * 0.06); }
    function earn(state, amount) { state.bio = Math.min(LIMIT, state.bio + amount); state.total = Math.min(LIMIT, state.total + amount); }

    function crowdCost(n) { return 1 + Math.pow(n / ROOM, 2); }
    /** How full the drop is, 0 to 1 but never 1: there is always a little room. */
    function crowd(state) { var n = groups(state); return n / (n + ROOM); }
    /** Micrometres across the short side of the view. */
    function fieldOf(power) { return FIELD * SCOPE[0] / power; }
    /** The powers at which a kind can be watched: big enough to see, small enough to fit. */
    function scopesOf(id) { return SCOPE.filter(function (p) { var part = SIZE[id][2] / fieldOf(p); return part >= 0.014 && part <= 0.75; }); }
    function cost(state, id, count) {
        var first = BY_ID[id].cost * Math.pow(GROWTH, state.n[id]);
        return Math.ceil(first * (Math.pow(GROWTH, count) - 1) / (GROWTH - 1) * crowdCost(groups(state) + (count - 1) / 2) - 1e-9);
    }
    function maxBuy(state, id) {
        var first = BY_ID[id].cost * Math.pow(GROWTH, state.n[id]);
        var k = Math.floor(Math.log(state.bio * (GROWTH - 1) / first + 1) / Math.log(GROWTH) + 1e-9);
        k = Math.max(0, k);
        while (k > 0 && cost(state, id, k) > state.bio) k--;
        return k;
    }
    function buy(state, id, count) {
        var price = cost(state, id, count);
        if (!(count > 0) || price > state.bio) return false;
        state.bio -= price; state.n[id] += count; state.seen[id] = 1;
        return true;
    }
    function traitCost(id) { return BY_ID[id].cost * TRAIT_COST; }
    function traitOpen(state, id) { return !state.traits[id] && state.n[id] >= TRAIT_AT; }
    function buyTrait(state, id) {
        if (!traitOpen(state, id) || state.bio < traitCost(id)) return false;
        state.bio -= traitCost(id); state.traits[id] = 1; state.seenTraits[id] = 1;
        return true;
    }

    function groups(state) { return IDS.reduce(function (a, id) { return a + state.n[id]; }, 0); }
    function kinds(state) { return LIVING.filter(function (id) { return state.n[id] > 0; }).length; }
    function traitCount(state) { return IDS.filter(function (id) { return state.traits[id]; }).length; }
    /** At least two kinds of hunters, and every one of them finds enough prey. */
    function balanced(state) {
        var hunters = SPECIES.filter(function (s) { return s.eats && state.n[s.id] > 0; });
        return hunters.length >= 2 && hunters.every(function (s) { return fedOn(state, s.eats) >= 1; });
    }
    /** The task being done: { id, stars, done, of }, or null when all are done. */
    function task(state) {
        var q = TASKS[state.task]; if (!q) return null;
        var p = q.now(state); return { id: q.id, stars: q.stars, done: Math.min(p[0], p[1]), of: p[1] };
    }
    /** Takes the stars of the task if it is done and moves on to the next one. */
    function finishTask(state) {
        var q = task(state); if (!q || q.done < q.of) return null;
        state.stars += q.stars; state.task++; return q;
    }
    function labCost(state, tool) { var c = LAB[tool][state.lab[tool]]; return c === undefined ? null : c; }
    function buyLab(state, tool) {
        var price = labCost(state, tool); if (price === null || state.bio < price) return false;
        state.bio -= price; state.lab[tool]++; if (tool === 'heat') state.lab.on = 1; return true;
    }
    /** The next experiment of the whole bench, or of one tool; null when all are done. */
    function trial(state, tool) { return TRIALS.filter(function (q) { return !state.lab.done[q.id] && (!tool || q.tool === tool); })[0] || null; }
    /** Has it just worked? power: the lens in use now; dose: the UV flash just given. */
    function tried(state, id, power, dose) {
        switch (id) {
            case 'lens': return power === 40; case 'closer': return power === 400;
            case 'drop': return state.dropper > 0;
            case 'warm': return state.n.algae > 0 && warmth(state, 'algae') > 1;
            case 'both': return state.n.algae > 0 && state.n.paramecium > 0 && warmth(state, 'algae') > 1 && warmth(state, 'paramecium') > 1;
            case 'sink': return !!state.lab.clean;
            case 'flash': return dose === 'low'; case 'more': return dose === 'high';
        }
        return false;
    }
    /** Is this kind too hot now? Only where a source says so. */
    function overheated(state, id) { return !!state.lab.on && WARM[id][2] > 0 && state.lab.temp >= WARM[id][2]; }
    /** What the incubator does to one kind: x1 when off, best inside its range, slower on both sides. */
    function warmth(state, id) {
        if (!state.lab.on || !state.lab.heat) return 1;
        var w = WARM[id], t = state.lab.temp;
        if (t >= w[0] && t <= w[1]) return 1 + HEAT.bonus[state.lab.heat];
        if (overheated(state, id)) return 0.2;
        return t < w[0] ? Math.max(0.5, 1 - 0.05 * (w[0] - t)) : Math.max(0.3, 1 - 0.1 * (t - w[1]));
    }
    function setHeat(state, on, temp) { if (!state.lab.heat) return false; state.lab.on = on ? 1 : 0; state.lab.temp = Math.max(HEAT.min, Math.min(HEAT.max, Math.round(temp))); state.lab.warm = 0; return true; }
    /** Groups a dose would kill in each kind. One group of every kind always lives on. */
    function uvLoss(state, dose) { var out = {}; IDS.forEach(function (id) { var n = state.n[id]; if (n > 1) out[id] = Math.min(n - 1, Math.ceil(n * UV[dose].kill)); }); return out; }
    /** One flash: fewer cells, more mutations among the rest, drawn with the same odds as always. */
    function flash(state, dose, random) {
        if (!UV[dose] || state.lab.uv < UV[dose].level || groups(state) < 5) return null;
        var lost = uvLoss(state, dose), n = 0, out = [], i;
        Object.keys(lost).forEach(function (id) { state.n[id] -= lost[id]; n += lost[id]; });
        for (i = 0; i < UV[dose].mutations; i++) out.push(mutate(state, random));
        return { lost: n, events: out };
    }
    /** A gentle spin takes the big cells out, a faster one brings the algae down and leaves bacteria in the water. */
    function spin(state) { if (!state.lab.spin || state.lab.clean || state.n.algae < BREED.grown || busy(state) || state.breed.kids) return false; state.lab.clean = 1; return true; }
    function zygotes(state) { return state.lab.clean ? SPIN[state.lab.spin] : BREED.zygotes; }
    function dropperCost(state) { return state.dropper < DROPPER.cost.length ? DROPPER.cost[state.dropper] : null; }
    function buyDropper(state) {
        var price = dropperCost(state); if (price === null || state.bio < price) return false;
        state.bio -= price; state.dropper++; return true;
    }
    function dripValue(state) { return tapValue(state) * DROPPER.power[state.dropper]; }
    /** Everything made in a second: the living kinds and the dropper. */
    function income(state) { return Math.min(LIMIT, rate(state) + dripValue(state) / DROPPER.every); }
    function historyNeed(i) { return (i + 1) * HISTORY_STEP; }
    function historyOpen(state) { var n = seenAll(state); return HISTORY.filter(function (h, i) { return n >= historyNeed(i); }); }
    function setEnv(state, env) { if (ENVS.indexOf(env) < 0 || state.env === env) return false; state.env = env; state.did.waters++; return true; }
    function takeLeaf(state) { var v = leafValue(state); earn(state, v); state.did.leaves++; return v; }
    /** The notebook: four things to see of each kind (body, water it likes, how it reproduces, own trait). */
    function look(state) { // a virus needs its host, not a kind of water
        IDS.forEach(function (id) { if (state.n[id] > 0 && (BY_ID[id].virus ? fedOn(state, BY_ID[id].eats) >= 1 : BY_ID[id].g === state.env)) state.seenWater[id] = 1; if (state.n[id] >= MANY) state.seenMany[id] = 1; });
    }
    /** The first time a kind shows under the microscope: the day and the power, for the notebook. True once. */
    function spot(state, id, power, day) {
        if (state.spotted[id] || scopesOf(id).indexOf(power) < 0) return false;
        state.spotted[id] = { day: day, power: power }; return true;
    }
    // ─── Papers: a question, two notebook pages, a conclusion. No waiting, no luck, no reward but the page itself. ───
    // a and b are the two sides an answer needs; near pages are related but do not answer; off pages are about something else.
    var PAPER_AT = 10; // features seen before the first letter
    var PAPERS = [
        { id: 'move', pic: 'algae', a: ['algae.seen'], b: ['paramecium.seen'], near: ['amoeba.trait'], off: ['bacteria.many', 'cyano.seen', 'algae.many'] },
        { id: 'pairs', pic: 'rotifer', a: ['bacteria.many', 'amoeba.many', 'paramecium.many'], b: ['rotifer.many'], near: ['algae.many'], off: ['rotifer.trait', 'algae.seen'] },
        { id: 'eye', pic: 'euglena', a: ['euglena.trait'], b: ['euglena.seen'], near: ['algae.seen'], off: ['euglena.many', 'bacteria.many', 'paramecium.seen'] },
        { id: 'nitrogen', pic: 'cyano', a: ['cyano.trait'], b: ['cyano.seen'], near: ['cyano.many'], off: ['algae.seen', 'bacteria.trait'] },
        { id: 'phage', pic: 'phage', a: ['phage.many'], b: ['phage.trait'], near: ['phage.seen'], off: ['bacteria.many', 'bacteria.trait', 'algae.many'] },
        { id: 'hunt', pic: 'didinium', a: ['didinium.seen'], b: ['didinium.trait'], near: ['amoeba.seen', 'paramecium.many'], off: ['paramecium.trait', 'algae.seen'] },
        { id: 'size', pic: 'amoeba', a: ['rotifer.size'], b: ['amoeba.size'], near: ['rotifer.seen'], off: ['rotifer.trait', 'amoeba.trait', 'algae.seen'] },
        { id: 'rest', pic: 'tardigrade', a: ['tardigrade.trait'], b: ['didinium.trait'], near: ['tardigrade.seen'], off: ['bacteria.trait', 'rotifer.trait', 'algae.many'] },
        { id: 'genes', pic: 'algae', a: ['breed'], b: ['mutation'], near: ['algae.many'], off: ['algae.seen', 'bacteria.trait'] },
    ], PAPER = {}; PAPERS.forEach(function (q) { PAPER[q.id] = q; });
    /** Has the player really seen this page of the notebook? */
    function noted(state, note) {
        if (note === 'breed') return !!state.breed.first;
        if (note === 'mutation') return state.drops > 0 || state.mutations.good + state.mutations.neutral + state.mutations.bad > 0;
        var p = note.split('.');
        return !!({ seen: state.seen, many: state.seenMany, trait: state.seenTraits, size: state.spotted })[p[1]][p[0]];
    }
    /** The pages to choose from: only those already seen, in an order that does not give the answer away. */
    function notesFor(state, id) { var q = PAPER[id]; return q.a.concat(q.b, q.near, q.off).filter(function (n) { return noted(state, n); }).sort(function (x, y) { return x < y ? -1 : 1; }); }
    /** One page still missing for this question, or '' when it can be answered fully. */
    function paperNeeds(state, id) { var q = PAPER[id]; if (!q.a.some(function (n) { return noted(state, n); })) return q.a[0]; if (!q.b.some(function (n) { return noted(state, n); })) return q.b[0]; return ''; }
    function papersReady(state) { return seenAll(state) >= PAPER_AT; }
    function paperOpen(state, id) { return papersReady(state) && !paperNeeds(state, id); }
    /** Peer review. end is 'full' (says no more and no less than the pages show), 'short' (right but vague) or 'wrong'. */
    function review(id, notes, end) {
        var q = PAPER[id], has = function (list) { return notes.some(function (n) { return list.indexOf(n) >= 0; }); };
        if (end !== 'full' && end !== 'short') return { ok: false, why: 'end' };
        var off = notes.filter(function (n) { return q.a.concat(q.b, q.near).indexOf(n) < 0; });
        if (notes.length !== 2 || notes[0] === notes[1] || off.length) return { ok: false, why: 'off', note: off[0] };
        var a = has(q.a), b = has(q.b); if (!a && !b) return { ok: false, why: 'a' };
        var both = a && b; return { ok: true, rank: 1 + (both ? 1 : 0) + (end === 'full' ? 1 : 0), tip: !a ? 'a' : !b ? 'b' : end === 'short' ? 'short' : '' };
    }
    /** Hands a paper in. The first one is always a letter, as Leeuwenhoek's were. A rewrite never lowers what was printed. */
    function publish(state, id, notes, end, day) {
        if (!paperOpen(state, id) || !notes.every(function (n) { return noted(state, n); })) return null;
        var r = review(id, notes, end); if (!r.ok) return r;
        r.first = !Object.keys(state.papers).length; if (r.first) r.rank = 1;
        var old = state.papers[id]; r.kept = !!old && old.rank > r.rank;
        if (!r.kept) state.papers[id] = { rank: r.rank, notes: notes.slice(), end: end, day: day };
        return r;
    }
    function seenOf(state, id) { return (state.seen[id] ? 1 : 0) + (state.seenWater[id] ? 1 : 0) + (state.seenMany[id] ? 1 : 0) + (state.seenTraits[id] ? 1 : 0); }
    function seenAll(state) { return IDS.reduce(function (a, id) { return a + seenOf(state, id); }, 0); }
    /** More cells, more mutations: the bar fills faster in a bigger population. 100 = one mutation. */
    function genRate(state) { var g = groups(state); return g < 5 ? 0 : 2 + 0.55 * Math.log(g + 1) / Math.LN2; }

    /** The kinds the next mutation can happen in, each as likely as the others: those the water suits, or all. */
    function mutationPool(state) {
        var suited = IDS.filter(function (id) { return state.n[id] > 0 && BY_ID[id].g === state.env; });
        return suited.length ? suited : IDS.filter(function (id) { return state.n[id] > 0; });
    }
    /**
     * "Why 1 in X?": two separate draws of the rules below, so their chances multiply: what the mutation
     * is (ODDS) and which kind it happens in (1 of the pool). Whole numbers only: a/b x 1/k = a/(b*k).
     */
    function chance(state, kind) {
        var b = { good: 5, neutral: 2, bad: 10 }[kind], a = Math.round(ODDS[kind] * b), k = Math.max(1, mutationPool(state).length), x = a, y = b * k;
        while (y) { var z = x % y; x = y; y = z; }
        return { a: a, b: b, k: k, top: a, all: b * k, low: a / x, of: b * k / x };
    }
    /** Biomass per second of one kind now and after a purchase: the row shows both. */
    function preview(state, id, count, trait) {
        var next = Object.assign({}, state, { n: Object.assign({}, state.n), traits: Object.assign({}, state.traits) });
        next.n[id] += count || 0; if (trait) next.traits[id] = 1;
        return [state.n[id] * perGroup(state, id), next.n[id] * perGroup(next, id)];
    }
    /** Where the "go to" button leads for the task being done: { at, id }. */
    function guide(state) {
        var q = task(state); if (!q) return null;
        function kind(id) { return { at: 'kind', id: id }; }
        function short(ids) { return ids.filter(function (p) { return preyMissing(state, p) > 0; })[0]; }
        function newest() { return kind(LIVING.filter(function (id) { return !state.n[id]; })[0]); }
        var lacking;
        switch (q.id) {
            case 'tap': return { at: 'drop' };
            case 'colony': return kind('bacteria');
            case 'water': return { at: 'water' };
            case 'hunter': return kind(state.n.bacteria < (Math.min(2, state.n.paramecium) + 1) * PREY_PER_HUNTER ? 'bacteria' : 'paramecium');
            case 'mutations': return { at: 'gene' };
            case 'leaf': return { at: 'leaf' };
            case 'trait': case 'traits':
                var open = IDS.filter(function (id) { return traitOpen(state, id); })[0];
                return open ? { at: 'trait', id: open } : kind(IDS.filter(function (id) { return !state.traits[id]; })[0]);
            case 'kinds': case 'web': return newest();
            case 'balance':
                lacking = short(IDS); if (lacking) return kind(lacking);
                return balanced(state) ? { at: 'web' } : kind(state.n.paramecium ? 'phage' : 'paramecium');
            case 'home': var h = habitat(state.habitat).task; return kind(h.ids.filter(function (id) { return state.n[id] < h.each; })[0] || h.ids[0]);
            case 'chain': lacking = short(['bacteria', 'paramecium']); return kind(lacking || 'amoeba');
        }
        return null;
    }
    /** One mutation. Chance decides what it is; the water decides whether it spreads. */
    function mutate(state, random) {
        var alive = mutationPool(state);
        var id = alive[Math.min(alive.length - 1, Math.floor(random() * alive.length))];
        var r = random(), kind = r < ODDS.good ? 'good' : r < ODDS.good + ODDS.neutral ? 'neutral' : 'bad';
        state.mutations[kind]++;
        if (kind === 'good') state.adapt[BY_ID[id].g]++;
        return { type: 'mutation', kind: kind, species: id, env: BY_ID[id].g };
    }
    function addGen(state, amount, random) {
        var out = [];
        if (groups(state) < 5) return out;
        state.gen += amount;
        while (state.gen >= 100) { state.gen -= 100; out.push(mutate(state, random)); }
        return out;
    }
    /** Moves the drop on by `dt` seconds. Returns what happened. */
    function step(state, dt, random) {
        earn(state, rate(state) * dt);
        state.time += dt; look(state);
        if (balanced(state)) state.did.calm += dt;
        var out = addGen(state, genRate(state) * dt, random).concat(stepBreed(state, dt, random));
        var hot = IDS.filter(function (id) { return state.n[id] > 1 && overheated(state, id); });
        state.lab.warm = hot.length ? state.lab.warm + dt : 0;
        if (state.lab.warm >= HEAT.every) { state.lab.warm -= HEAT.every; hot.forEach(function (id) { state.n[id]--; }); out.push({ type: 'hot', species: hot }); }
        if (state.dropper) {
            state.drip += dt;
            if (state.drip >= DROPPER.every) { state.drip %= DROPPER.every; var v = dripValue(state); earn(state, v); out.push({ type: 'drip', value: v }); }
        }
        if (groups(state) >= 5) {
            state.leaf -= dt;
            if (state.leaf <= 0) { state.leaf += LEAF_EVERY; out.push({ type: 'leaf' }); }
        }
        return out;
    }
    function tap(state, random) {
        var v = tapValue(state);
        earn(state, v); state.did.taps++;
        return { value: v, events: addGen(state, 0.5, random) };
    }
    function leafValue(state) { return Math.max(15, rate(state) * 12); }

    /** What the drop made while the player was away: half speed, at most 8 hours, nothing ever lost. */
    function away(state, seconds) {
        var s = Math.max(0, Math.min(AWAY_CAP, seconds || 0));
        var amount = income(state) * s * AWAY_RATE;
        earn(state, amount);
        return { seconds: s, amount: amount, capped: seconds > AWAY_CAP };
    }

    function cystsFor(state) { return Math.floor(Math.pow(state.total / CYST_UNIT, 0.36)); }
    function canPack(state) { return kinds(state) >= MIN_KINDS && cystsFor(state) >= 1; }
    /** Score of a drop: the stars of its finished tasks, 0 to MAX_STARS. Speed, biomass and cysts add nothing. */
    function score(state) { return state.stars; }
    /** Ends the drop. The caller shows the result, then calls start() with the next place. */
    function pack(state) {
        if (!canPack(state)) return null;
        while (finishTask(state)); // done but not yet shown
        var points = score(state), gained = cystsFor(state), record = points > state.best;
        var r = { score: points, cysts: gained, record: record && state.best > 0, kinds: kinds(state), n: Object.assign({}, state.n), total: state.total, time: state.time, good: state.mutations.good, habitat: state.habitat };
        state.cysts += gained; state.drops++;
        state.best = Math.max(state.best, points);
        state.bestBy[state.habitat] = Math.max(state.bestBy[state.habitat] || 0, points);
        freshDrop(state, state.habitat);
        return r;
    }
    function habitatOpen(state, id) { return state.cysts >= habitat(id).need; }
    function start(state, id) { freshDrop(state, habitatOpen(state, id) ? habitat(id).id : 'pond'); }

    /** A saved game from this device, or null. Anything odd is dropped, never trusted. */
    function load(text) {
        var raw;
        try { raw = JSON.parse(text); } catch (e) { return null; }
        if (!raw || raw.v !== 2) return null;
        var s = fresh();
        function good(x) { return typeof x === 'number' && isFinite(x) && x >= 0; }
        ['cysts', 'drops', 'best', 'bio', 'total', 'time', 'gen', 'task'].forEach(function (k) { if (good(raw[k])) s[k] = raw[k]; });
        s.gen = Math.min(99, s.gen); s.task = Math.min(TASKS.length, Math.floor(s.task)); s.best = Math.min(MAX_STARS, s.best);
        s.stars = TASKS.slice(0, s.task).reduce(function (a, q) { return a + q.stars; }, 0); // stars always follow the tasks
        if (good(raw.dropper)) s.dropper = Math.min(DROPPER.cost.length, Math.floor(raw.dropper));
        ['n', 'traits', 'seen', 'seenTraits', 'seenWater', 'seenMany', 'adapt', 'mutations', 'did'].forEach(function (k) {
            Object.keys(s[k]).forEach(function (id) { if (raw[k] && good(raw[k][id])) s[k][id] = Math.min(1e5, Math.floor(raw[k][id])); });
        });
        IDS.forEach(function (id) { var q = raw.spotted && raw.spotted[id]; if (q && /^\d{4}-\d{2}-\d{2}$/.test(q.day) && scopesOf(id).indexOf(q.power) >= 0) s.spotted[id] = { day: q.day, power: q.power }; });
        PAPERS.forEach(function (q) {
            var p = raw.papers && raw.papers[q.id]; if (!p || !Array.isArray(p.notes) || !/^\d{4}-\d{2}-\d{2}$/.test(p.day)) return;
            var r = review(q.id, p.notes, p.end); if (r.ok && good(p.rank) && p.rank >= 1) s.papers[q.id] = { rank: Math.min(r.rank, Math.floor(p.rank)), notes: p.notes.slice(), end: p.end, day: p.day };
        });
        var rl = raw.lab, cap = function (v, max) { return good(v) ? Math.min(max, Math.floor(v)) : 0; };
        if (rl) {
            ['scope', 'heat', 'uv', 'spin'].forEach(function (k) { s.lab[k] = cap(rl[k], LAB[k].length); });
            if (s.lab.heat && good(rl.temp)) { s.lab.on = rl.on ? 1 : 0; s.lab.temp = Math.max(HEAT.min, Math.min(HEAT.max, Math.round(rl.temp))); }
            s.lab.clean = s.lab.spin && rl.clean ? 1 : 0;
            TRIALS.forEach(function (q) { if (rl.done && rl.done[q.id]) s.lab.done[q.id] = 1; });
        } else s.lab.scope = LAB.scope.length; // a save from before the bench keeps the lenses it already had
        var rb = raw.breed;
        if (rb && Array.isArray(rb.strains)) {
            var clean = function (list) { return (Array.isArray(list) ? list : []).filter(function (x) { return Array.isArray(x) && x.length === BREED.genes && x.every(function (g) { return g === 0 || g === 1; }); }); };
            var st = clean(rb.strains).slice(0, BREED.keep), kids = clean(rb.kids);
            if (st.length >= 2) s.breed.strains = st;
            if (SPIN.some(function (z) { return kids.length === z * 4; })) s.breed.kids = kids;
            s.breed.chart = (Array.isArray(rb.chart) ? rb.chart : []).filter(function (c) { return Array.isArray(c) && c.length === 2 && c.every(function (n) { return good(n) && n <= BREED.genes; }); }).slice(-12);
            if (/^\d{4}-\d{2}-\d{2}$/.test(rb.first)) s.breed.first = rb.first;
            if (rb.joined === 1) s.breed.joined = 1;
            // A cross under way when the page closed is simply finished later by its own clock.
            if (Array.isArray(rb.pair) && rb.pair.length === 2 && s.breed.strains[rb.pair[0]] && s.breed.strains[rb.pair[1]] && good(rb.left) && rb.left > 0) { s.breed.pair = rb.pair.slice(); s.breed.left = Math.min(BREED.seconds, rb.left); }
            if (good(rb.conj)) s.breed.conj = Math.min(BREED.seconds, rb.conj);
        }
        if (ENVS.indexOf(raw.env) >= 0) s.env = raw.env;
        s.habitat = habitat(raw.habitat).id;
        HABITATS.forEach(function (h) { if (raw.bestBy && good(raw.bestBy[h.id])) s.bestBy[h.id] = Math.min(MAX_STARS, raw.bestBy[h.id]); });
        s.at = good(raw.at) ? raw.at : 0;
        return s;
    }
    function save(state, now) { state.at = now; return JSON.stringify(state); }
    /** The part of a save that is the drop under way; the rest is kept from drop to drop. */
    var DROP = ['habitat', 'bio', 'total', 'time', 'n', 'traits', 'env', 'adapt', 'gen', 'mutations', 'leaf', 'dropper', 'drip', 'task', 'stars', 'did', 'at'];
    /** For "Đang chơi dở" on Game9K. */
    function label(s) { return { level: (s.drops | 0) + 1, score: s.stars | 0, done: !s.total && !s.drops }; }
    /** How far a save is, for G9K.save(): drops packed first, then the stars of this one. */
    function reached(s) { return Math.floor(+s.drops || 0) * 100 + Math.floor(+s.stars || 0); }
    /** "Nuôi lại từ đầu": the first drop again. Records and what the notebook has seen stay. */
    function again(s) { var f = fresh(); ['best', 'bestBy', 'seen', 'seenTraits', 'seenWater', 'seenMany', 'spotted', 'papers'].forEach(function (k) { f[k] = s[k]; }); f.seen.bacteria = 1; return f; }

    var api = {
        SPECIES: SPECIES, ENVS: ENVS, HABITATS: HABITATS, HUNTERS: HUNTERS, ODDS: ODDS, MILESTONES: MILESTONES, TRAIT_AT: TRAIT_AT, TRAIT_MULT: TRAIT_MULT,
        PREY_PER_HUNTER: PREY_PER_HUNTER, RECYCLE: RECYCLE, ENV_BOOST: ENV_BOOST, ADAPT: ADAPT, CYST_BONUS: CYST_BONUS, MIN_KINDS: MIN_KINDS, LEAF_EVERY: LEAF_EVERY, AWAY_CAP: AWAY_CAP, AWAY_RATE: AWAY_RATE,
        DROPPER: DROPPER, HISTORY: HISTORY, dropperCost: dropperCost, buyDropper: buyDropper, dripValue: dripValue, income: income, historyNeed: historyNeed, historyOpen: historyOpen,
        BREED: BREED, goodGenes: goodGenes, bestStrain: bestStrain, crossBlock: crossBlock, cross: cross, young: young, crossChance: crossChance, keepYoung: keepYoung, conjugate: conjugate, stepBreed: stepBreed,
        TRIALS: TRIALS, trial: trial, tried: tried, LAB: LAB, HEAT: HEAT, WARM: WARM, UV: UV, SPIN: SPIN, SPIN_WITH: SPIN_WITH, labCost: labCost, buyLab: buyLab, warmth: warmth, overheated: overheated, setHeat: setHeat, uvLoss: uvLoss, flash: flash, spin: spin, zygotes: zygotes,
        PAPERS: PAPERS, PAPER_AT: PAPER_AT, noted: noted, notesFor: notesFor, paperNeeds: paperNeeds, papersReady: papersReady, paperOpen: paperOpen, review: review, publish: publish,
        ROOM: ROOM, crowd: crowd, crowdCost: crowdCost, SIZE: SIZE, SCOPE: SCOPE, SCALE_BAR: SCALE_BAR, fieldOf: fieldOf, scopesOf: scopesOf,
        LIVING: LIVING, mutationPool: mutationPool, chance: chance, preview: preview, guide: guide,
        TASKS: TASKS, MAX_STARS: MAX_STARS, MANY: MANY, SEEN_TOTAL: IDS.length * 4, task: task, finishTask: finishTask, setEnv: setEnv, takeLeaf: takeLeaf, balanced: balanced, look: look, spot: spot, seenOf: seenOf, seenAll: seenAll,
        species: function (id) { return BY_ID[id]; }, habitat: habitat, fresh: fresh, rate: rate, perGroup: perGroup, tapValue: tapValue, fedOn: fedOn, preyMissing: preyMissing, hasHunter: hasHunter,
        cost: cost, maxBuy: maxBuy, buy: buy, traitCost: traitCost, traitOpen: traitOpen, buyTrait: buyTrait, nextMilestone: nextMilestone, groups: groups, kinds: kinds, genRate: genRate, mutate: mutate,
        step: step, tap: tap, leafValue: leafValue, earn: earn, away: away, cystsFor: cystsFor, canPack: canPack, score: score, pack: pack, habitatOpen: habitatOpen, start: start, load: load, save: save, reached: reached, DROP: DROP, label: label, again: again,
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.PondCore = api;
})(this);
