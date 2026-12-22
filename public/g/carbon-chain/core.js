/**
 * Chip Nối Mạch Carbon · rules without a screen (docs/nghiep-vu/83-carbon-chain.md). Game9K's own code.
 *
 * Two things to do. On the bench the player joins carbon atoms, changes the bonds between them and hangs
 * groups on them; hydrogen fills what is left, so every carbon always has four bonds. When the result is a
 * substance of the notebook, it is written down for good. In the workshop those substances become the links
 * of ten real polymers, which grow by themselves and make "link points", the only thing one can spend.
 * A batch ends when the player clears the workshop: that is the round. Its score is the stars of the tasks
 * done in that batch, never the points or the recycled pellets, so a newcomer can reach the same score.
 *
 * Nothing here reads a clock, draws or uses chance: step(state, seconds) moves the world.
 */
(function (root) {
    'use strict';

    // ─── The bench: a chain of carbons ───────────────────────────────────────
    var MAX_C = 6;
    // bonds: how many of the carbon's four bonds a group takes.
    var GROUPS = { OH: { bonds: 1 }, O: { bonds: 2 }, NH2: { bonds: 1 }, CH3: { bonds: 1 }, Cl: { bonds: 1 }, Ph: { bonds: 1 } };
    var GROUP_IDS = ['OH', 'O', 'NH2', 'CH3', 'Cl', 'Ph'];
    /** mol = { b: bonds between neighbours (one less than carbons), g: groups of each carbon }. */
    function mol(b, g) { return { b: b.slice(), g: g.map(function (x) { return x.slice(); }) }; }
    function blank() { return mol([], [[]]); }
    function used(m, i) { return (m.b[i - 1] || 0) + (m.b[i] || 0) + m.g[i].reduce(function (a, k) { return a + GROUPS[k].bonds; }, 0); }
    /** Hydrogen atoms on carbon i: whatever is missing to four bonds. */
    function hydrogens(m, i) { return 4 - used(m, i); }
    function addCarbon(m) { var i = m.g.length - 1; if (m.g.length >= MAX_C || hydrogens(m, i) < 1) return false; m.b.push(1); m.g.push([]); return true; }
    function cutCarbon(m) { if (m.g.length < 2) return false; m.b.pop(); m.g.pop(); return true; }
    /** Single, double, triple, single again; a bond the two carbons have no room for is skipped. */
    function turnBond(m, i) {
        if (!(i >= 0 && i < m.b.length)) return false;
        var now = m.b[i], room = Math.min(hydrogens(m, i), hydrogens(m, i + 1));
        m.b[i] = now < 3 && room > 0 ? now + 1 : 1; return m.b[i] !== now;
    }
    function toggleGroup(m, i, k) {
        if (!GROUPS[k] || !m.g[i]) return false;
        var at = m.g[i].indexOf(k); if (at >= 0) { m.g[i].splice(at, 1); return true; }
        if (hydrogens(m, i) < GROUPS[k].bonds) return false;
        m.g[i].push(k); return true;
    }
    /** The same molecule gets the same key, from whichever end and in whichever way it was put together. */
    function key(m) {
        var kind = [], near = []; function atom(t) { kind.push(t); near.push([]); return kind.length - 1; } function join(a, b, n) { near[a].push([b, n]); near[b].push([a, n]); }
        m.g.forEach(function () { atom('C'); }); m.b.forEach(function (n, i) { join(i, i + 1, n); });
        m.g.forEach(function (list, i) { list.forEach(function (k) { join(i, atom({ OH: 'O', O: 'O', NH2: 'N', CH3: 'C', Cl: 'L', Ph: 'R' }[k]), GROUPS[k].bonds); }); });
        function read(a, from) { return kind[a] + near[a].filter(function (e) { return e[0] !== from; }).map(function (e) { return '(' + e[1] + read(e[0], a) + ')'; }).sort().join(''); }
        return kind.map(function (k, i) { return read(i, -1); }).sort()[0];
    }
    /** Atoms of a molecule: { C, H, Cl, N, O }. */
    function atoms(m) {
        var n = { C: m.g.length, H: 0, Cl: 0, N: 0, O: 0 };
        m.g.forEach(function (list, i) {
            n.H += hydrogens(m, i);
            list.forEach(function (k) { if (k === 'OH') { n.O++; n.H++; } if (k === 'O') n.O++; if (k === 'NH2') { n.N++; n.H += 2; } if (k === 'CH3') { n.C++; n.H += 3; } if (k === 'Cl') n.Cl++; if (k === 'Ph') { n.C += 6; n.H += 5; } });
        }); return n;
    }
    function formula(n) { return ['C', 'H', 'Cl', 'N', 'O'].filter(function (k) { return n[k]; }).map(function (k) { return k + (n[k] > 1 ? sub(n[k]) : ''); }).join(''); }
    function sub(n) { return String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; }); }
    /** CH₃–CH(OH)–COOH: written from left to right as it lies on the bench. */
    function condensed(m) {
        var out = '';
        m.g.forEach(function (list, i) {
            var h = hydrogens(m, i), has = function (k) { return list.indexOf(k) >= 0; }, end = !m.b[i - 1] || i === m.g.length - 1, piece = 'C' + (h ? 'H' + (h > 1 ? sub(h) : '') : ''), rest = list.slice();
            if (has('O') && has('OH') && list.length === 2 && !h) { piece = i || m.g.length === 1 ? 'COOH' : 'HOOC'; rest = []; }
            else if (has('O') && h === 1 && end && list.length === 1) { piece = i || m.g.length === 1 ? 'CHO' : 'OHC'; rest = []; }
            else if (has('O') && list.length === 1 && !h) { piece = 'CO'; rest = []; }
            if (rest.length === 1 && end) { var name = { OH: 'OH', O: 'O', NH2: 'NH₂', CH3: 'CH₃', Cl: 'Cl', Ph: 'C₆H₅' }[rest[0]], front = { OH: 'HO', NH2: 'H₂N' }[rest[0]] || name, link = rest[0] === 'Ph' || rest[0] === 'CH3' ? '–' : ''; piece = i ? piece + link + name : front + (link || '–') + piece; }
            else rest.forEach(function (k) { piece += '(' + { OH: 'OH', O: '=O', NH2: 'NH₂', CH3: 'CH₃', Cl: 'Cl', Ph: 'C₆H₅' }[k] + ')'; });
            out += (i ? { 1: '–', 2: '=', 3: '≡' }[m.b[i - 1]] : '') + piece;
        }); return out;
    }
    /** Functional groups in it, for the labels under the molecule. Only plain, unmistakable cases. */
    function families(m) {
        var f = {}; m.b.forEach(function (n) { if (n === 2) f.alkene = 1; if (n === 3) f.alkyne = 1; });
        m.g.forEach(function (list, i) {
            var has = function (k) { return list.indexOf(k) >= 0; }, mates = (m.b[i - 1] ? 1 : 0) + (m.b[i] ? 1 : 0) + (has('CH3') ? 1 : 0) + (has('Ph') ? 1 : 0), single = (m.b[i - 1] || 1) === 1 && (m.b[i] || 1) === 1;
            if (has('Ph')) f.arene = 1; if (has('Cl') && !has('O')) f.halide = 1;
            if (has('O')) { if (has('OH')) { if (list.length === 2 && mates < 2) f.acid = 1; } else if (!has('NH2') && !has('Cl') && single) { if (mates < 2) f.aldehyde = 1; else f.ketone = 1; } }
            else { if (has('OH') && single) f.alcohol = 1; if (has('NH2')) f.amine = 1; }
        });
        if (!Object.keys(f).length && m.g.every(function (l) { return l.every(function (k) { return k === 'CH3'; }); })) f.alkane = 1;
        return Object.keys(f);
    }

    var A = ['O', 'OH']; // –COOH: a carbon with =O and –OH
    // build: how it lies on the bench. kind: its family. Substances without build are joined from two others.
    var SUBSTANCES = [
        { id: 'methane', kind: 'hydrocarbon', build: mol([], [[]]) },
        { id: 'propane', kind: 'hydrocarbon', build: mol([1, 1], [[], [], []]) },
        { id: 'ethylene', kind: 'hydrocarbon', build: mol([2], [[], []]) },
        { id: 'propylene', kind: 'hydrocarbon', build: mol([2, 1], [[], [], []]) },
        { id: 'acetylene', kind: 'hydrocarbon', build: mol([3], [[], []]) },
        { id: 'isoprene', kind: 'hydrocarbon', build: mol([2, 1, 2], [[], ['CH3'], [], []]) },
        { id: 'toluene', kind: 'hydrocarbon', build: mol([], [['Ph']]) },
        { id: 'styrene', kind: 'hydrocarbon', build: mol([2], [['Ph'], []]) },
        { id: 'vinylchloride', kind: 'halide', build: mol([2], [[], ['Cl']]) },
        { id: 'ethanol', kind: 'alcohol', build: mol([1], [[], ['OH']]) },
        { id: 'glycol', kind: 'alcohol', build: mol([1], [['OH'], ['OH']]) },
        { id: 'glycerol', kind: 'alcohol', build: mol([1, 1], [['OH'], ['OH'], ['OH']]) },
        { id: 'isoamylol', kind: 'alcohol', build: mol([1, 1, 1], [[], ['CH3'], [], ['OH']]) },
        { id: 'ethanal', kind: 'carbonyl', build: mol([1], [[], ['O']]) },
        { id: 'acetone', kind: 'carbonyl', build: mol([1, 1], [[], ['O'], []]) },
        { id: 'cinnamal', kind: 'carbonyl', build: mol([2, 1], [['Ph'], [], ['O']]) },
        { id: 'acetic', kind: 'acid', build: mol([1], [[], A]) },
        { id: 'lactic', kind: 'acid', build: mol([1, 1], [[], ['OH'], A]) },
        { id: 'malic', kind: 'acid', build: mol([1, 1, 1], [A, ['OH'], [], A]) },
        { id: 'adipic', kind: 'acid', build: mol([1, 1, 1, 1, 1], [A, [], [], [], [], A]) },
        { id: 'glucose', kind: 'sugar', build: mol([1, 1, 1, 1, 1], [['OH'], ['OH'], ['OH'], ['OH'], ['OH'], ['O']]) },
        { id: 'fructose', kind: 'sugar', build: mol([1, 1, 1, 1, 1], [['OH'], ['OH'], ['OH'], ['OH'], ['O'], ['OH']]) },
        { id: 'hexanediamine', kind: 'amine', build: mol([1, 1, 1, 1, 1], [['NH2'], [], [], [], [], ['NH2']]) },
        { id: 'glycine', kind: 'amine', build: mol([1], [['NH2'], A]) },
        { id: 'alanine', kind: 'amine', build: mol([1, 1], [[], ['NH2'], A]) },
        { id: 'ethylacetate', kind: 'ester', from: ['acetic', 'ethanol'] },
        { id: 'isoamylacetate', kind: 'ester', from: ['acetic', 'isoamylol'] },
        { id: 'maltose', kind: 'sugar', from: ['glucose', 'glucose'] },
        { id: 'sucrose', kind: 'sugar', from: ['glucose', 'fructose'] },
        { id: 'glycylglycine', kind: 'amine', from: ['glycine', 'glycine'] },
    ];
    var SUB = {}, BY_KEY = {};
    SUBSTANCES.forEach(function (s) { SUB[s.id] = s; if (s.build) BY_KEY[key(s.build)] = s.id; });
    /** Atoms of any substance; two joined ones let go of one H₂O. */
    function atomsOf(id) {
        var s = SUB[id]; if (s.build) return atoms(s.build);
        var a = atomsOf(s.from[0]), b = atomsOf(s.from[1]), n = {}; Object.keys(a).forEach(function (k) { n[k] = a[k] + b[k]; }); n.H -= 2; n.O -= 1; return n;
    }
    function name(m) { return BY_KEY[key(m)] || ''; }
    function functional(id) { return SUB[id].kind !== 'hydrocarbon'; }

    // ─── The workshop: ten polymers ──────────────────────────────────────────
    // way: how the links join. needs: substances that must be in the notebook first. unit: atoms of one link of the chain.
    var POLYMERS = [
        { id: 'pe', way: 'open', cost: 10, rate: 0.5, needs: ['ethylene'], unit: { C: 2, H: 4 } },
        { id: 'pp', way: 'open', cost: 90, rate: 3.2, needs: ['propylene'], unit: { C: 3, H: 6 } },
        { id: 'pvc', way: 'open', cost: 800, rate: 21, needs: ['vinylchloride'], unit: { C: 2, H: 3, Cl: 1 } },
        { id: 'ps', way: 'open', cost: 8500, rate: 150, needs: ['styrene'], unit: { C: 8, H: 8 } },
        { id: 'pet', way: 'water', cost: 90000, rate: 1150, needs: ['glycol'], unit: { C: 10, H: 8, O: 4 } },
        { id: 'rubber', way: 'life', cost: 7.5e5, rate: 7600, needs: ['isoprene'], unit: { C: 5, H: 8 } },
        { id: 'starch', way: 'life', cost: 7e6, rate: 52000, needs: ['glucose'], unit: { C: 6, H: 10, O: 5 } },
        { id: 'cellulose', way: 'life', cost: 7e7, rate: 390000, needs: ['glucose'], unit: { C: 6, H: 10, O: 5 } },
        { id: 'nylon', way: 'water', cost: 7e8, rate: 3e6, needs: ['adipic', 'hexanediamine'], unit: { C: 12, H: 22, N: 2, O: 2 } },
        { id: 'silk', way: 'life', cost: 8e9, rate: 2.6e7, needs: ['glycine', 'alanine'] }, // many amino acids: no single link to count
    ];
    var WAYS = ['open', 'water', 'life'];
    // Four things to make in each place, and the materials that do the job.
    var PLACES = [
        { id: 'kitchen', need: 0, boost: {}, things: ['bag', 'box', 'bottle', 'gloves'] },
        { id: 'yard', need: 3, boost: { pvc: 2.5, ps: 1.5 }, things: ['pipe', 'raincoat', 'cooler', 'tyre'] },
        { id: 'grove', need: 12, boost: { rubber: 2.5, cellulose: 1.5 }, things: ['band', 'notebook', 'crate', 'bucket'] },
        { id: 'village', need: 30, boost: { silk: 2.5, nylon: 2 }, things: ['scarf', 'shirt', 'jacket', 'stocking'] },
        { id: 'paddy', need: 80, boost: { starch: 2.5, pp: 2 }, things: ['noodles', 'net', 'sack', 'mulch'] },
    ];
    var THINGS = {
        bag: ['pe'], box: ['pp'], bottle: ['pet'], gloves: ['rubber'], pipe: ['pvc'], raincoat: ['pvc', 'pe'], cooler: ['ps'], tyre: ['rubber'],
        band: ['rubber'], notebook: ['cellulose'], crate: ['pp', 'pe'], bucket: ['pp', 'pe'], scarf: ['silk'], shirt: ['cellulose'], jacket: ['nylon', 'pet'], stocking: ['nylon'],
        noodles: ['starch'], net: ['nylon', 'pe'], sack: ['pp'], mulch: ['pe'],
    };
    var THING_IDS = PLACES.reduce(function (a, p) { return a.concat(p.things); }, []);
    var GROWTH = 1.14, WAY_BOOST = 1.5, THING_BOOST = 1.25, SHAPE_MULT = 3, SHAPE_AT = 10, SHAPE_COST = 40, MAKE_AT = 5;
    var MILESTONES = [10, 25, 50, 100, 150, 200, 300, 400];
    var PAGE_BONUS = 0.03;   // each substance of the notebook: +3% for good
    var PELLET_BONUS = 0.06, PELLET_UNIT = 1.5e6, MIN_KINDS = 5;
    var DRIFT_EVERY = 45;    // seconds: something old to recycle comes by at a fixed pace, never by luck
    var AWAY_CAP = 8 * 3600, AWAY_RATE = 0.5, LIMIT = 1e300;
    var MACHINE = { every: 4, power: [0, 1, 2, 4, 6, 8, 10], cost: [300, 9000, 2.5e5, 8e6, 3e8, 1e10] };
    var HISTORY = ['wohler', 'goodyear', 'kekule', 'baekeland', 'staudinger', 'gibson', 'carothers', 'whinfield', 'ziegler', 'natta'], HISTORY_STEP = 7;

    var POLY = {}, IDS = POLYMERS.map(function (p, i) { p.i = i; POLY[p.id] = p; return p.id; });
    function zeros(list) { var o = {}; list.forEach(function (k) { o[k] = 0; }); return o; }
    function place(id) { return PLACES.filter(function (p) { return p.id === id; })[0] || PLACES[0]; }
    function count(o) { return Object.keys(o).filter(function (k) { return o[k]; }).length; }

    // Tasks of one batch, one at a time, always in this order. now() → [done, of]; nothing counts down or is lost.
    function builtBy(s, test) { return Object.keys(s.did.built).filter(test).length; }
    var TASKS = [
        { id: 'tap', stars: 1, now: function (s) { return [s.did.taps, 15]; } },
        { id: 'chains', stars: 1, now: function (s) { return [s.n.pe, 5]; } },
        { id: 'build', stars: 2, now: function (s) { return [s.did.built.propylene ? 1 : 0, 1]; } },
        { id: 'pp', stars: 1, now: function (s) { return [s.n.pp, 3]; } },
        { id: 'thing', stars: 2, now: function (s) { return [count(s.made), 1]; } },
        { id: 'drift', stars: 1, now: function (s) { return [s.did.drifts, 1]; } },
        { id: 'shape', stars: 2, now: function (s) { return [count(s.shape), 1]; } },
        { id: 'way', stars: 1, now: function (s) { return [s.did.ways, 1]; } },
        { id: 'group', stars: 3, now: function (s) { return [builtBy(s, functional), 2]; } },
        { id: 'kinds', stars: 3, now: function (s) { return [kinds(s), 5]; } },
        { id: 'shapes', stars: 3, now: function (s) { return [count(s.shape), 4]; } },
        { id: 'ways', stars: 3, now: function (s) { return [waysReady(s), 3]; } },
        { id: 'things', stars: 4, now: function (s) { return [count(s.made), 4]; } },
        { id: 'all', stars: 3, now: function (s) { return [kinds(s), 8]; } },
    ];
    var MAX_STARS = TASKS.reduce(function (a, q) { return a + q.stars; }, 0);

    function freshBatch(s, where) {
        s.place = where; s.pts = 0; s.total = 0; s.time = 0; s.n = zeros(IDS); s.n.pe = 1; s.seen.pe = 1; s.shape = zeros(IDS); s.made = {};
        s.way = 'open'; s.drift = DRIFT_EVERY * 0.6; s.machine = 0; s.drip = 0; s.task = 0; s.stars = 0; s.did = { taps: 0, ways: 0, drifts: 0, built: {} };
        s.mol = blank(); return s;
    }
    function fresh() { return freshBatch({ v: 1, pellets: 0, batches: 0, best: 0, bestBy: {}, book: { ethylene: 1 }, seen: zeros(IDS), seenShape: zeros(IDS), seenThing: {} }, 'kitchen'); }

    function openPoly(s, id) { return POLY[id].needs.every(function (m) { return s.book[m]; }); }
    /** Substances still to be built before this polymer can grow. */
    function missing(s, id) { return POLY[id].needs.filter(function (m) { return !s.book[m]; }); }
    function milestones(n) { return MILESTONES.filter(function (m) { return n >= m; }).length; }
    function nextMilestone(n) { return MILESTONES.filter(function (m) { return n < m; })[0] || null; }
    function kinds(s) { return IDS.filter(function (id) { return s.n[id] > 0; }).length; }
    function waysReady(s) { return WAYS.filter(function (w) { return IDS.some(function (id) { return POLY[id].way === w && s.n[id] >= SHAPE_AT; }); }).length; }
    /** Points per second of one chain, everything counted. */
    function perChain(s, id) {
        var p = POLY[id], m = p.rate * Math.pow(2, milestones(s.n[id]));
        if (s.shape[id]) m *= SHAPE_MULT; if (s.way === p.way) m *= WAY_BOOST;
        return m * (place(s.place).boost[id] || 1) * Math.pow(THING_BOOST, count(s.made)) * (1 + PAGE_BONUS * count(s.book)) * (1 + PELLET_BONUS * s.pellets);
    }
    function rate(s) { return Math.min(LIMIT, IDS.reduce(function (a, id) { return a + (s.n[id] ? s.n[id] * perChain(s, id) : 0); }, 0)); }
    function tapValue(s) { return Math.max(1, 1 + PELLET_BONUS * s.pellets + rate(s) * 0.06); }
    function machineValue(s) { return tapValue(s) * MACHINE.power[s.machine]; }
    function income(s) { return Math.min(LIMIT, rate(s) + machineValue(s) / MACHINE.every); }
    function earn(s, v) { s.pts = Math.min(LIMIT, s.pts + v); s.total = Math.min(LIMIT, s.total + v); return v; }
    function cost(s, id, k) { return Math.ceil(POLY[id].cost * Math.pow(GROWTH, s.n[id]) * (Math.pow(GROWTH, k) - 1) / (GROWTH - 1) - 1e-9); }
    function maxBuy(s, id) { var k = Math.max(0, Math.floor(Math.log(s.pts * (GROWTH - 1) / (POLY[id].cost * Math.pow(GROWTH, s.n[id])) + 1) / Math.log(GROWTH) + 1e-9)); while (k > 0 && cost(s, id, k) > s.pts) k--; return k; }
    function buy(s, id, k) { var price = cost(s, id, k); if (!(k > 0) || !openPoly(s, id) || price > s.pts) return false; s.pts -= price; s.n[id] += k; s.seen[id] = 1; return true; }
    function shapeCost(id) { return POLY[id].cost * SHAPE_COST; }
    function shapeOpen(s, id) { return !s.shape[id] && s.n[id] >= SHAPE_AT; }
    function buyShape(s, id) { if (!shapeOpen(s, id) || s.pts < shapeCost(id)) return false; s.pts -= shapeCost(id); s.shape[id] = 1; s.seenShape[id] = 1; return true; }
    function machineCost(s) { return s.machine < MACHINE.cost.length ? MACHINE.cost[s.machine] : null; }
    function buyMachine(s) { var c = machineCost(s); if (c === null || s.pts < c) return false; s.pts -= c; s.machine++; return true; }
    function setWay(s, w) { if (WAYS.indexOf(w) < 0 || w === s.way) return false; s.way = w; s.did.ways++; return true; }
    /** Points per second of one polymer now and after a purchase: the row shows both. */
    function preview(s, id, k, shape) {
        var next = Object.assign({}, s, { n: Object.assign({}, s.n), shape: Object.assign({}, s.shape) }); next.n[id] += k || 0; if (shape) next.shape[id] = 1;
        return [s.n[id] * perChain(s, id), next.n[id] * perChain(next, id)];
    }

    /** Writes a substance down. The first time it brings points too; again in a later batch it only counts for the task. */
    function record(s, id) {
        var first = !s.book[id], again = !s.did.built[id]; s.book[id] = 1; s.did.built[id] = 1;
        return { id: id, first: first, again: again, points: first ? earn(s, Math.max(20, rate(s) * 20)) : 0, opens: first ? IDS.filter(function (p) { return POLY[p].needs.indexOf(id) >= 0 && openPoly(s, p); }) : [] };
    }
    /** Call after every change on the bench: is it something of the notebook? */
    function check(s) { var id = name(s.mol); return id ? record(s, id) : null; }
    /** Two substances join and let go of water. Returns what was written down, or null. */
    function joined(a, b) { var r = SUBSTANCES.filter(function (q) { return q.from && (q.from[0] === a && q.from[1] === b || q.from[0] === b && q.from[1] === a); })[0]; return r ? r.id : ''; }
    function join(s, a, b) { var id = s.book[a] && s.book[b] && joined(a, b); return id ? record(s, id) : null; }
    var JOINERS = SUBSTANCES.filter(function (s) { return SUBSTANCES.some(function (q) { return q.from && q.from.indexOf(s.id) >= 0; }); }).map(function (s) { return s.id; });
    /** Which substance to suggest next: what the next polymer waits for, then the rest of the notebook. */
    function nextTarget(s) {
        var q = task(s); if (q && q.id === 'build') return 'propylene';
        var p = IDS.filter(function (id) { return !openPoly(s, id); })[0]; if (p) return missing(s, p)[0];
        var rest = SUBSTANCES.filter(function (x) { return x.build && !s.book[x.id]; })[0]; if (rest) return rest.id;
        return SUBSTANCES.filter(function (x) { return x.build && functional(x.id) && !s.did.built[x.id]; })[0] ? SUBSTANCES.filter(function (x) { return x.build && functional(x.id) && !s.did.built[x.id]; })[0].id : 'ethanol';
    }

    /** Needs MAKE_AT chains of the material and takes none of them: a right material makes the thing, a wrong one costs nothing. */
    function make(s, thing, id) {
        if (place(s.place).things.indexOf(thing) < 0 || s.made[thing] || s.n[id] < MAKE_AT) return null;
        if (THINGS[thing].indexOf(id) < 0) return { ok: false };
        s.made[thing] = 1; s.seenThing[thing] = 1; return { ok: true, points: earn(s, Math.max(20, rate(s) * 20)) };
    }
    function driftValue(s) { return Math.max(15, rate(s) * 12); }
    function takeDrift(s) { s.did.drifts++; return earn(s, driftValue(s)); }
    function tap(s) { s.did.taps++; return earn(s, tapValue(s)); }
    function step(s, dt) {
        var out = []; earn(s, rate(s) * dt); s.time += dt;
        if (s.machine) { s.drip += dt; if (s.drip >= MACHINE.every) { s.drip %= MACHINE.every; out.push({ type: 'machine', value: earn(s, machineValue(s)) }); } }
        if (s.n.pe >= 5 || s.total > 200) { s.drift -= dt; if (s.drift <= 0) { s.drift += DRIFT_EVERY; out.push({ type: 'drift' }); } }
        return out;
    }
    /** Away: half speed, at most eight hours, nothing ever lost. */
    function away(s, sec) { var t = Math.max(0, Math.min(AWAY_CAP, sec || 0)); return { seconds: t, amount: earn(s, income(s) * t * AWAY_RATE), capped: sec > AWAY_CAP }; }

    function task(s) { var q = TASKS[s.task]; if (!q) return null; var p = q.now(s); return { id: q.id, stars: q.stars, done: Math.min(p[0], p[1]), of: p[1] }; }
    function finishTask(s) { var q = task(s); if (!q || q.done < q.of) return null; s.stars += q.stars; s.task++; return q; }
    /** Where "Go to" leads for the task being done: { at, id }. */
    function guide(s) {
        var q = task(s); if (!q) return null;
        function grow(id) { return openPoly(s, id) ? { at: 'poly', id: id } : { at: 'bench', id: missing(s, id)[0] }; }
        switch (q.id) {
            case 'tap': return { at: 'chain' };
            case 'chains': return grow('pe'); case 'pp': return grow('pp');
            case 'build': return { at: 'bench', id: 'propylene' };
            case 'group': return { at: 'bench', id: SUBSTANCES.filter(function (x) { return x.build && functional(x.id) && !s.did.built[x.id]; })[0].id };
            case 'thing': case 'things':
                var t = place(s.place).things.filter(function (x) { return !s.made[x]; }), ready = t.filter(function (x) { return THINGS[x].some(function (id) { return s.n[id] >= MAKE_AT; }); })[0];
                return ready ? { at: 'thing', id: ready } : grow(THINGS[t[0]][0]);
            case 'drift': return { at: 'drift' };
            case 'way': return { at: 'way' };
            case 'shape': case 'shapes': var open = IDS.filter(function (id) { return shapeOpen(s, id); })[0]; return open ? { at: 'shape', id: open } : grow(IDS.filter(function (id) { return !s.shape[id]; })[0]);
            case 'kinds': case 'all': return grow(IDS.filter(function (id) { return !s.n[id]; })[0]);
            case 'ways': var w = WAYS.filter(function (x) { return !IDS.some(function (id) { return POLY[id].way === x && s.n[id] >= SHAPE_AT; }); })[0]; return grow(IDS.filter(function (id) { return POLY[id].way === w; })[0]);
        }
        return null;
    }

    // The notebook: 30 substances, 10 polymers, 10 ways to shape them, 20 things.
    var PAGES = SUBSTANCES.length + IDS.length * 2 + THING_IDS.length;
    function pages(s) { return count(s.book) + count(s.seen) + count(s.seenShape) + count(s.seenThing); }
    function historyNeed(i) { return (i + 1) * HISTORY_STEP; }
    function historyOpen(s) { var n = pages(s); return HISTORY.filter(function (h, i) { return n >= historyNeed(i); }); }

    var MASS = { C: 12, H: 1, N: 14, O: 16, Cl: 35.5 };
    /** Relative mass from counted atoms, with the rounded values of the school book. */
    function massOf(n) { return Object.keys(n).reduce(function (a, k) { return a + MASS[k] * n[k]; }, 0); }

    function pelletsFor(s) { return Math.floor(Math.pow(s.total / PELLET_UNIT, 0.36)); }
    function canPack(s) { return kinds(s) >= MIN_KINDS && pelletsFor(s) >= 1; }
    function score(s) { return s.stars; }
    function placeOpen(s, id) { return s.pellets >= place(id).need; }
    /** Ends the batch: the round is over and has a score. The caller then calls start() with the next place. */
    function pack(s) {
        if (!canPack(s)) return null; while (finishTask(s));
        var gained = pelletsFor(s), r = { score: s.stars, pellets: gained, record: s.stars > s.best && s.best > 0, kinds: kinds(s), things: count(s.made), n: Object.assign({}, s.n), time: s.time, place: s.place };
        s.pellets += gained; s.batches++; s.best = Math.max(s.best, r.score); s.bestBy[s.place] = Math.max(s.bestBy[s.place] || 0, r.score); freshBatch(s, s.place); return r;
    }
    function start(s, id) { freshBatch(s, placeOpen(s, id) ? place(id).id : 'kitchen'); }

    /** A saved game from this device, or null. Anything odd is dropped, never trusted. */
    function load(text) {
        var raw; try { raw = JSON.parse(text); } catch (e) { return null; } if (!raw || raw.v !== 1) return null;
        var s = fresh(); function good(x) { return typeof x === 'number' && isFinite(x) && x >= 0; }
        ['pellets', 'batches', 'best', 'pts', 'total', 'time', 'task', 'drift', 'drip'].forEach(function (k) { if (good(raw[k])) s[k] = raw[k]; });
        s.pellets = Math.floor(s.pellets); s.batches = Math.floor(s.batches); s.drift = Math.min(DRIFT_EVERY, s.drift); s.drip = Math.min(MACHINE.every, s.drip); s.best = Math.min(MAX_STARS, Math.floor(s.best)); s.task = Math.min(TASKS.length, Math.floor(s.task));
        s.stars = TASKS.slice(0, s.task).reduce(function (a, q) { return a + q.stars; }, 0);
        if (good(raw.machine)) s.machine = Math.min(MACHINE.cost.length, Math.floor(raw.machine));
        IDS.forEach(function (id) { if (raw.n && good(raw.n[id])) s.n[id] = Math.min(1e5, Math.floor(raw.n[id])); ['shape', 'seen', 'seenShape'].forEach(function (k) { if (raw[k] && raw[k][id]) s[k][id] = 1; }); });
        s.place = place(raw.place).id; if (WAYS.indexOf(raw.way) >= 0) s.way = raw.way;
        SUBSTANCES.forEach(function (x) { if (raw.book && raw.book[x.id]) s.book[x.id] = 1; if (raw.did && raw.did.built && raw.did.built[x.id]) s.did.built[x.id] = 1; });
        THING_IDS.forEach(function (t) { if (raw.seenThing && raw.seenThing[t]) s.seenThing[t] = 1; if (raw.made && raw.made[t] && place(s.place).things.indexOf(t) >= 0) s.made[t] = 1; });
        ['taps', 'ways', 'drifts'].forEach(function (k) { if (raw.did && good(raw.did[k])) s.did[k] = Math.floor(raw.did[k]); });
        PLACES.forEach(function (p) { if (raw.bestBy && good(raw.bestBy[p.id])) s.bestBy[p.id] = Math.min(MAX_STARS, Math.floor(raw.bestBy[p.id])); });
        var m = raw.mol; // rebuilt step by step with the rules of the bench, so an impossible one cannot come back
        if (m && Array.isArray(m.g) && Array.isArray(m.b) && m.g.length >= 1 && m.g.length <= MAX_C && m.b.length === m.g.length - 1) {
            var ok = true, r = blank(); for (var i = 1; i < m.g.length; i++) ok = ok && addCarbon(r);
            m.b.forEach(function (n, i) { for (var k = 1; k < n && k < 3; k++) ok = turnBond(r, i) && ok; });
            m.g.forEach(function (list, i) { (Array.isArray(list) ? list : [0]).forEach(function (k) { ok = toggleGroup(r, i, k) && ok; }); }); if (ok) s.mol = r;
        }
        s.at = good(raw.at) ? raw.at : 0; return s;
    }
    function save(s, now) { s.at = now; return JSON.stringify(s); }

    var api = {
        MAX_C: MAX_C, GROUPS: GROUPS, GROUP_IDS: GROUP_IDS, blank: blank, mol: mol, hydrogens: hydrogens, addCarbon: addCarbon, cutCarbon: cutCarbon, turnBond: turnBond, toggleGroup: toggleGroup, key: key, atoms: atoms, formula: formula, sub: sub, condensed: condensed, families: families, name: name,
        SUBSTANCES: SUBSTANCES, substance: function (id) { return SUB[id]; }, atomsOf: atomsOf, functional: functional, record: record, check: check, joined: joined, join: join, JOINERS: JOINERS, nextTarget: nextTarget,
        POLYMERS: POLYMERS, polymer: function (id) { return POLY[id]; }, WAYS: WAYS, PLACES: PLACES, place: place, THINGS: THINGS, THING_IDS: THING_IDS, openPoly: openPoly, missing: missing,
        MILESTONES: MILESTONES, WAY_BOOST: WAY_BOOST, THING_BOOST: THING_BOOST, SHAPE_MULT: SHAPE_MULT, SHAPE_AT: SHAPE_AT, MAKE_AT: MAKE_AT, PAGE_BONUS: PAGE_BONUS, PELLET_BONUS: PELLET_BONUS, MIN_KINDS: MIN_KINDS, DRIFT_EVERY: DRIFT_EVERY, AWAY_CAP: AWAY_CAP, AWAY_RATE: AWAY_RATE, MACHINE: MACHINE,
        fresh: fresh, rate: rate, perChain: perChain, tapValue: tapValue, machineValue: machineValue, income: income, cost: cost, maxBuy: maxBuy, buy: buy, shapeCost: shapeCost, shapeOpen: shapeOpen, buyShape: buyShape, machineCost: machineCost, buyMachine: buyMachine, setWay: setWay, preview: preview, nextMilestone: nextMilestone, kinds: kinds, count: count,
        make: make, driftValue: driftValue, takeDrift: takeDrift, tap: tap, step: step, away: away, TASKS: TASKS, MAX_STARS: MAX_STARS, task: task, finishTask: finishTask, guide: guide,
        PAGES: PAGES, pages: pages, HISTORY: HISTORY, historyNeed: historyNeed, historyOpen: historyOpen, MASS: MASS, massOf: massOf,
        pelletsFor: pelletsFor, canPack: canPack, score: score, placeOpen: placeOpen, pack: pack, start: start, load: load, save: save,
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CarbonCore = api;
})(this);
