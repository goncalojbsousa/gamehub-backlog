/** Chip Ra Lệnh · rules: programs, running them, the levels, the job of the day (docs/nghiep-vu/109-chip-ra-lenh.md). Game9K's own code. */
(function () {
    'use strict';
    // Directions: 0 up, 1 right, 2 down, 3 left.
    var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], MAX_STEPS = 900, MAX_BLOCKS = 40, LOOP_MAX = 9;
    var VOID = 0, GROUND = 1, ROCK = 2, BEACON = 3;

    // ─── Programs ───
    // A block: { t: 'F' | 'L' | 'R' | 'A' } · { t: 'n', n: 3, b: [] } repeat · { t: 'u', b: [] } repeat until the station
    // { t: 'i', c: 'o', b: [] } if · { t: 'e', c: 'o', b: [], z: [] } if / otherwise.
    // Conditions: o standing on a beacon · b blocked ahead · l open on the left · r open on the right.
    // Written short: "3(FR)", "u(F)", "i.o(R)", "e.b(R:F)", and "main|A".
    function parseList(s, at) {
        var list = [];
        while (at.i < s.length && s[at.i] !== ')' && s[at.i] !== ':' && s[at.i] !== '|') {
            var ch = s[at.i++], node;
            if ('FLRA'.indexOf(ch) >= 0) node = { t: ch };
            else if (ch >= '2' && ch <= '9') node = { t: 'n', n: +ch };
            else if (ch === 'u') node = { t: 'u' };
            else { node = { t: ch, c: s[at.i + 1] }; at.i += 2; }
            if (s[at.i] === '(' && 'FLRA'.indexOf(node.t) < 0) { at.i++; node.b = parseList(s, at); if (node.t === 'e') { at.i++; node.z = parseList(s, at); } at.i++; }
            list.push(node);
        }
        return list;
    }
    function parse(text) { var p = text.split('|'); return { m: parseList(p[0], { i: 0 }), a: p[1] ? parseList(p[1], { i: 0 }) : [] }; }
    function writeList(list) {
        return list.map(function (n) {
            return n.b ? (n.t === 'n' ? n.n : n.t + (n.c ? '.' + n.c : '')) + '(' + writeList(n.b) + (n.t === 'e' ? ':' + writeList(n.z) : '') + ')' : n.t;
        }).join('');
    }
    function write(p) { return writeList(p.m) + (p.a.length ? '|' + writeList(p.a) : ''); }
    function countList(list) { return list.reduce(function (n, b) { return n + 1 + (b.b ? countList(b.b) : 0) + (b.z ? countList(b.z) : 0); }, 0); }
    /** Every block counts once, however many times it runs; the blocks inside "A" count once too. */
    function count(p) { return countList(p.m) + countList(p.a); }

    // ─── Maps ───
    // ^ > v < start · G station · s sample · o beacon · # rock · . ground · space: nothing to drive on
    function map(rows) {
        var h = rows.length, w = Math.max.apply(null, rows.map(function (r) { return r.length; })), lv = { w: w, h: h, cells: [], samples: [], start: null, goal: null };
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
            var ch = rows[y][x] || ' ', d = '^>v<'.indexOf(ch);
            lv.cells.push(ch === ' ' ? VOID : ch === '#' ? ROCK : ch === 'o' ? BEACON : GROUND);
            if (d >= 0) lv.start = { x: x, y: y, d: d };
            if (ch === 'G') lv.goal = { x: x, y: y };
            if (ch === 's') lv.samples.push({ x: x, y: y });
        }
        return lv;
    }
    function cell(lv, x, y) { return x < 0 || y < 0 || x >= lv.w || y >= lv.h ? VOID : lv.cells[y * lv.w + x]; }
    function open(lv, x, y) { var c = cell(lv, x, y); return c === GROUND || c === BEACON; }
    function sampleAt(lv, x, y) { for (var i = 0; i < lv.samples.length; i++) if (lv.samples[i].x === x && lv.samples[i].y === y) return i; return -1; }
    function atGoal(lv, s) { return s.x === lv.goal.x && s.y === lv.goal.y; }
    function test(lv, s, c) {
        if (c === 'o') return cell(lv, s.x, s.y) === BEACON;
        var d = c === 'b' ? s.d : c === 'l' ? (s.d + 3) % 4 : (s.d + 1) % 4, is = open(lv, s.x + DX[d], s.y + DY[d]);
        return c === 'b' ? !is : is;
    }

    /**
     * Runs a program from the start of a level and returns every step in order, so the screen can play them back:
     * { k: 'F'|'L'|'R', n: block, x, y, d, got } moves · { k: 'loop', n, i } a new turn of a loop · { k: 'if', n, yes } · { k: 'call', n }.
     * end: 'win' · 'rock' · 'edge' · 'short' (stopped elsewhere) · 'missing' (at the station without every sample) · 'endless' · 'empty'
     */
    function run(lv, prog) {
        var s = { x: lv.start.x, y: lv.start.y, d: lv.start.d }, got = 0, steps = [], end = '', budget = MAX_STEPS, passed = false, moves = 0;
        function push(k, n, more) { var e = { k: k, n: n, x: s.x, y: s.y, d: s.d }; if (more) for (var q in more) e[q] = more[q]; steps.push(e); if (--budget <= 0) end = 'endless'; }
        function list(b, depth) {
            for (var i = 0; i < b.length && !end; i++) {
                var n = b[i], j;
                if (n.t === 'F') {
                    var x = s.x + DX[s.d], y = s.y + DY[s.d];
                    if (!open(lv, x, y)) { end = cell(lv, x, y) === ROCK ? 'rock' : 'edge'; steps.push({ k: 'F', n: n, x: s.x, y: s.y, d: s.d, hit: end }); return; }
                    if (atGoal(lv, s)) passed = true;
                    s.x = x; s.y = y; moves++;
                    var g = sampleAt(lv, x, y), fresh = g >= 0 && !(got >> g & 1); if (fresh) got |= 1 << g;
                    push('F', n, fresh ? { got: g } : null);
                } else if (n.t === 'L' || n.t === 'R') { s.d = (s.d + (n.t === 'L' ? 3 : 1)) % 4; push(n.t, n); }
                else if (n.t === 'n') { for (j = 0; j < n.n && !end; j++) { push('loop', n, { i: j + 1 }); list(n.b, depth); } }
                else if (n.t === 'u') { for (j = 0; !atGoal(lv, s) && !end; j++) { push('loop', n, { i: j + 1 }); list(n.b, depth); } }
                else if (n.t === 'i' || n.t === 'e') { var yes = test(lv, s, n.c); push('if', n, { yes: yes }); if (yes) list(n.b, depth); else if (n.z) list(n.z, depth); }
                else if (n.t === 'A') { push('call', n); if (depth > 8) { end = 'endless'; return; } list(prog.a, depth + 1); }
            }
        }
        list(prog.m, 0);
        var all = (1 << lv.samples.length) - 1;
        if (!end) end = !prog.m.length ? 'empty' : !atGoal(lv, s) ? 'short' : got !== all ? 'missing' : 'win';
        return { steps: steps, end: end, got: got, passed: passed, moves: moves, last: s };
    }

    // ─── Levels ───
    // rows, blocks offered, Chip's program. par is the size of Chip's program; tools/games/command-car-solve.mjs proves nothing shorter works.
    function L(rows, pal, sol, conds) { var lv = map(rows); lv.pal = pal; lv.conds = conds || ''; lv.sol = sol; lv.par = count(parse(sol)); return lv; }
    var LEVELS = [
        // 1 · Practice yard: one command after another
        [
            L(['>.G'], 'FLR', 'FF'),
            L(['..G', '.# ', '^  '], 'FLR', 'FFRFF'),
            L(['>. #', '#s.G'], 'FLR', 'FRFLFF'),
            L(['..s.', '^#..', ' ##G'], 'FLR', 'FRFFFRFF'),
            L(['>...', '.##.', 's#..', '...G'], 'FLR', 'RFFFLFFF'),
            L(['Gs. ', '.#. ', '..^s'], 'FLR', 'RFLLFRFFLFF'),
            L([' s  ', '>.s ', '#.##', ' G  '], 'FLR', 'FFLLFRFLLFFF'),
        ],
        // 2 · The Moon: loops
        [
            L(['>.....G'], 'FLRn', '6(F)'),
            L(['>.##', '#..#', '##s.', ' ##G'], 'FLRn', '3(FRFL)'),
            L(['>.s', '##.', 'G.s'], 'FLRn', '3(FFR)'),
            L(['>..s..', '  ###.', '   ##s', '    #.', '    #G'], 'FLRn', '5(F)R4(F)'),
            L(['>...s', '.###.', '.# #.', '.###.', 'G...s'], 'FLRn', '3(4(F)R)'),
            L(['##  s.G', '##s..# ', '>..#   '], 'FLRn', '2(FFLFR)FF'),
            L(['s#s#s# ', '>.....G'], 'FLRn', '3(2(LFL)FF)'),
        ],
        // 3 · Mars: conditions
        [
            L(['>.....G'], 'FLRu', 'u(F)'),
            L(['>....o', '#####.', '#o.G#.', '#.###.', '#o...o'], 'FLRui', 'u(Fi.o(R))', 'o'),
            L(['G.....', '#####.', '#...#.', '#.#^#.', '#.###.', '#.....'], 'FLRue', 'u(e.b(L:F))', 'b'),
            L(['>.o#o.G', '##.#.##', '##.s.##'], 'FLRui', 'u(Fi.o(R)i.b(L))', 'ob'),
            L(['#..G#', '#.###', '#...#', '###.#', '>...#'], 'FLRue', 'u(e.b(L:FR))', 'lrb'),
            L(['.......', '##.###.', '>..#...', '####.##', 'G.....s'], 'FLRue', 'u(e.b(R:FL))', 'lrb'),
            L(['>.o..oG', '##s##s#'], 'FLRui', 'u(i.o(R)i.b(LL)F)', 'ob'),
        ],
        // 4 · Mars at dusk: functions
        [
            L(['>..####', '##...##', '####s..', '######G'], 'FLRA', 'AAA|FFRFL'),
            L(['##s##', '##.##', 's.^.s', '##.##', '##G##'], 'FLRA', 'ARAALFF|FFRRFF'),
            L(['#>....', '#####.', 'G####.', '.####.', '.....s'], 'FLRnA', 'A2(AF)F|4(F)R'),
            L(['....#', '.##.#', '.##..', '.<##.', '####G'], 'FLRnA', '3(A)LA|FRFF'),
            L(['s...>', '####.', '####.', '####.', '####G'], 'FLRnA', '2(RA)A|R4(F)'),
            L(['#...#', '..#G#', '.###v', '..#..', '#...#'], 'FLRnA', 'A3(LAA)|FRF'),
            L(['G.....s', '#####.#', '##s<..#', '#####s#'], 'FLRnA', '3(FLAR)A|L3(F)'),
        ],
    ];

    function points(par, blocks, hints) { return Math.max(10, 100 * par - 40 * Math.max(0, blocks - par) - 30 * hints); }
    function stars(par, blocks, hints) { return blocks <= par && !hints ? 3 : blocks <= par + 2 ? 2 : 1; }

    // ─── The job of the day ───
    function rng(seed) { var a = (seed * 2654435761) >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    /** The day in Vietnam (UTC+7), so everybody has the same job. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    /** Makes a program first, drives it over open ground, then builds the map around its tracks: it can always be solved. */
    function make(seed) {
        for (var k = 0; ; k++) {
            var r = rng(seed * 97 + k), pick = function (s) { return s[Math.floor(r() * s.length)]; }, T = pick('LR'), U = T === 'L' ? 'R' : 'L';
            var body = pick(['F' + T + 'F' + U, 'FF' + T, 'FF' + T + 'F' + U, 'F' + T + 'FF' + U, 'FF' + T + 'F' + T, 'FFF' + T, 'F' + U + 'F' + T + 'F', '2(F)' + T + 'F' + U]);
            var text = pick(['', 'F', 'FF', T, U + 'F']) + pick('234') + '(' + body + ')' + pick(['', 'F', 'FF', T + 'F', U + 'FF', U + '3(F)']);
            var lv = build(text, r); if (lv) return lv;
        }
    }
    function build(text, r) {
        var big = { w: 21, h: 21, cells: [], samples: [], start: { x: 10, y: 10, d: Math.floor(r() * 4) }, goal: { x: -1, y: -1 } }, i;
        for (i = 0; i < 441; i++) big.cells.push(GROUND);
        var prog = parse(text), go = run(big, prog), path = [{ x: 10, y: 10 }];
        if (go.end !== 'short') return null;
        go.steps.forEach(function (s) { if (s.k === 'F') path.push({ x: s.x, y: s.y }); });
        var xs = path.map(function (p) { return p.x; }), ys = path.map(function (p) { return p.y; }), x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - x0 + 1, h = Math.max.apply(null, ys) - y0 + 1;
        var last = path[path.length - 1], seen = {}, cells = 0;
        path.forEach(function (p, j) { var key = p.x + ',' + p.y; if (!seen[key]) { seen[key] = j + 1; cells++; } });
        // Fits the screen, long enough to be worth a loop, and the station is reached only at the very end.
        if (w > 7 || h > 6 || w < 3 || h < 3 || cells < 7 || path.length < 9 || seen[last.x + ',' + last.y] !== path.length) return null;
        var lv = { w: w, h: h, cells: [], samples: [], start: { x: 10 - x0, y: 10 - y0, d: big.start.d }, goal: { x: last.x - x0, y: last.y - y0 } };
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) lv.cells.push(seen[(x + x0) + ',' + (y + y0)] ? GROUND : r() < 0.45 ? ROCK : r() < 0.5 ? GROUND : VOID);
        var free = Object.keys(seen).filter(function (key) { return seen[key] > 2 && seen[key] < path.length; }), want = Math.min(3, 1 + Math.floor(r() * 3));
        for (i = 0; i < want && free.length; i++) { var f = free.splice(Math.floor(r() * free.length), 1)[0].split(','); lv.samples.push({ x: f[0] - x0, y: f[1] - y0 }); }
        lv.pal = 'FLRn'; lv.conds = ''; lv.sol = text; lv.par = count(prog);
        return run(lv, prog).end === 'win' ? lv : null;
    }

    // ─── The save (docs/nghiep-vu/100-ban-luu-toan-cuc.md) ───
    // { v, s: { '0.3': [stars, fewest blocks] }, d: { n: day, s: stars, b: blocks }, p: levels solved, r: most stars ever held,
    //   now: { c, i } or { day }, with t: the program so far and h: hints used }
    function stars3(q) { return Array.isArray(q) && q[0] > 0 ? Math.min(3, q[0] | 0) : 0; }
    /** How far a save is: all stars together. */
    function reached(k) { var n = 0; LEVELS.forEach(function (l, c) { l.forEach(function (_, i) { n += stars3(k && k.s && k.s[c + '.' + i]); }); }); return n; }
    /** The level that was open, with its program, or null when anything in it does not fit the rules. */
    function resume(now) {
        if (!now || typeof now !== 'object' || typeof now.t !== 'string' || now.t.length > 400) return null;
        var day = now.day !== undefined, r = day ? { day: now.day } : { c: now.c, i: now.i }, lv = null, p;
        if (day ? !(Number.isInteger(now.day) && now.day > 0 && now.day < 1e6) : !(Array.isArray(LEVELS[now.c]) && Number.isInteger(now.i) && LEVELS[now.c][now.i])) return null;
        lv = day ? make(now.day) : LEVELS[now.c][now.i];
        function good(list, inA) { return list.every(function (n) { return n && (n.t === 'n' ? n.n >= 2 && n.n <= LOOP_MAX : true) && lv.pal.indexOf(n.t) >= 0 && !(inA && n.t === 'A') && (n.t !== 'i' && n.t !== 'e' || lv.conds.indexOf(n.c) >= 0 && !!n.c) && ('nuie'.indexOf(n.t) < 0 || Array.isArray(n.b) && good(n.b, inA)) && (n.t !== 'e' || Array.isArray(n.z) && good(n.z, inA)); }); }
        try { p = parse(now.t); if (write(p) !== now.t || count(p) > MAX_BLOCKS || !good(p.m, false) || !good(p.a, true)) return null; } catch (e) { return null; }
        return { r: r, t: now.t, h: Math.max(0, Math.min(2, now.h | 0)) };
    }
    /** What came back from the save, with only what the game knows left in it. */
    function tidy(old) {
        var k = { v: 1, s: {}, d: null, p: 0, r: 0, now: null }; if (!old || typeof old !== 'object' || old.v !== 1) return k;
        LEVELS.forEach(function (l, c) { l.forEach(function (lv, i) { var key = c + '.' + i, q = old.s && old.s[key], n = stars3(q); if (n) k.s[key] = [n, Math.max(lv.par, Math.min(MAX_BLOCKS, q[1] | 0))]; }); });
        if (old.d && old.d.n > 0 && old.d.s > 0) k.d = { n: old.d.n | 0, s: Math.min(3, old.d.s | 0), b: Math.max(1, Math.min(MAX_BLOCKS, old.d.b | 0)) };
        k.p = Math.max(0, old.p | 0); k.r = Math.max(reached(k), Math.min(MOST, old.r | 0)); if (resume(old.now)) k.now = old.now; return k;
    }
    var MOST = LEVELS.reduce(function (n, l) { return n + l.length * 3; }, 0);
    /** Start over: the stars go, the record stays. */
    function again(k) { return { v: 1, s: {}, d: k.d, p: 0, r: Math.max(k.r | 0, reached(k)), now: null }; }

    /** What "Unfinished games" says: the next level and the stars. Nothing before the first level, once all are solved, or for a job of another day. */
    function label(k) {
        var o = tidy(k), all = MOST / 3, n = Object.keys(o.s).length, on = o.now && (o.now.day === undefined || o.now.day === dayOf(Date.now()));
        return { level: Math.min(all, n + 1), score: reached(o), done: !on && (!n || n === all) };
    }

    var api = { MOST: MOST, reached: reached, label: label, resume: resume, tidy: tidy, again: again, DX: DX, DY: DY, VOID: VOID, GROUND: GROUND, ROCK: ROCK, BEACON: BEACON, MAX_BLOCKS: MAX_BLOCKS, LOOP_MAX: LOOP_MAX, LEVELS: LEVELS, parse: parse, write: write, count: count, countList: countList, map: map, cell: cell, open: open, test: test, run: run, points: points, stars: stars, dayOf: dayOf, make: make };
    if (typeof module === 'object' && module.exports) module.exports = api; else window.CarCore = api;
})();
