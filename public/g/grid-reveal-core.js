/**
 * Chip Tranh Ô Số · rules without a screen (docs/nghiep-vu/65-game-to-hien-hinh.md). Game9K's own code.
 *
 * A logic picture puzzle on a square grid: the numbers beside each row and above each column give the
 * runs of filled cells in that line, in order. Every level has exactly one solution, and it can be
 * reached by line logic alone, without guessing (checked by solve() here and in the tests). The
 * pictures are pixel versions of Game9K's own animal silhouettes (animal-shapes.js), made by
 * tools/games/grid-reveal-levels.mjs.
 */
(function (root) {
    'use strict';

    // ─── Levels: rows of '#' (filled) and '.' (empty) ────────────────────────
    /* LEVELS:BEGIN · written by tools/games/grid-reveal-levels.mjs, do not edit by hand */
    var LEVELS = [
        { a: 'fish', stage: 'warm', g: '..##./#.###/#####/#.###/..##.' },
        { a: 'cat', stage: 'warm', g: '#...#/##.##/#####/#.#.#/.###.' },
        { a: 'duck', stage: 'warm', g: '......../......../.....###/.....##./.#####../.#####../......../........' },
        { a: 'turtle', stage: 'warm', g: '......../......../..###.../.#####../.#######/.##.##../......../........' },
        { a: 'fish', stage: 'small', g: '........../........../......#.../....###.../#..######./#########./#########./....####../........../..........' },
        { a: 'duck', stage: 'small', g: '........../........../......##../......###./#.#####.../.######.../.######.../........../........../..........' },
        { a: 'turtle', stage: 'small', g: '........../........../........../...####.../..######../.#########/##########/..#...#.../........../..........' },
        { a: 'cat', stage: 'small', g: '........../......###./.......##./......###./.....###../....####../....####../.#..####../.#..####../..######..' },
        { a: 'rabbit', stage: 'small', g: '.....#.#../.....###../......#.../......##../......##../....###.../...####.../..#####.../..#####.../......##..' },
        { a: 'sheep', stage: 'small', g: '........../..#####.../.########./##########/########../########../.######.../..##.##.../..##.##.../..##.##...' },
        { a: 'seal', stage: 'small', g: '........../.......##./......###./......#.../....###.../..#####.../#######.../#######.../........../..........' },
        { a: 'bear', stage: 'small', g: '........../..###..#../.#########/#########./#######.../#######.../.#.#.##.../.#.#.##.../........../..........' },
        { a: 'swan', stage: 'small', g: '........../......###./......#.../......#.../......#.../...##.#.../#######.../########../#######.../..........' },
        { a: 'carp', stage: 'small', g: '........../........../........../....##..../..######../#########./..######../....#...../........../..........' },
        { a: 'crab', stage: 'small', g: '##.....##./#.......#./#..#.#..#./.#.###.#../..#####.../.#######../#########./#.#...#.#./.#.....#../..........' },
        { a: 'butterfly', stage: 'small', g: '........../##.....##./#.#.#.#.#./####.####./.#######../...###..../.#######../.#.#.#.#../.##...##../..........' },
        { a: 'chip', stage: 'mid', g: '.......##.../.......###../.......####./.......####./.....###..../....####..../#..#####..../#..#####..../##.#####..../########..../#####.##..../............' },
        { a: 'squirrel', stage: 'mid', g: '....###...../...##..#..../...##..##.../..##..####../..##...###../.###.###..../.###.#####../.#########../.#######..../.#######..../..######..../.....###....' },
        { a: 'sheep', stage: 'mid', g: '.....#....../..######..../.#########../############/############/#########.../#########.../.#######..../..#.#.##..../..#.#.##..../..#.#.##..../..#...##....' },
        { a: 'butterfly', stage: 'mid', g: '............/####....####/##.##..##.##/##.######.##/.##########./...######.../....####..../..########../..#.#..#.#../..##....##../............/............' },
        { a: 'horse', stage: 'mid', g: '........#.../........##../.......####./......#####./..######..../########..../########..../##.#..##..../.#.#..##..../.#.#..##..../.#.#..##..../.#.#..##....' },
        { a: 'crab', stage: 'mid', g: '............/.##......##./.#........#./.#..#..#..#./..#..##..#../...######.../...######.../.##########./#.##....##.#/.#.#....#.#./............/............' },
        { a: 'octopus', stage: 'mid', g: '....####..../...######.../...######.../...######.../...######.../...######.../#.########.#/###.####.###/...######.../...#.##.#.../..##.#..##../.....#......' },
        { a: 'goat', stage: 'mid', g: '.....##...../....#..#..../.......###../.......####./..########../########.#../.#######..../..######..../..##..##..../..##..##..../..##..##..../..##..##....' },
        { a: 'wolf', stage: 'mid', g: '............/............/........##../.......###../.##########./#########.../#.######..../#.##..##..../..##..##..../..##..##..../............/............' },
        { a: 'deer', stage: 'mid', g: '........##../......#.#.../......###.../.......###../.......####./.......#..../.#######..../..######..../..######..../..##..##..../..##..##..../..##..##....' },
        { a: 'deer', stage: 'big', g: '..........##.../........#.#..../........###..../........###..../.........####../........#####../........##...../.#.#######...../.#########...../..#######....../..#######....../..###..##....../..###..##....../..###..##....../..#.#..##......' },
        { a: 'rooster', stage: 'big', g: '.............../....#.....###../.##.##....###../..####....#.##./..####...####../...###...####../...#########.../....########.../....#######..../....#######..../.....######..../......####...../.......#.#...../.......#.#...../.......#.#.....' },
        { a: 'yak', stage: 'big', g: '.............../....####.....#./..#########.#../.############../##############./##############./##############./.###########.../..#####.####.../..#.##..#.#..../..#.#...#.#..../..#.#...#.#..../..#.#...#.#..../.............../...............' },
        { a: 'leopard', stage: 'big', g: '.............../.............../...........#.#./...........###./....#########../.#############./###########..../#..###..###..../#..#.#..###..../####.#..###..../######..#.#..../...###..#.#..../.............../.............../...............' },
        { a: 'octopus', stage: 'big', g: '......###....../....#######..../....#######..../....#######..../....##.#.##..../....#######..../....#######..../....#######..../...#########.../####.#####.####/.##..#.#.#..##./....##.#.##..../....####.##..../...##.##..##.../..##..#....##..' },
        { a: 'butterfly', stage: 'big', g: '.............../.###..#.#..###./#####.#.#.#####/##..##...##..##/###############/.#############./..###########../......###....../....#######..../...#########.../..##.#.#.#.##../..####...####../...##.....##.../.............../...............' },
        { a: 'crab', stage: 'big', g: '.#..........#../###........###./##..........##./##...#..#...##./.#...#..#...#../.##..####..##../..##########.../...########..../..##########.../##.########.##./#####....#####./.#.#......#.#../.#.#......#.#../.............../...............' },
        { a: 'squirrel', stage: 'big', g: '.....####....../....###..#...../....##...#...../...###..####.../...##...###.#../..###...#####../..###..####..../.####.####...../.####.######.../.###########.../.#########...../..########...../..########...../...#######...../.......###.....' },
        { a: 'horse', stage: 'big', g: '...........#.../...........#.../..........###../.........#####./........###.###/...########..../.#########...../.#########...../##########...../#.#.#..###...../#.#.#...##...../..#.#...##...../..#.#...##...../..#.#..###...../..#.#..###.....' },
        { a: 'wolf', stage: 'big', g: '.............../.............../..........##.../..........###../..........####./..#.###########/.###########.../###########..../##.#.#..##...../#..#.#..##...../...#.#..##...../...#.#..##...../...###..##...../.............../...............' },
    ];
    /* LEVELS:END */

    var STAGES = [
        { id: 'warm', min: 0 },
        { id: 'small', min: 0 },
        { id: 'mid', min: 0 },
        { id: 'big', min: 0 },
    ];

    function parse(level) {
        var rows = level.g.split('/'), n = rows.length, cells = new Uint8Array(n * n);
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) cells[y * n + x] = rows[y].charAt(x) === '#' ? 1 : 0;
        return { n: n, cells: cells };
    }
    /** Runs of filled cells in a line. */
    function runs(line) {
        var out = [], c = 0;
        for (var i = 0; i < line.length; i++) {
            if (line[i] === 1) c++;
            else if (c) { out.push(c); c = 0; }
        }
        if (c) out.push(c);
        return out;
    }
    function clues(p) {
        var n = p.n, rows = [], cols = [], x, y, line;
        for (y = 0; y < n; y++) { line = []; for (x = 0; x < n; x++) line.push(p.cells[y * n + x]); rows.push(runs(line)); }
        for (x = 0; x < n; x++) { line = []; for (y = 0; y < n; y++) line.push(p.cells[y * n + x]); cols.push(runs(line)); }
        return { rows: rows, cols: cols };
    }

    // ─── Solver ──────────────────────────────────────────────────────────────
    /**
     * One line: cells are -1 (unknown), 0 (empty), 1 (filled). Returns the line with every cell that
     * is the same in all arrangements of the clue filled in, or null when no arrangement fits.
     */
    function solveLine(clue, cells) {
        var n = cells.length, k = clue.length, can1 = new Uint8Array(n), can0 = new Uint8Array(n), any = false;
        // memo[i][j]: can blocks j.. be placed in cells i.. ? (-1 unknown)
        var memo = [];
        for (var i = 0; i <= n + 1; i++) { memo.push(new Int8Array(k + 1).fill(-1)); }
        var minLen = new Int32Array(k + 1);
        for (var j = k - 1; j >= 0; j--) minLen[j] = minLen[j + 1] + clue[j] + (j < k - 1 ? 1 : 0);
        function fits(i, j) {
            if (i > n) i = n;
            if (memo[i][j] >= 0) return memo[i][j] === 1;
            var ok = false;
            if (j === k) {
                ok = true;
                for (var t = i; t < n; t++) if (cells[t] === 1) { ok = false; break; }
            } else {
                var L = clue[j];
                for (var s = i; s + minLen[j] <= n; s++) {
                    // cells i..s-1 empty
                    if (s > i && cells[s - 1] === 1) break;
                    var good = true;
                    for (var q = s; q < s + L; q++) if (cells[q] === 0) { good = false; break; }
                    if (!good) continue;
                    if (s + L < n && cells[s + L] === 1) continue;
                    if (fits(s + L + 1, j + 1)) { ok = true; break; }
                }
            }
            memo[i][j] = ok ? 1 : 0;
            return ok;
        }
        // Walk every arrangement that fits, marking what each cell can be.
        function mark(i, j) {
            if (i > n) i = n;
            var key = i * 64 + j;
            if (seen[key]) return;
            seen[key] = 1;
            if (j === k) {
                for (var t = i; t < n; t++) can0[t] = 1;
                any = true;
                return;
            }
            var L = clue[j];
            for (var s = i; s + minLen[j] <= n; s++) {
                if (s > i && cells[s - 1] === 1) break;
                var good = true;
                for (var q = s; q < s + L; q++) if (cells[q] === 0) { good = false; break; }
                if (!good) continue;
                if (s + L < n && cells[s + L] === 1) continue;
                if (!fits(s + L + 1, j + 1)) continue;
                for (var t2 = i; t2 < s; t2++) can0[t2] = 1;
                for (q = s; q < s + L; q++) can1[q] = 1;
                if (s + L < n) can0[s + L] = 1;
                mark(s + L + 1, j + 1);
            }
        }
        var seen = {};
        if (!fits(0, 0)) return null;
        mark(0, 0);
        if (!any) return null;
        var out = cells.slice();
        for (i = 0; i < n; i++) {
            if (can1[i] && !can0[i]) out[i] = 1;
            else if (can0[i] && !can1[i]) out[i] = 0;
            else if (!can0[i] && !can1[i]) return null;
        }
        return out;
    }

    /** Line logic until nothing changes. Returns the grid (with -1 left where logic stops), or null on a contradiction. */
    function propagate(n, cl, grid) {
        var g = grid.slice(), changed = true, x, y;
        while (changed) {
            changed = false;
            for (y = 0; y < n; y++) {
                var row = [];
                for (x = 0; x < n; x++) row.push(g[y * n + x]);
                var r = solveLine(cl.rows[y], row);
                if (!r) return null;
                for (x = 0; x < n; x++) if (r[x] !== g[y * n + x]) { g[y * n + x] = r[x]; changed = true; }
            }
            for (x = 0; x < n; x++) {
                var col = [];
                for (y = 0; y < n; y++) col.push(g[y * n + x]);
                var c = solveLine(cl.cols[x], col);
                if (!c) return null;
                for (y = 0; y < n; y++) if (c[y] !== g[y * n + x]) { g[y * n + x] = c[y]; changed = true; }
            }
        }
        return g;
    }

    /**
     * Solves from the clues alone. { solutions: 0, 1 or 2 (2 means "more than one"), logic: true when
     * line logic alone finished it, grid: the first solution found }.
     */
    function solve(n, cl) {
        var start = [];
        for (var i = 0; i < n * n; i++) start.push(-1);
        var first = propagate(n, cl, start);
        if (!first) return { solutions: 0, logic: false, grid: null };
        if (first.indexOf(-1) < 0) return { solutions: 1, logic: true, grid: first };
        var found = 0, grid = null;
        (function search(g, depth) {
            if (found > 1 || depth > 60) return;
            var at = g.indexOf(-1);
            if (at < 0) { found++; if (!grid) grid = g; return; }
            for (var v = 1; v >= 0; v--) {
                var t = g.slice(); t[at] = v;
                var p = propagate(n, cl, t);
                if (p) search(p, depth + 1);
                if (found > 1) return;
            }
        })(first, 0);
        return { solutions: Math.min(2, found), logic: false, grid: grid };
    }

    // ─── Score ───────────────────────────────────────────────────────────────
    /** Seconds for a steady solve: 0.9 per cell. */
    function par(n) { return Math.round(n * n * 0.9); }
    /**
     * Score, HIGHER IS BETTER: 2 per cell of the grid (bigger puzzles give more), plus 3 per second
     * under par; every wrong cell adds 10 seconds.
     */
    function score(n, seconds, mistakes) {
        var t = seconds + mistakes * 10;
        return n * n * 2 + Math.max(0, Math.round((par(n) - t) * 3));
    }
    function stars(n, seconds, mistakes) {
        return 1 + (seconds + mistakes * 10 <= par(n) ? 1 : 0) + (mistakes === 0 ? 1 : 0);
    }

    function hash(text) {
        var h = 2166136261;
        for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
        return h >>> 0;
    }
    /** The puzzle of the day: one of the 10x10 or larger levels, the same for everyone on that date. */
    function daily(date) {
        var pool = LEVELS.filter(function (l) { return l.g.indexOf('/') >= 10; });
        var l = pool[hash('grid-reveal:' + date) % pool.length];
        return { no: -1, a: l.a, g: l.g, stage: l.stage, date: date };
    }

    var api = { LEVELS: LEVELS, STAGES: STAGES, parse: parse, clues: clues, runs: runs, solveLine: solveLine, propagate: propagate, solve: solve, par: par, score: score, stars: stars, daily: daily, hash: hash };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.GridCore = api;
})(this);
