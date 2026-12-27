/**
 * Ngọc Lục Giác · luật xếp khối trên bảng tổ ong, mười chặng, bản lưu. Chạy trong trang và trong Node.
 * Chuyển từ mẫu hexa-clear-puzzle (nexu-io/opengame, MIT theo provenance.json): xem licenses.txt.
 */
(function (root) {
    'use strict';
    var SLOTS = 3, GEMS = 5;
    var AXES = [function (c) { return c.q; }, function (c) { return c.r; }, function (c) { return -c.q - c.r; }];
    var SHAPES = {
      dot: [[0, 0]],
      pair: [[0, 0], [1, 0]],
      down: [[0, 0], [0, 1]],
      slash: [[0, 0], [-1, 1]],
      bar: [[0, 0], [-1, 0], [1, 0]],
      stem: [[0, 0], [0, -1], [0, 1]],
      rake: [[0, 0], [1, -1], [-1, 1]],
      crown: [[0, 0], [1, -1], [1, 0]],
      cup: [[0, 0], [-1, 1], [0, 1]],
      bend: [[0, 0], [1, 0], [0, 1]],
      hook: [[0, 0], [-1, 0], [0, 1], [0, 2]],
      kite: [[0, 0], [1, 0], [0, 1], [1, 1]],
      wave: [[0, 0], [1, 0], [-1, 1], [-1, 2]],
      fan: [[0, 0], [1, -1], [1, 0], [0, 1]],
      flare: [[0, 0], [-1, 0], [1, 0], [-1, 1], [0, 1]],
      arc: [[0, 0], [-1, 0], [-1, 1], [0, 1], [1, 0]],
    };
    // Mỗi chặng đổ sẵn vài đường: [trục, số đường, vị trí bỏ trống, màu]. Khay khối lặp lại theo đúng thứ tự của chặng.
    var LEVELS = [
      { radius: 3, goal: 2, seams: [[1, 0, [3, 4], 0]], stones: [[-1, -1, 1], [0, 2, 2], [2, -2, 4]], deck: ['pair', 'dot', 'cup', 'down', 'bar', 'dot', 'slash', 'bend', 'crown'] },
      { radius: 3, goal: 3, seams: [[0, 0, [2, 3], 4], [2, -2, [1, 2], 0]], stones: [[-2, 0, 1], [1, -2, 2]], deck: ['down', 'slash', 'bar', 'dot', 'stem', 'cup', 'pair', 'rake', 'bend'] },
      { radius: 3, goal: 4, seams: [[0, 0, [3], 1], [1, 0, [3], 0]], stones: [[2, -1, 2], [-2, 1, 4]], deck: ['dot', 'rake', 'crown', 'pair', 'stem', 'bend', 'slash', 'bar', 'cup'] },
      { radius: 3, goal: 5, seams: [[1, -1, [2, 3], 3], [2, 2, [1, 2, 3], 2]], stones: [[2, 0, 4], [-1, 2, 0], [-2, 0, 1]], deck: ['pair', 'rake', 'kite', 'down', 'dot', 'hook', 'stem', 'fan', 'bar', 'slash', 'crown', 'dot'] },
      { radius: 4, goal: 7, seams: [[0, -2, [2, 3, 4], 1], [1, 2, [3, 4], 4]], stones: [[-3, 0, 3], [3, -2, 0], [1, -3, 2], [0, 0, 1]], deck: ['stem', 'pair', 'fan', 'cup', 'rake', 'hook', 'dot', 'kite', 'bar', 'slash', 'down', 'crown'] },
      { radius: 4, goal: 8, seams: [[2, -1, [3, 4], 2], [0, 2, [2, 3], 3]], stones: [[-2, 2, 0], [-1, -1, 4], [0, 1, 2], [1, -3, 4]], deck: ['slash', 'down', 'wave', 'dot', 'bar', 'fan', 'rake', 'pair', 'flare', 'stem', 'cup', 'dot'] },
      { radius: 4, goal: 10, seams: [[1, 0, [3, 4, 5], 3], [0, -3, [2, 3], 1], [2, -3, [2, 3, 4], 0]], stones: [[-1, -1, 2], [2, -2, 4], [0, 3, 1]], deck: ['bar', 'down', 'rake', 'arc', 'dot', 'kite', 'hook', 'slash', 'crown', 'stem', 'wave', 'pair'] },
      { radius: 4, goal: 12, seams: [[1, -2, [2, 3, 4], 4], [2, 2, [1, 2, 3], 0], [0, 2, [1, 2, 3], 1]], stones: [[0, -3, 3], [-2, 3, 2], [1, 1, 3], [3, -1, 2]], deck: ['stem', 'bar', 'rake', 'fan', 'arc', 'dot', 'flare', 'slash', 'bend', 'wave', 'down', 'pair'] },
      { radius: 4, goal: 14, seams: [[0, 0, [3, 4, 5], 2], [1, 0, [3, 4, 5], 3], [2, 0, [3, 4, 5], 1]], stones: [[3, -2, 4], [2, 1, 0], [-2, -1, 4], [-3, 2, 0]], deck: ['bar', 'stem', 'rake', 'flare', 'crown', 'slash', 'kite', 'dot', 'wave', 'hook', 'dot', 'pair'] },
      { radius: 4, goal: 16, seams: [[0, -2, [2, 3, 4], 4], [1, -2, [3, 4, 5], 1], [2, -2, [1, 2, 3], 3], [1, 3, [1, 2, 3], 2]], stones: [[-4, 3, 0], [3, -4, 2], [1, 1, 4], [0, 0, 0]], deck: ['stem', 'bar', 'rake', 'arc', 'hook', 'down', 'wave', 'cup', 'dot', 'flare', 'kite', 'pair', 'fan', 'slash', 'dot'] },
    ];

    function cellId(q, r) { return q + ':' + r; }
    function makeBoard(radius) {
        var cells = [];
        for (var q = -radius; q <= radius; q++) for (var r = Math.max(-radius, -radius - q); r <= Math.min(radius, radius - q); r++) cells.push({ q: q, r: r, id: cellId(q, r) });
        var groups = [];
        AXES.forEach(function (axis) { for (var i = -radius; i <= radius; i++) groups.push(cells.filter(function (c) { return axis(c) === i; })); });
        return { radius: radius, cells: cells, groups: groups };
    }
    function piece(index, serial) { var deck = LEVELS[index].deck; return { offsets: SHAPES[deck[serial % deck.length]], color: (serial + index) % GEMS }; }
    function create(index) {
        var level = LEVELS[index], board = makeBoard(level.radius), tiles = {};
        level.seams.forEach(function (s) {
            board.groups[s[0] * (level.radius * 2 + 1) + s[1] + level.radius].forEach(function (cell, at) { if (s[2].indexOf(at) < 0) tiles[cell.id] = s[3]; });
        });
        level.stones.forEach(function (s) { tiles[cellId(s[0], s[1])] = s[2]; });
        var g = { i: index, board: board, tiles: tiles, goal: level.goal, cursor: 0, tray: [], score: 0, lines: 0, combo: 0, moves: 0, over: '' };
        refill(g);
        return g;
    }
    function refill(g) { g.tray = []; for (var i = 0; i < SLOTS; i++) g.tray.push(piece(g.i, g.cursor++)); }
    function fits(g, p, q, r) {
        if (!p) return false;
        return p.offsets.every(function (o) { var x = q + o[0], y = r + o[1]; return Math.max(Math.abs(x), Math.abs(y), Math.abs(x + y)) <= g.board.radius && g.tiles[cellId(x, y)] === undefined; });
    }
    /** Các đường sẽ đầy nếu thêm các ô `extra`. */
    function fullLines(g, extra) {
        return g.board.groups.filter(function (line) { return line.every(function (c) { return g.tiles[c.id] !== undefined || (extra && extra.indexOf(c.id) >= 0); }); });
    }
    function hasMove(g) { return g.tray.some(function (p) { return p && g.board.cells.some(function (c) { return fits(g, p, c.q, c.r); }); }); }
    /** Đặt khối ở ô (q, r); null khi không đặt được. Điểm: 10 mỗi viên đặt, cộng (100 mỗi đường + 12 mỗi viên xoá) nhân số lượt liền có xoá. */
    function place(g, slot, q, r) {
        var p = g.tray[slot];
        if (g.over || !fits(g, p, q, r)) return null;
        p.offsets.forEach(function (o) { g.tiles[cellId(q + o[0], r + o[1])] = p.color; });
        var lines = fullLines(g), cleared = [], seen = {};
        lines.forEach(function (line) { line.forEach(function (c) { if (!seen[c.id]) { seen[c.id] = 1; cleared.push({ q: c.q, r: c.r, id: c.id, color: g.tiles[c.id] }); } }); });
        cleared.forEach(function (c) { delete g.tiles[c.id]; });
        g.moves++; g.combo = lines.length ? g.combo + 1 : 0; g.lines += lines.length;
        var points = p.offsets.length * 10 + (lines.length * 100 + cleared.length * 12) * g.combo;
        g.score += points;
        g.tray[slot] = null;
        if (g.tray.every(function (x) { return !x; })) refill(g);
        if (g.lines >= g.goal) g.over = 'win'; else if (!hasMove(g)) g.over = 'lose';
        return { q: q, r: r, color: p.color, lines: lines, cleared: cleared, points: points, combo: g.combo };
    }

    // ─── Bản lưu ───
    function pack(g) { return { i: g.i, tiles: Object.keys(g.tiles).map(function (id) { return [id, g.tiles[id]]; }), used: g.tray.map(function (p) { return !p; }), cursor: g.cursor, score: g.score, lines: g.lines, combo: g.combo, moves: g.moves }; }
    function whole(n, max) { return typeof n === 'number' && n >= 0 && n <= (max || 1e9) && Math.floor(n) === n; }
    /** Ván dở từ bản lưu; null khi bản lưu hỏng. */
    function resume(o) {
        if (!o || !whole(o.i, LEVELS.length - 1) || !Array.isArray(o.tiles) || !Array.isArray(o.used) || o.used.length !== SLOTS) return null;
        if (!whole(o.cursor, 1e6) || o.cursor < SLOTS || o.cursor % SLOTS || !whole(o.score) || !whole(o.lines) || !whole(o.combo) || !whole(o.moves)) return null;
        var g = create(o.i), ids = {}, ok = true;
        g.board.cells.forEach(function (c) { ids[c.id] = 1; });
        g.tiles = {};
        o.tiles.forEach(function (t) { if (Array.isArray(t) && ids[t[0]] && whole(t[1], GEMS - 1)) g.tiles[t[0]] = t[1]; else ok = false; });
        g.cursor = o.cursor - SLOTS; refill(g);
        o.used.forEach(function (u, i) { if (u === true) g.tray[i] = null; });
        g.score = o.score; g.lines = o.lines; g.combo = o.combo; g.moves = o.moves;
        return ok && g.lines < g.goal && hasMove(g) ? g : null;
    }
    /** Bản lưu đã kiểm: số chặng đã qua, kỷ lục, ván dở. */
    function clean(o) {
        o = o && typeof o === 'object' ? o : {};
        var now = resume(o.now), done = whole(o.done, LEVELS.length) ? o.done : 0;
        return { done: done, best: whole(o.best) ? o.best : 0, now: now && now.i <= done ? pack(now) : null };
    }
    function reached(o) { return clean(o).done; }
    function label(o) { var k = clean(o); return { level: Math.min(LEVELS.length, k.done + 1), score: k.best, done: k.done === LEVELS.length }; }

    var api = { SLOTS: SLOTS, GEMS: GEMS, SHAPES: SHAPES, LEVELS: LEVELS, cellId: cellId, create: create, fits: fits, fullLines: fullLines, hasMove: hasMove, place: place, pack: pack, resume: resume, clean: clean, reached: reached, label: label };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HexCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
