/**
 * Chip Ghép Phân Tử · rules without a screen (docs/nghiep-vu/81-molecule-lab.md). Game9K's own code.
 *
 * A school chemistry bench. The player joins atoms by their valence, finds the numbers that balance
 * thirteen real reactions, and lets flasks of them run. One flask of a reaction feeds another by the
 * real numbers of its equation (one run of copper makes 2 CuO, one run with acid uses 1 CuO), so the
 * bench only runs at full speed when those numbers fit. A round is one session on the bench; its score
 * is the stars of its tasks, never the samples, so a newcomer can reach the same score as anyone.
 *
 * Nothing here reads a clock or draws: step(state, seconds) moves the world. There is no chance at all.
 */
(function (root) {
    'use strict';

    // ─── Matter ──────────────────────────────────────────────────────────────
    /** Rounded atomic masses, as in the textbooks (amu). */
    var MASS = { H: 1, C: 12, N: 14, O: 16, Na: 23, Al: 27, S: 32, Cl: 35.5, Ca: 40, Fe: 56, Cu: 64, Zn: 65 };
    /** Valence of the five atoms on the building table: how many hands each has. */
    var HANDS = { H: 1, O: 2, N: 3, C: 4, Cl: 1 };
    var TRAY = [{ el: 'H', at: 0 }, { el: 'O', at: 0 }, { el: 'C', at: 2 }, { el: 'N', at: 4 }, { el: 'Cl', at: 4 }];
    /** [atoms], [[i, j, order]]: real structures, every hand held. */
    var MOLECULES = [
        { id: 'H2O', atoms: ['O', 'H', 'H'], bonds: [[0, 1, 1], [0, 2, 1]] },
        { id: 'H2', atoms: ['H', 'H'], bonds: [[0, 1, 1]] },
        { id: 'O2', atoms: ['O', 'O'], bonds: [[0, 1, 2]] },
        { id: 'CO2', atoms: ['C', 'O', 'O'], bonds: [[0, 1, 2], [0, 2, 2]] },
        { id: 'CH4', atoms: ['C', 'H', 'H', 'H', 'H'], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
        { id: 'HCl', atoms: ['H', 'Cl'], bonds: [[0, 1, 1]] },
        { id: 'N2', atoms: ['N', 'N'], bonds: [[0, 1, 3]] },
        { id: 'NH3', atoms: ['N', 'H', 'H', 'H'], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
    ];
    var MOL = {}; MOLECULES.forEach(function (m) { MOL[m.id] = m; });

    /**
     * l → r with the smallest whole numbers. needs: a molecule to build first.
     * cost: first flask; rate: samples each second per flask; boost: its real way to go faster.
     */
    var REACTIONS = [
        { id: 'fes', l: [['Fe', 1], ['S', 1]], r: [['FeS', 1]], cost: 10, rate: 0.4 },
        { id: 'electro', l: [['H2O', 2]], r: [['H2', 2], ['O2', 1]], needs: 'H2O', cost: 70, rate: 1.6 },
        { id: 'copper', l: [['Cu', 2], ['O2', 1]], r: [['CuO', 2]], needs: 'O2', cost: 650, rate: 9 },
        { id: 'zinc', l: [['Zn', 1], ['HCl', 2]], r: [['ZnCl2', 1], ['H2', 1]], needs: 'HCl', cost: 5200, rate: 44 },
        { id: 'copperacid', l: [['CuO', 1], ['H2SO4', 1]], r: [['CuSO4', 1], ['H2O', 1]], cost: 4e4, rate: 250 },
        { id: 'lime', l: [['CaCO3', 1]], r: [['CaO', 1], ['CO2', 1]], needs: 'CO2', cost: 2.8e5, rate: 1300 },
        { id: 'alu', l: [['Al', 4], ['O2', 3]], r: [['Al2O3', 2]], cost: 2.2e6, rate: 9500 },
        { id: 'photo', l: [['CO2', 6], ['H2O', 6]], r: [['C6H12O6', 1], ['O2', 6]], cost: 1.6e7, rate: 62000 },
        { id: 'ironcopper', l: [['Fe', 1], ['CuSO4', 1]], r: [['FeSO4', 1], ['Cu', 1]], cost: 1.3e8, rate: 4e5 },
        { id: 'slake', l: [['CaO', 1], ['H2O', 1]], r: [['Ca(OH)2', 1]], cost: 1.1e9, rate: 2.8e6 },
        { id: 'cuoh', l: [['CuSO4', 1], ['NaOH', 2]], r: [['Cu(OH)2', 1], ['Na2SO4', 1]], cost: 9e9, rate: 2e7 },
        { id: 'limewater', l: [['Ca(OH)2', 1], ['CO2', 1]], r: [['CaCO3', 1], ['H2O', 1]], cost: 8e10, rate: 1.5e8 },
        { id: 'feoh', l: [['FeCl3', 1], ['NaOH', 3]], r: [['Fe(OH)3', 1], ['NaCl', 3]], cost: 7e11, rate: 1.2e9 },
    ];
    var IDS = REACTIONS.map(function (r) { return r.id; }), BY = {}; REACTIONS.forEach(function (r) { BY[r.id] = r; });
    /** Substances that must come from other flasks; everything else stands ready in the cupboard. */
    var FED = ['O2', 'CO2', 'CuO', 'CuSO4', 'CaO', 'Ca(OH)2'];
    /** Sources before users: no flask feeds itself, however long the chain. */
    var FLOW = ['fes', 'electro', 'zinc', 'lime', 'feoh', 'slake', 'photo', 'limewater', 'copper', 'alu', 'copperacid', 'ironcopper', 'cuoh'];

    /** 'Ca(OH)2' → { Ca: 1, O: 2, H: 2 } */
    function count(formula) {
        var stack = [{}], re = /([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/g, m;
        while ((m = re.exec(formula))) {
            var top = stack[stack.length - 1];
            if (m[1]) top[m[1]] = (top[m[1]] || 0) + (m[2] ? +m[2] : 1);
            else if (m[3]) stack.push({});
            else { var g = stack.pop(), k = m[4] ? +m[4] : 1, under = stack[stack.length - 1]; Object.keys(g).forEach(function (e) { under[e] = (under[e] || 0) + g[e] * k; }); }
        }
        return stack[0];
    }
    function mass(formula) { var c = count(formula); return Object.keys(c).reduce(function (a, e) { return a + MASS[e] * c[e]; }, 0); }
    function side(list, coefs, from) {
        var out = {};
        list.forEach(function (t, i) { var c = count(t[0]); Object.keys(c).forEach(function (e) { out[e] = (out[e] || 0) + c[e] * coefs[from + i]; }); });
        return out;
    }
    /** What the scale shows for the numbers the player has chosen. */
    function weigh(id, coefs) {
        var r = BY[id], L = side(r.l, coefs, 0), R = side(r.r, coefs, r.l.length), els = Object.keys(count(r.l.map(function (t) { return t[0]; }).join('')));
        function kg(s) { return Object.keys(s).reduce(function (a, e) { return a + MASS[e] * s[e]; }, 0); }
        var rows = els.map(function (e) { return { el: e, l: L[e] || 0, r: R[e] || 0 }; }), answer = r.l.concat(r.r).map(function (t) { return t[1]; });
        var even = coefs.every(function (c) { return c > 0; }) && rows.every(function (x) { return x.l === x.r; });
        return { rows: rows, left: kg(L), right: kg(R), even: even, smallest: even && coefs.every(function (c, i) { return c === answer[i]; }), times: even ? coefs[0] / answer[0] : 0 };
    }

    // ─── Building by valence ─────────────────────────────────────────────────
    function table() { return { atoms: [], bonds: [] }; }
    function used(t, i) { return t.bonds.reduce(function (a, b) { return a + (b[0] === i || b[1] === i ? b[2] : 0); }, 0); }
    function freeHands(t, i) { return HANDS[t.atoms[i]] - used(t, i); }
    var TABLE_MAX = 12;
    function addAtom(t, el) { if (t.atoms.length >= TABLE_MAX || !HANDS[el]) return false; t.atoms.push(el); return true; }
    /** Joins one hand of each; asked again for the same two it makes a double or triple bond. */
    function join(t, i, j) {
        if (i === j || freeHands(t, i) < 1 || freeHands(t, j) < 1) return false;
        var b = t.bonds.filter(function (x) { return (x[0] === i && x[1] === j) || (x[0] === j && x[1] === i); })[0];
        if (b) { if (b[2] >= 3) return false; b[2]++; } else t.bonds.push([i, j, 1]);
        return true;
    }
    function group(t, i) {
        var seen = [i], todo = [i];
        while (todo.length) { var a = todo.pop(); t.bonds.forEach(function (b) { var o = b[0] === a ? b[1] : b[1] === a ? b[0] : -1; if (o >= 0 && seen.indexOf(o) < 0) { seen.push(o); todo.push(o); } }); }
        return seen;
    }
    function shape(atoms, bonds) {
        return atoms.map(function (el, i) {
            return el + ':' + bonds.filter(function (b) { return b[0] === i || b[1] === i; }).map(function (b) { return atoms[b[0] === i ? b[1] : b[0]] + b[2]; }).sort().join('');
        }).sort().join('|');
    }
    var SHAPES = {}; MOLECULES.forEach(function (m) { SHAPES[shape(m.atoms, m.bonds)] = m.id; });
    /** The group holding atom i: null while a hand is free, else { id or null when the notebook does not have it, atoms }. */
    function finished(t, i) {
        var g = group(t, i);
        if (g.length < 2 || g.some(function (a) { return freeHands(t, a) > 0; })) return null;
        var at = {}; g.forEach(function (a, k) { at[a] = k; });
        var bonds = t.bonds.filter(function (b) { return at[b[0]] !== undefined; }).map(function (b) { return [at[b[0]], at[b[1]], b[2]]; });
        return { id: SHAPES[shape(g.map(function (a) { return t.atoms[a]; }), bonds)] || null, atoms: g };
    }
    /** The element with the most free hands on the table, other than `not`; '' when there is none. */
    function spare(t, not) {
        var best = '', most = 0;
        t.atoms.forEach(function (el, i) { var n = freeHands(t, i); if (el !== not && n > most) { most = n; best = el; } });
        return best;
    }
    /** The right atoms for a molecule of the notebook, but some hands are still free: a second or third link is missing. */
    function nearly(t, i) {
        var g = group(t, i); if (g.length < 2 || !g.some(function (a) { return freeHands(t, a) > 0; })) return null;
        var have = g.map(function (a) { return t.atoms[a]; }).sort().join();
        return MOLECULES.filter(function (m) { return m.atoms.slice().sort().join() === have; }).map(function (m) { return m.id; })[0] || null;
    }
    function take(t, list) {
        var keep = t.atoms.map(function (e, i) { return i; }).filter(function (i) { return list.indexOf(i) < 0; }), to = {};
        keep.forEach(function (i, k) { to[i] = k; });
        t.bonds = t.bonds.filter(function (b) { return to[b[0]] !== undefined && to[b[1]] !== undefined; }).map(function (b) { return [to[b[0]], to[b[1]], b[2]]; });
        t.atoms = keep.map(function (i) { return t.atoms[i]; });
        return keep;
    }

    // ─── pH: a real strong acid and base, 0.01 mol/L each ────────────────────
    var DROP = 0.05, CONC = 0.01; // mL, mol/L
    var CUPS = [212, 187, 236, 164, 205]; // acid in the cup, counted in drops of 0.05 mL
    function phOf(acidDrops, baseDrops) {
        var x = CONC * (acidDrops - baseDrops) / (acidDrops + baseDrops); // surplus of H+ over OH−
        return -Math.log(x >= 0 ? (x + Math.sqrt(x * x + 4e-14)) / 2 : 1e-14 / ((-x + Math.sqrt(x * x + 4e-14)) / 2)) / Math.LN10;
    }
    /** Everyday liquids, most acid first. Rounded: the real value changes from bottle to bottle. */
    var LIQUIDS = [{ id: 'lemon', ph: 2 }, { id: 'vinegar', ph: 2.5 }, { id: 'rain', ph: 5.6 }, { id: 'milk', ph: 6.7 }, { id: 'water', ph: 7 }, { id: 'soda', ph: 8.5 }, { id: 'limewater', ph: 12.4 }];
    var METALS = ['Mg', 'Zn', 'Fe', 'Cu'];

    // ─── Bench ───────────────────────────────────────────────────────────────
    var GROW = 1.14, MILES = [10, 25, 50, 100, 150, 200, 300, 400], BOOST_AT = 10, BOOST_MULT = 3, HOME_BOOST = 1.5;
    var BOOK_BONUS = 0.03, PAGE_BONUS = 0.06, PAGE_UNIT = 1e5, AWAY_CAP = 8 * 3600, AWAY_RATE = 0.5;
    var HOMES = [
        { id: 'class', at: 0, helps: ['fes', 'electro', 'zinc'], task: ['electro', 15] },
        { id: 'stone', at: 2, helps: ['lime', 'slake', 'limewater'], task: ['lime', 15] },
        { id: 'copper', at: 6, helps: ['copper', 'copperacid', 'ironcopper', 'cuoh'], task: ['copperacid', 15] },
        { id: 'garden', at: 15, helps: ['photo', 'electro'], task: ['photo', 5] },
    ];
    function home(id) { return HOMES.filter(function (h) { return h.id === id; })[0]; }

    function zero(ids) { var o = {}; ids.forEach(function (i) { o[i] = 0; }); return o; }
    var MOL_IDS = MOLECULES.map(function (m) { return m.id; });
    function fresh() {
        return {
            v: 1, home: 'class', samples: 0, total: 0, time: 0, task: 0, stars: 0,
            n: zero(IDS), boost: zero(IDS), solved: zero(IDS), built: zero(MOL_IDS),
            did: { taps: 0, fed: 0, ph: 0, metals: 0 },
            // kept from session to session
            pages: 0, sessions: 0, best: 0, bestBy: {}, book: zero(MOL_IDS), known: zero(IDS), at: 0,
        };
    }
    function made(s) { return MOL_IDS.filter(function (i) { return s.built[i]; }).length; }
    function booked(s) { return MOL_IDS.filter(function (i) { return s.book[i]; }).length + IDS.filter(function (i) { return s.known[i]; }).length; }
    var BOOK_TOTAL = MOL_IDS.length + IDS.length;
    function atomOpen(s, el) { var a = TRAY.filter(function (x) { return x.el === el; })[0]; return !!a && made(s) >= a.at; }

    /** Runs of each reaction that really happen, 0–1 of full speed, by what the other flasks make. */
    function flow(s, extra) {
        var n = {}, ratio = {}, supply = {}, want = {};
        IDS.forEach(function (i) { n[i] = s.n[i] + (extra && extra.id === i ? extra.k : 0); });
        FED.forEach(function (f) { supply[f] = 0; want[f] = 0; });
        IDS.forEach(function (i) { BY[i].l.forEach(function (t) { if (want[t[0]] !== undefined) want[t[0]] += t[1] * n[i]; }); });
        FLOW.forEach(function (i) {
            ratio[i] = BY[i].l.reduce(function (a, t) { return want[t[0]] ? Math.min(a, supply[t[0]] / want[t[0]]) : a; }, 1);
            BY[i].r.forEach(function (t) { if (supply[t[0]] !== undefined) supply[t[0]] += t[1] * n[i] * ratio[i]; });
        });
        return { ratio: ratio, supply: supply, want: want };
    }
    /** The substance a reaction is short of, or ''. */
    function shortOf(s, id) {
        if (!s.n[id]) return '';
        var f = flow(s), worst = '', low = 0.9999;
        BY[id].l.forEach(function (t) { if (f.want[t[0]]) { var q = f.supply[t[0]] / f.want[t[0]]; if (q < low) { low = q; worst = t[0]; } } });
        return worst;
    }
    function sourceOf(f) { return f === 'O2' ? 'electro' : f === 'CO2' ? 'lime' : IDS.filter(function (i) { return BY[i].r.some(function (t) { return t[0] === f; }); })[0]; }
    function uses(id) { return BY[id].l.filter(function (t) { return FED.indexOf(t[0]) >= 0; }); }
    function allFed(s) { var f = flow(s), some = false; return IDS.every(function (i) { if (s.n[i] && uses(i).length) some = true; return !s.n[i] || f.ratio[i] > 0.9999; }) && some; }

    function miles(n) { return MILES.filter(function (m) { return n >= m; }).length; }
    function nextMile(n) { return MILES.filter(function (m) { return n < m; })[0] || 0; }
    function perFlask(s, id, n, boost) {
        return BY[id].rate * Math.pow(2, miles(n)) * (boost ? BOOST_MULT : 1) * (home(s.home).helps.indexOf(id) >= 0 ? HOME_BOOST : 1) * (1 + BOOK_BONUS * booked(s)) * (1 + PAGE_BONUS * s.pages);
    }
    function income(s, extra, boosted) {
        var f = flow(s, extra);
        return IDS.reduce(function (a, i) { var n = s.n[i] + (extra && extra.id === i ? extra.k : 0); return n ? a + n * f.ratio[i] * perFlask(s, i, n, s.boost[i] || boosted === i) : a; }, 0);
    }
    /** Samples each second from one reaction, now or with k more flasks. */
    function rate(s, id, k) { var n = s.n[id] + (k || 0); return n ? n * flow(s, { id: id, k: k || 0 }).ratio[id] * perFlask(s, id, n, s.boost[id]) : 0; }
    function earn(s, x) { s.samples += x; s.total += x; }

    /** Open to be balanced: the one before is solved and its molecule has been built. */
    function opened(s, id) { var k = IDS.indexOf(id); return k === 0 || !!s.solved[IDS[k - 1]]; }
    function needs(s, id) { var m = BY[id].needs; return m && !s.built[m] ? m : ''; }
    /** Checks the player's numbers. Only the smallest whole numbers are kept. */
    function solve(s, id, coefs) {
        if (s.solved[id] || !opened(s, id) || needs(s, id) || !weigh(id, coefs).smallest) return 0;
        s.solved[id] = 1; s.known[id] = 1;
        var gift = Math.max(BY[id].cost < 100 ? 12 : 0, 10 * income(s)); earn(s, gift);
        return Math.max(1, gift);
    }
    function build(s, id) {
        var first = !s.built[id]; s.built[id] = 1; s.book[id] = 1;
        var gift = first ? 10 + 10 * income(s) : 0; earn(s, gift);
        return { first: first, gift: gift };
    }
    function cost(s, id, k) { return BY[id].cost * Math.pow(GROW, s.n[id]) * (Math.pow(GROW, k || 1) - 1) / (GROW - 1); }
    function maxBuy(s, id) { return s.solved[id] ? Math.max(0, Math.floor(Math.log(s.samples * (GROW - 1) / (BY[id].cost * Math.pow(GROW, s.n[id])) + 1) / Math.log(GROW) + 1e-9)) : 0; }
    function buy(s, id, k) { var c = cost(s, id, k); if (!s.solved[id] || k < 1 || c > s.samples) return false; s.samples -= c; s.n[id] += k; return true; }
    function boostCost(id) { return BY[id].cost * 40; }
    function boostOpen(s, id) { return s.n[id] >= BOOST_AT && !s.boost[id]; }
    function buyBoost(s, id) { if (!boostOpen(s, id) || boostCost(id) > s.samples) return false; s.samples -= boostCost(id); s.boost[id] = 1; return true; }

    function tapValue(s) { return 1 + 0.08 * income(s); }
    /** A stir of the flask on the bench. */
    function tap(s) { var v = tapValue(s); earn(s, v); s.did.taps++; return v; }
    function neutral(s, acid, base) { var p = phOf(acid, base); if (base > 0 && p >= 6 && p <= 8) { s.did.ph++; return true; } return false; }
    function rankMetals(s, order) { if (order.join() !== METALS.join()) return false; s.did.metals++; return true; }

    function step(s, sec) { earn(s, income(s) * sec); s.time += sec; if (allFed(s)) s.did.fed += sec; }
    function away(s, sec) { var t = Math.max(0, Math.min(AWAY_CAP, sec || 0)), amount = income(s) * t * AWAY_RATE; earn(s, amount); return { seconds: t, amount: amount, capped: sec > AWAY_CAP }; }

    // ─── Tasks: 30 stars in a session ────────────────────────────────────────
    var TASKS = [
        { id: 'water', stars: 1, of: 1, done: function (s) { return s.built.H2O; } },
        { id: 'first', stars: 1, of: 1, done: function (s) { return s.solved.fes; } },
        { id: 'stir', stars: 1, of: 10, done: function (s) { return s.did.taps; } },
        { id: 'flasks', stars: 1, of: 5, done: function (s) { return s.n.fes; } },
        { id: 'split', stars: 2, of: 1, done: function (s) { return s.solved.electro; } },
        { id: 'five', stars: 2, of: 5, done: made },
        { id: 'ph', stars: 3, of: 1, done: function (s) { return s.did.ph; } },
        { id: 'black', stars: 2, of: 3, done: function (s) { return s.n.copper; } },
        { id: 'fed', stars: 3, of: 40, done: function (s) { return s.did.fed; } },
        { id: 'metals', stars: 3, of: 1, done: function (s) { return s.did.metals; } },
        { id: 'blue', stars: 2, of: 1, done: function (s) { return s.n.copperacid; } },
        { id: 'home', stars: 4, done: function (s) { return s.n[home(s.home).task[0]]; } },
        { id: 'alu', stars: 3, of: 1, done: function (s) { return s.solved.alu; } },
        { id: 'leaf', stars: 2, of: 1, done: function (s) { return s.solved.photo; } },
    ];
    var MAX_STARS = TASKS.reduce(function (a, q) { return a + q.stars; }, 0);
    function task(s) {
        var q = TASKS[s.task]; if (!q) return null;
        var of = q.id === 'home' ? home(s.home).task[1] : q.of;
        return { id: q.id, stars: q.stars, of: of, done: Math.min(of, Math.floor(q.done(s))) };
    }
    function finishTask(s) { var q = task(s); if (!q || q.done < q.of) return null; s.task++; s.stars += q.stars; return q; }

    // ─── A new session ───────────────────────────────────────────────────────
    function pagesFor(s) { return Math.floor(Math.pow(s.total / PAGE_UNIT, 0.25)); }
    function solvedCount(s) { return IDS.filter(function (i) { return s.solved[i]; }).length; }
    function canClose(s) { return solvedCount(s) >= 4 && pagesFor(s) >= 1; }
    /** Ends the round. The caller shows the result, then calls start() with the next place. */
    function close(s) {
        if (!canClose(s)) return null;
        while (finishTask(s)); // done but not yet shown
        var out = { score: s.stars, pages: pagesFor(s), record: s.stars > s.best, before: 1 + PAGE_BONUS * s.pages, opens: '' };
        var old = s.pages; s.pages += out.pages; s.sessions++; s.best = Math.max(s.best, s.stars); s.bestBy[s.home] = Math.max(s.bestBy[s.home] || 0, s.stars);
        out.after = 1 + PAGE_BONUS * s.pages;
        HOMES.forEach(function (h) { if (h.at > old && h.at <= s.pages) out.opens = h.id; });
        return out;
    }
    function homeOpen(s, id) { return s.pages >= home(id).at; }
    function start(s, id) {
        var f = fresh(); ['pages', 'sessions', 'best', 'bestBy', 'book', 'known', 'at'].forEach(function (k) { f[k] = s[k]; });
        Object.keys(f).forEach(function (k) { s[k] = f[k]; }); s.home = homeOpen(s, id) ? id : 'class';
    }

    /**
     * Big numbers as people read them: Vietnamese in words ("2,16 nghìn tỷ", 14.100 in full below 100 nghìn),
     * English with K, M, B, T. Returns [digits, unit]; short() joins them and span() writes "2,62 → 2,66 triệu".
     */
    var VI = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ', 'tỷ tỷ', 'nghìn tỷ tỷ', 'triệu tỷ tỷ', 'tỷ tỷ tỷ'], EN = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];
    function parts(n, vi) {
        function point(t) { return vi ? t.replace('.', ',') : t; }
        if (n < 1000) return [n < 10 && n % 1 > 0.05 ? point(n.toFixed(1)) : String(Math.floor(n + 1e-9)), ''];
        if (vi && n < 1e5) return [String(Math.floor(n + 1e-9)).replace(/\d{3}$/, function (t) { return '.' + t; }), ''];
        var i = Math.min(EN.length - 1, Math.floor(Math.log(n) / Math.LN10 / 3 + 1e-9)), v = n / Math.pow(1000, i);
        if (v >= 999.5 && i < EN.length - 1) { v /= 1000; i++; }
        var d = v >= 99.95 ? 0 : v >= 9.995 ? 1 : 2; return [point(d ? v.toFixed(d) : String(Math.max(100, Math.floor(v + 1e-9)))), (vi ? VI : EN)[i]];
    }
    function glue(p, vi) { return p[0] + (p[1] ? (vi ? '\u00a0' : '') + p[1] : ''); }
    function short(n, vi) { return glue(parts(n, vi), vi); }
    /** Before and after; in Vietnamese a unit both share is written once. */
    function span(a, b, vi) { var p = parts(a, vi), q = parts(b, vi); return [vi && p[1] === q[1] ? p[0] : glue(p, vi), glue(q, vi)]; }

    function load(text) {
        var raw; try { raw = JSON.parse(text); } catch (e) { return null; }
        if (!raw || raw.v !== 1) return null;
        var s = fresh(); function good(x) { return typeof x === 'number' && isFinite(x) && x >= 0; }
        ['samples', 'total', 'time', 'pages', 'sessions', 'at'].forEach(function (k) { if (good(raw[k])) s[k] = raw[k]; });
        if (good(raw.best)) s.best = Math.min(MAX_STARS, Math.floor(raw.best));
        if (good(raw.task)) s.task = Math.min(TASKS.length, Math.floor(raw.task));
        s.stars = TASKS.slice(0, s.task).reduce(function (a, q) { return a + q.stars; }, 0); // stars always follow the tasks
        ['solved', 'built', 'book', 'known', 'boost'].forEach(function (k) { Object.keys(s[k]).forEach(function (i) { if (raw[k] && raw[k][i]) s[k][i] = 1; }); });
        IDS.forEach(function (i) { if (raw.n && good(raw.n[i]) && s.solved[i]) s.n[i] = Math.min(1e4, Math.floor(raw.n[i])); });
        Object.keys(s.did).forEach(function (k) { if (raw.did && good(raw.did[k])) s.did[k] = raw.did[k]; });
        HOMES.forEach(function (h) { if (raw.bestBy && good(raw.bestBy[h.id])) s.bestBy[h.id] = Math.min(MAX_STARS, Math.floor(raw.bestBy[h.id])); });
        if (home(raw.home) && homeOpen(s, raw.home)) s.home = raw.home;
        return s;
    }
    function save(s, now) { s.at = now; return JSON.stringify(s); }
    /** The part of a save that is the session on the bench; the rest is kept from session to session. */
    var SESSION = ['samples', 'total', 'time', 'task', 'stars', 'n', 'boost', 'solved', 'built', 'did', 'at'];
    /** For "Đang chơi dở" on Game9K. */
    function label(s) { return { level: (s.sessions | 0) + 1, score: s.stars | 0, done: !s.total && !s.sessions }; }
    /** How far a save is, for G9K.save(): finished sessions first, then the stars of this one. */
    function reached(s) { return Math.floor(+s.sessions || 0) * 100 + Math.floor(+s.stars || 0); }
    /** "Chơi lại từ đầu": the first session again. Records and what the notebook has learnt stay. */
    function again(s) { var f = fresh(); ['best', 'bestBy', 'book', 'known'].forEach(function (k) { f[k] = s[k]; }); return f; }

    var api = {
        MASS: MASS, HANDS: HANDS, TRAY: TRAY, MOLECULES: MOLECULES, REACTIONS: REACTIONS, IDS: IDS, FED: FED, FLOW: FLOW, HOMES: HOMES, MILES: MILES, BOOST_AT: BOOST_AT, BOOST_MULT: BOOST_MULT, HOME_BOOST: HOME_BOOST,
        AWAY_CAP: AWAY_CAP, AWAY_RATE: AWAY_RATE, BOOK_BONUS: BOOK_BONUS, PAGE_BONUS: PAGE_BONUS, BOOK_TOTAL: BOOK_TOTAL, DROP: DROP, CONC: CONC, CUPS: CUPS, LIQUIDS: LIQUIDS, METALS: METALS, TASKS: TASKS, MAX_STARS: MAX_STARS,
        count: count, mass: mass, weigh: weigh, table: table, freeHands: freeHands, addAtom: addAtom, join: join, group: group, finished: finished, spare: spare, nearly: nearly, take: take, phOf: phOf, neutral: neutral, rankMetals: rankMetals,
        reaction: function (id) { return BY[id]; }, molecule: function (id) { return MOL[id]; }, home: home, fresh: fresh, made: made, booked: booked, atomOpen: atomOpen, flow: flow, shortOf: shortOf, sourceOf: sourceOf, uses: uses, allFed: allFed,
        nextMile: nextMile, income: income, rate: rate, opened: opened, needs: needs, solve: solve, build: build, cost: cost, maxBuy: maxBuy, buy: buy, boostCost: boostCost, boostOpen: boostOpen, buyBoost: buyBoost, tapValue: tapValue, tap: tap,
        step: step, away: away, task: task, finishTask: finishTask, pagesFor: pagesFor, solvedCount: solvedCount, canClose: canClose, close: close, homeOpen: homeOpen, start: start, load: load, save: save, reached: reached, SESSION: SESSION, label: label, again: again, parts: parts, short: short, span: span,
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.LabCore = api;
})(this);
