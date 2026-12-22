/* Rules of the nerve path game: no drawing, runs in Node for the tests. docs/nghiep-vu/88-nerve-path.md */
(function (root, make) {
    var levels = typeof module === 'object' && module.exports ? require('./levels.js') : root.NerveLevels;
    var api = make(levels);
    if (typeof module === 'object' && module.exports) module.exports = api; else root.Nerve = api;
})(typeof self !== 'undefined' ? self : this, function (LEVELS) {
    'use strict';
    var W = 7, H = 8;
    var BARE = 3, WRAPPED = 1; // beats per piece; a simplification, the real gap is far larger
    var SAVE = 1;

    /* What each token on the board is. */
    var NODES = {
        eye: 'sense', cornea: 'sense', ear: 'sense', balance: 'sense', hand: 'sense', foot: 'sense', stretch: 'sense',
        stem: 'center', cord: 'center', see: 'center', hear: 'center', feel: 'center', move: 'center',
        iris: 'act', lid: 'act', gazer: 'act', arm: 'act', neck: 'act', thigh: 'act', leg: 'act', leg2: 'act',
    };
    /* Real everyday situations. A route is the list of stops of one signal; syn = beats spent at synapses. */
    var CASES = {
        pupil: { routes: [{ via: ['eye', 'stem', 'iris'], syn: 2 }] },
        hot: { routes: [{ via: ['hand', 'cord', 'arm'], syn: 2 }] },
        knee: { routes: [{ via: ['stretch', 'cord', 'thigh'], syn: 1 }] },
        blink: { routes: [{ via: ['cornea', 'stem', 'lid'], syn: 2 }] },
        gaze: { routes: [{ via: ['balance', 'stem', 'gazer'], syn: 2 }] },
        music: { routes: [{ via: ['ear', 'stem', 'hear'], syn: 2 }] },
        ouch: { routes: [{ via: ['hand', 'cord', 'arm'], syn: 2 }, { via: ['hand', 'cord', 'feel'], syn: 3 }] },
        touch: { routes: [{ via: ['hand', 'cord', 'feel'], syn: 3 }] },
        step: { routes: [{ via: ['foot', 'cord', 'leg'], syn: 2 }, { via: ['foot', 'cord', 'leg2'], syn: 2 }] },
        redlight: { learned: true, routes: [{ via: ['eye', 'see', 'move', 'cord', 'leg'], syn: 4 }] },
        call: { learned: true, routes: [{ via: ['ear', 'stem', 'hear', 'move', 'neck'], syn: 4 }] },
        catch: { learned: true, routes: [{ via: ['eye', 'see', 'move', 'cord', 'arm'], syn: 4 }] },
    };
    var CASE_IDS = Object.keys(CASES);
    /* Three days of ten situations. */
    var DAYS = [
        { id: 'home', list: [['pupil'], ['hot'], ['knee'], ['blink'], ['music'], ['ouch'], ['touch'], ['gaze'], ['pupil', 'hot'], ['call']] },
        { id: 'school', list: [['redlight'], ['gaze'], ['step'], ['music', 'touch'], ['knee', 'blink'], ['call'], ['ouch'], ['catch'], ['pupil', 'gaze'], ['redlight', 'blink']] },
        { id: 'park', list: [['catch'], ['step'], ['gaze', 'knee'], ['pupil', 'ouch'], ['call'], ['step', 'blink'], ['redlight'], ['music', 'knee'], ['catch', 'pupil'], ['call', 'hot']] },
    ];
    var MAX_STARS = 30;
    /* Rooms of the looking lab open with the number of different situations wired. Nothing to buy. */
    var LAB = [['race', 1], ['synapse', 2], ['pupil', 3], ['lens', 4], ['cochlea', 6], ['skin', 8], ['brain', 10]];

    function xy(cell) { return [cell % W, Math.floor(cell / W)]; }
    function near(a, b) { var p = xy(a), q = xy(b); return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1; }
    function mirror(cell) { return Math.floor(cell / W) * W + (W - 1 - cell % W); }

    function routesOf(cases) {
        var out = [];
        cases.forEach(function (id) { CASES[id].routes.forEach(function (r, i) { out.push({ of: id, i: i, via: r.via, syn: r.syn }); }); });
        return out;
    }
    function legsOf(cases) {
        var seen = {}, out = [];
        routesOf(cases).forEach(function (r) {
            for (var i = 1; i < r.via.length; i++) {
                var key = r.via[i - 1] + '>' + r.via[i];
                if (!seen[key]) { seen[key] = true; out.push({ from: r.via[i - 1], to: r.via[i], key: key }); }
            }
        });
        return out;
    }

    /* One board. flip mirrors it left to right: a day played again is not the same picture. */
    function board(day, index, flip) {
        var raw = LEVELS[day][index], cases = DAYS[day].list[index], at = {}, f = flip ? mirror : function (c) { return c; };
        Object.keys(raw.at).forEach(function (id) { at[id] = f(raw.at[id]); });
        var legs = legsOf(cases), nodeAt = {}, block = {};
        Object.keys(at).forEach(function (id) { nodeAt[at[id]] = id; });
        raw.block.forEach(function (c) { block[f(c)] = true; });
        return {
            day: day, index: index, cases: cases, at: at, nodeAt: nodeAt, block: block, legs: legs,
            routes: routesOf(cases).map(function (r) { var ids = []; for (var i = 1; i < r.via.length; i++) ids.push(legs.findIndex(function (l) { return l.key === r.via[i - 1] + '>' + r.via[i]; })); r.legs = ids; return r; }),
            limit: raw.limit, par: raw.par, sheaths: raw.sheaths, answer: raw.answer.map(function (p) { return p.map(f); }), goodWrap: raw.wrap.map(f),
            lines: legs.map(function () { return null; }), wrap: {}, loose: null, pick: null,
        };
    }

    // ─── Drawing ─────────────────────────────────────────────────────────────
    function lineAt(b, cell) { for (var i = 0; i < b.lines.length; i++) if (b.lines[i] && b.lines[i].indexOf(cell) >= 0) return i; return -1; }
    function outOf(b, id) { return b.legs.some(function (l) { return l.from === id; }); }
    function drop(b, i) { (b.lines[i] || []).forEach(function (c) { delete b.wrap[c]; }); b.lines[i] = null; }
    function tip(b) { var l = b.loose; return l.cells.length ? l.cells[l.cells.length - 1] : b.at[l.from]; }

    /** Finger down: on a stop, on the loose end, or on a finished line to pull it elsewhere. */
    function begin(b, cell) {
        b.pick = null;
        var id = b.nodeAt[cell];
        if (id) {
            if (!outOf(b, id)) return 'end';
            b.loose = { from: id, cells: [] };
            return 'start';
        }
        if (b.loose && b.loose.cells.length) {
            var k = b.loose.cells.indexOf(cell);
            if (k >= 0) { b.loose.cells.length = k + 1; return 'start'; }
        }
        var i = lineAt(b, cell);
        if (i >= 0) { b.pick = { leg: i, at: b.lines[i].indexOf(cell) }; return 'pick'; }
        return '';
    }
    /** Finger over a neighbouring cell. Returns what happened, for sound and light. */
    function move(b, cell) {
        if (b.pick) {
            var keep = b.lines[b.pick.leg].slice(0, b.pick.at + 1), from = b.legs[b.pick.leg].from;
            if (!near(keep[keep.length - 1], cell) || b.block[cell]) return '';
            drop(b, b.pick.leg); b.loose = { from: from, cells: keep }; b.pick = null;
        }
        if (!b.loose) return '';
        var cells = b.loose.cells, end = tip(b);
        if (cell === end || cell < 0 || cell >= W * H || !near(end, cell)) return '';
        if (cells.length > 1 && cells[cells.length - 2] === cell) { cells.pop(); return 'back'; }
        if (cells.length === 1 && cell === b.at[b.loose.from]) { cells.pop(); return 'back'; }
        if (b.block[cell]) return 'block';
        var own = cells.indexOf(cell);
        if (own >= 0) { cells.length = own + 1; return 'back'; }
        var id = b.nodeAt[cell];
        if (id) {
            var i = b.legs.findIndex(function (l) { return l.from === b.loose.from && l.to === id; });
            if (i < 0) return id === b.loose.from ? '' : b.legs.some(function (l) { return l.from === id && l.to === b.loose.from; }) ? 'oneway' : 'wrong';
            if (!cells.length) return '';
            var mine = cells.slice(); drop(b, i); b.lines[i] = mine;
            b.loose = outOf(b, id) ? { from: id, cells: [] } : null;
            return 'joined';
        }
        var cut = lineAt(b, cell);
        if (cut >= 0) drop(b, cut);
        cells.push(cell);
        return cut >= 0 ? 'cut' : 'step';
    }
    function lift(b) { b.pick = null; if (b.loose && !b.loose.cells.length) b.loose = null; }

    function used(b) { return b.lines.reduce(function (n, l) { return n + (l ? l.length : 0); }, 0) + (b.loose ? b.loose.cells.length : 0); }
    function wrapsLeft(b) { return b.sheaths - Object.keys(b.wrap).length; }
    /** Put a myelin sheath on a piece of a finished line, or take it off. */
    function wrap(b, cell, on) {
        if (lineAt(b, cell) < 0) return '';
        if (b.wrap[cell]) { if (on === true) return ''; delete b.wrap[cell]; return 'off'; }
        if (on === false) return '';
        if (wrapsLeft(b) < 1) return 'none';
        b.wrap[cell] = true; return 'on';
    }
    function joined(b) { return b.lines.every(Boolean); }
    function legTime(b, i) { return b.lines[i].reduce(function (n, c) { return n + (b.wrap[c] ? WRAPPED : BARE); }, 0); }
    /** Beats of every route, null while a part is missing. */
    function times(b) {
        return b.routes.map(function (r) { return r.legs.every(function (i) { return b.lines[i]; }) ? r.legs.reduce(function (n, i) { return n + legTime(b, i); }, r.syn) : null; });
    }
    function inTime(b) { return times(b).every(function (t, i) { return t !== null && t <= b.limit[i]; }); }
    function stars(b) { return joined(b) ? 1 + (used(b) <= b.par ? 1 : 0) + (inTime(b) ? 1 : 0) : 0; }
    function clear(b) { b.lines = b.legs.map(function () { return null; }); b.wrap = {}; b.loose = b.pick = null; }
    function snap(b) { return JSON.stringify([b.lines, b.wrap]); }
    function restore(b, text) { var v = JSON.parse(text); b.lines = v[0]; b.wrap = v[1]; b.loose = b.pick = null; }
    /** Draws the next part that differs from the known short answer. Costs nothing. */
    function hint(b) {
        var i = b.legs.findIndex(function (l, k) { return !b.lines[k] || b.lines[k].join() !== b.answer[k].join(); });
        b.loose = b.pick = null;
        if (i >= 0) {
            b.answer[i].forEach(function (c) { var other = lineAt(b, c); if (other >= 0 && other !== i) drop(b, other); });
            drop(b, i); b.lines[i] = b.answer[i].slice();
            return 'line';
        }
        if (inTime(b)) return '';
        b.wrap = {}; b.goodWrap.forEach(function (c) { b.wrap[c] = true; });
        return 'wrap';
    }

    // ─── The day ─────────────────────────────────────────────────────────────
    function fresh() { return { v: SAVE, day: 0, turn: 0, got: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], best: [0, 0, 0], turns: [0, 0, 0], learned: {}, lab: {} }; }
    function score(s) { return s.got.reduce(function (a, n) { return a + n; }, 0); }
    /** Stars shown for a day: the running count for the day being played, the best for the others. */
    function dayStars(s, day) { return day === s.day ? score(s) : s.best[day]; }
    function next(s) { var i = s.got.indexOf(0); return i; }
    function dayDone(s) { return next(s) < 0; }
    function open(s, day) { return day === 0 || s.best[day - 1] > 0; }
    /** Stars of a situation only go up: trying again never costs anything. */
    function finish(s, index, n, cases, today) {
        var before = s.got[index], first = [];
        s.got[index] = Math.max(before, n);
        cases.forEach(function (id) { if (!s.learned[id]) { s.learned[id] = today || ''; first.push(id); } });
        return { gained: s.got[index] - before, first: first };
    }
    function known(s) { return CASE_IDS.filter(function (id) { return id in s.learned; }).length; }
    function labOpen(s) { var n = known(s); return LAB.filter(function (l) { return n >= l[1]; }).map(function (l) { return l[0]; }); }
    function start(s, day) { if (!open(s, day)) return false; s.day = day; s.turn = s.turns[day]; s.got = s.got.map(function () { return 0; }); return true; }
    function endDay(s) {
        if (!dayDone(s)) return null;
        var n = score(s), day = s.day, record = n > s.best[day], opens = day < 2 && !open(s, day + 1) ? day + 1 : -1;
        s.best[day] = Math.max(s.best[day], n); s.turns[day]++;
        start(s, day < 2 ? day + 1 : 0);
        return { score: n, day: day, record: record, opens: opens };
    }

    function save(s) { return JSON.stringify(s); }
    function load(text) {
        var v; try { v = JSON.parse(text); } catch (e) { return null; }
        if (!v || v.v !== SAVE) return null;
        var s = fresh();
        function int(x, lo, hi) { return typeof x === 'number' && isFinite(x) ? Math.max(lo, Math.min(hi, Math.floor(x))) : lo; }
        function each(list, hi) { return function (_, i) { return int(Array.isArray(list) ? list[i] : 0, 0, hi); }; }
        s.got = s.got.map(each(v.got, 3)); s.best = s.best.map(each(v.best, MAX_STARS)); s.turns = s.turns.map(each(v.turns, 1e6));
        s.turn = int(v.turn, 0, 1e6); s.day = int(v.day, 0, 2); if (!open(s, s.day)) s.day = 0;
        CASE_IDS.forEach(function (id) { if (v.learned && typeof v.learned[id] === 'string') s.learned[id] = v.learned[id].slice(0, 10); });
        LAB.forEach(function (l) { if (v.lab && v.lab[l[0]]) s.lab[l[0]] = true; });
        return s;
    }

    // ─── Looking lab: true numbers ───────────────────────────────────────────
    /** Pupil width in mm for light 0 (dark) to 1 (bright): 8 down to 2. */
    function pupilWidth(light) { return 8 - 6 * Math.max(0, Math.min(1, light)); }
    /** Slider 0–1 to 20–20,000 Hz, equal steps for equal ratios. */
    function pitch(x) { return 20 * Math.pow(1000, Math.max(0, Math.min(1, x))); }
    /** Place in the cochlea from the base (0) to the apex (1): Greenwood 1990, F = 165.4 (10^(2.1 x) - 0.88). */
    function cochleaPlace(hz) { return Math.max(0, Math.min(1, 1 - Math.log(hz / 165.4 + 0.88) / Math.LN10 / 2.1)); }

    return {
        W: W, H: H, BARE: BARE, WRAPPED: WRAPPED, NODES: NODES, CASES: CASES, CASE_IDS: CASE_IDS, DAYS: DAYS, LAB: LAB, MAX_STARS: MAX_STARS,
        xy: xy, near: near, mirror: mirror, routesOf: routesOf, legsOf: legsOf, board: board, begin: begin, move: move, lift: lift, lineAt: lineAt, tip: tip, used: used,
        wrap: wrap, wrapsLeft: wrapsLeft, joined: joined, times: times, legTime: legTime, inTime: inTime, stars: stars, clear: clear, snap: snap, restore: restore, hint: hint,
        fresh: fresh, score: score, dayStars: dayStars, next: next, dayDone: dayDone, open: open, finish: finish, known: known, labOpen: labOpen, start: start, endDay: endDay, save: save, load: load,
        pupilWidth: pupilWidth, pitch: pitch, cochleaPlace: cochleaPlace,
    };
});
