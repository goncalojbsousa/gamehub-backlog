/**
 * Mê cung Giáng Sinh (Game9K): the rules without drawing, so Node tests can run them.
 * A perfect maze (a spanning tree) has one path from the start to the tree; the
 * word's letters sit on that path in order, so walking the right way always
 * picks them up in order. Fake letters and snowflakes sit in dead ends.
 * docs/nghiep-vu/36-me-cung-giang-sinh.md
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MazeCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var N = 1, E = 2, S = 4, W = 8;
    var DIRS = [
        { bit: N, dx: 0, dy: -1, back: S },
        { bit: E, dx: 1, dy: 0, back: W },
        { bit: S, dx: 0, dy: 1, back: N },
        { bit: W, dx: -1, dy: 0, back: E },
    ];
    var LEVELS = 6;
    var SHORT_SIDE = [6, 7, 8, 9, 10, 11];

    /**
     * Words by level, short to long. No festival names or religious words
     * (rule A6, docs/nghiep-vu/28-mua-giang-sinh.md section 2).
     */
    var WORDS = {
        vi: [
            ['SAO', 'NẾN', 'QUÀ', 'ĐÈN', 'KẸO'],
            ['NOEL', 'BÁNH', 'BĂNG', 'TẤT ĐỎ'],
            ['TUYẾT', 'THÔNG', 'LỬA ẤM'],
            ['CHUÔNG', 'TUẦN LỘC', 'XE TRƯỢT'],
            ['CÂY THÔNG', 'BÔNG TUYẾT', 'QUÀ TẶNG'],
            ['GIÁNG SINH', 'NGƯỜI TUYẾT', 'ĐÊM ẤM ÁP'],
        ],
        en: [
            ['STAR', 'GIFT', 'BELL', 'SNOW'],
            ['CANDLE', 'SLEIGH', 'COOKIE'],
            ['MITTENS', 'SNOWMAN', 'LANTERN'],
            ['REINDEER', 'SNOWBALL', 'FIREPLACE'],
            ['GINGERBREAD', 'SNOWFLAKE', 'CHRISTMAS'],
            ['CANDY CANE', 'WINTER NIGHT', 'HOT COCOA'],
        ],
    };
    var FAKE_POOL = {
        vi: Array.from('ABCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY'),
        en: Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ'),
    };

    /** A small seeded random (mulberry32), so a level can be rebuilt in tests. */
    function rng(seed) {
        var a = seed >>> 0;
        return function () {
            a = (a + 0x6d2b79f5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function pick(list, rand) { return list[Math.floor(rand() * list.length)]; }
    function shuffled(list, rand) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(rand() * (i + 1));
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    }

    /** Letters of a word, spaces left out: "TẤT ĐỎ" → ['T','Ấ','T','Đ','Ỏ']. */
    function lettersOf(word) {
        return Array.from(word.normalize('NFC')).filter(function (c) { return c !== ' '; });
    }

    /** Maze size for a level, the long side following the shape of the screen. */
    function sizeFor(level, aspect) {
        var short = SHORT_SIDE[Math.max(0, Math.min(LEVELS - 1, level))];
        var a = aspect > 0 && isFinite(aspect) ? aspect : 1;
        var ratio = a >= 1 ? a : 1 / a;
        var long = Math.max(short, Math.min(short * 2, Math.round(short * ratio)));
        return a >= 1 ? { cols: long, rows: short } : { cols: short, rows: long };
    }

    /** Recursive backtracker. open[cell] holds the bits of the open sides. */
    function generate(cols, rows, rand) {
        var open = new Uint8Array(cols * rows);
        var seen = new Uint8Array(cols * rows);
        var stack = [Math.floor(rand() * cols * rows)];
        seen[stack[0]] = 1;
        while (stack.length) {
            var c = stack[stack.length - 1], x = c % cols, y = (c - x) / cols;
            var next = [];
            for (var d = 0; d < 4; d++) {
                var nx = x + DIRS[d].dx, ny = y + DIRS[d].dy;
                if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx]) next.push(d);
            }
            if (!next.length) { stack.pop(); continue; }
            var k = pick(next, rand), n = (y + DIRS[k].dy) * cols + x + DIRS[k].dx;
            open[c] |= DIRS[k].bit;
            open[n] |= DIRS[k].back;
            seen[n] = 1;
            stack.push(n);
        }
        return { cols: cols, rows: rows, open: open };
    }

    function neighbour(maze, cell, d) {
        if (!(maze.open[cell] & DIRS[d].bit)) return -1;
        var x = cell % maze.cols, y = (cell - x) / maze.cols;
        return (y + DIRS[d].dy) * maze.cols + x + DIRS[d].dx;
    }
    function degree(maze, cell) {
        var o = maze.open[cell], n = 0;
        for (var d = 0; d < 4; d++) if (o & DIRS[d].bit) n++;
        return n;
    }

    /** Distances and parents from one cell. */
    function bfs(maze, from) {
        var total = maze.cols * maze.rows, dist = new Int32Array(total).fill(-1), prev = new Int32Array(total).fill(-1);
        var queue = [from];
        dist[from] = 0;
        for (var i = 0; i < queue.length; i++) {
            var c = queue[i];
            for (var d = 0; d < 4; d++) {
                var n = neighbour(maze, c, d);
                if (n >= 0 && dist[n] < 0) { dist[n] = dist[c] + 1; prev[n] = c; queue.push(n); }
            }
        }
        return { dist: dist, prev: prev };
    }

    /** Cells from a to b, both included. */
    function pathBetween(maze, a, b) {
        var r = bfs(maze, a), out = [];
        if (r.dist[b] < 0) return out;
        for (var c = b; c !== -1; c = r.prev[c]) out.push(c);
        return out.reverse();
    }

    /**
     * One level: maze, start, tree, the word's letters on the path, fake
     * letters and snowflakes in dead ends.
     */
    function buildLevel(level, aspect, lang, rand) {
        var words = WORDS[lang] || WORDS.vi;
        var word = pick(words[Math.min(level, words.length - 1)], rand);
        var letters = lettersOf(word);
        var size = sizeFor(level, aspect), maze, start, goal, path;
        for (var tries = 0; ; tries++) {
            maze = generate(size.cols, size.rows, rand);
            // Start on the bottom row (or the left column on a wide screen); the tree is the farthest cell.
            start = size.cols >= size.rows
                ? Math.floor(rand() * size.rows) * size.cols
                : (size.rows - 1) * size.cols + Math.floor(rand() * size.cols);
            var r = bfs(maze, start);
            goal = start;
            for (var c = 0; c < r.dist.length; c++) if (r.dist[c] > r.dist[goal]) goal = c;
            path = pathBetween(maze, start, goal);
            if (path.length >= letters.length * 2 + 3 || tries > 30) break;
        }
        var onPath = {};
        path.forEach(function (c) { onPath[c] = true; });
        var items = {};
        var placed = letters.map(function (ch, i) {
            var at = path[Math.round(((i + 1) * (path.length - 1)) / (letters.length + 1))];
            items[at] = { kind: 'letter', ch: ch, index: i };
            return at;
        });
        var deadEnds = [];
        for (var cell = 0; cell < maze.open.length; cell++) {
            if (!onPath[cell] && degree(maze, cell) === 1) deadEnds.push(cell);
        }
        deadEnds = shuffled(deadEnds, rand);
        // A fake never shares its base letter with the word (no O when the word has Ô), so it reads as wrong at a glance.
        var base = function (ch) { return ch.normalize('NFD').charAt(0).replace('Đ', 'D'); };
        var inWord = {};
        letters.forEach(function (ch) { inWord[base(ch)] = true; });
        var pool = (FAKE_POOL[lang] || FAKE_POOL.vi).filter(function (ch) { return !inWord[base(ch)]; });
        var fakes = Math.min(deadEnds.length, Math.ceil(letters.length / 2) + Math.floor(level / 2));
        var flakes = Math.min(deadEnds.length - fakes, 2 + level);
        for (var f = 0; f < fakes; f++) items[deadEnds[f]] = { kind: 'fake', ch: pick(pool, rand) };
        for (var s = 0; s < flakes; s++) items[deadEnds[fakes + s]] = { kind: 'flake' };
        return {
            level: level,
            word: word,
            letters: letters,
            maze: maze,
            start: start,
            goal: goal,
            path: path,
            letterCells: placed,
            items: items,
            par: parSeconds(path.length),
        };
    }

    /** Seconds a brisk player needs: 5 + 0.6 per cell of the right path. */
    function parSeconds(pathLength) { return Math.round(5 + 0.6 * pathLength); }

    /** Points for one level; never below 50, so finishing always counts. */
    function levelScore(o) {
        var raw = 400 + 5 * Math.max(0, Math.floor(o.par - o.seconds)) + 25 * (o.flakes || 0) - 40 * (o.wrong || 0) - 100 * (o.hints || 0);
        return Math.max(50, Math.round(raw));
    }

    /**
     * Where one swipe takes the walker: straight on, round the bends of a
     * corridor, stopping at a crossing, a dead end, an item or the tree.
     * Returns the cells passed, the first step included, the start left out.
     */
    function slide(maze, from, d, stopsAt) {
        var out = [], cell = from, dir = d, guard = maze.cols * maze.rows;
        while (guard-- > 0) {
            var next = neighbour(maze, cell, dir);
            if (next < 0) break;
            out.push(next);
            cell = next;
            if (stopsAt && stopsAt(cell)) break;
            if (degree(maze, cell) !== 2) break;
            var back = DIRS[dir].back, turn = -1;
            for (var k = 0; k < 4; k++) if (DIRS[k].bit !== back && maze.open[cell] & DIRS[k].bit) turn = k;
            dir = turn;
        }
        return out;
    }

    /** Direction index from one cell to the next one beside it. */
    function dirBetween(maze, a, b) {
        for (var d = 0; d < 4; d++) if (neighbour(maze, a, d) === b) return d;
        return -1;
    }

    return {
        N: N, E: E, S: S, W: W, DIRS: DIRS, LEVELS: LEVELS, WORDS: WORDS,
        rng: rng, lettersOf: lettersOf, sizeFor: sizeFor, generate: generate, neighbour: neighbour,
        degree: degree, bfs: bfs, pathBetween: pathBetween, buildLevel: buildLevel,
        parSeconds: parSeconds, levelScore: levelScore, slide: slide, dirBetween: dirBetween,
    };
});
