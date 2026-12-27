/**
 * Ngọc lục giác · luật chơi (docs/nghiep-vu/145-ngoc-luc-giac.md). Mã của Game9K. Chạy trong trang và trong Node.
 *
 * Bàn tổ ong tọa độ trục (q, r), bán kính R: ô thỏa max(|q|, |r|, |q+r|) <= R.
 * Ba trục: q, r, -q-r. Đặt cụm ngọc vào ô trống; hàng đầy theo một trong ba trục thì nổ.
 * Điểm: 10 mỗi ô đặt + (100 mỗi hàng + 12 mỗi ô nổ) × combo liên tiếp.
 * Một lượt chơi đi qua 10 chặng: đủ số hàng mục tiêu thì sang chặng, hết nước đi thì dừng.
 * Luật và hình dạng lấy cảm hứng từ template hexa-clear-puzzle của OpenGame (Apache-2.0);
 * bản Game9K viết lại, không sao chép mã.
 */
(function (root) {
    'use strict';
    var SLOTS = 3, PLACE = 10, LINE = 100, CELL = 12;
    var RULES = { slots: SLOTS, placementPoints: PLACE, linePoints: LINE, cellPoints: CELL };
    var GEMS = [
        { light: '#cffff8', face: '#37e4dd', edge: '#097d9d', dark: '#114365' },
        { light: '#e7daff', face: '#a888ff', edge: '#6147d4', dark: '#38257a' },
        { light: '#ffeac0', face: '#ffc064', edge: '#dc7154', dark: '#80395a' },
        { light: '#ffd6ed', face: '#fb81c5', edge: '#b74092', dark: '#68285c' },
        { light: '#ddebff', face: '#7fb0ff', edge: '#3c6ad7', dark: '#223b83' }
    ];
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
        arc: [[0, 0], [-1, 0], [-1, 1], [0, 1], [1, 0]]
    };
    var LEVELS = [
        { name: ['Ánh sáng đầu tiên', 'First Light'], radius: 3, goal: 2, seams: [[1, 0, [3, 4], 0]], stones: [[-1, -1, 1], [0, 2, 2], [2, -2, 4]], deck: ['pair', 'dot', 'cup', 'down', 'bar', 'dot', 'slash', 'bend', 'crown'] },
        { name: ['Dòng chảy xanh', 'Blue Current'], radius: 3, goal: 3, seams: [[0, 0, [2, 3], 4], [2, -2, [1, 2], 0]], stones: [[-2, 0, 1], [1, -2, 2]], deck: ['down', 'slash', 'bar', 'dot', 'stem', 'cup', 'pair', 'rake', 'bend'] },
        { name: ['Giao thoa lăng kính', 'Prism Crossing'], radius: 3, goal: 4, seams: [[0, 0, [3], 1], [1, 0, [3], 0]], stones: [[2, -1, 2], [-2, 1, 4]], deck: ['dot', 'rake', 'crown', 'pair', 'stem', 'bend', 'slash', 'bar', 'cup'] },
        { name: ['Vườn đá quý', 'Opal Garden'], radius: 3, goal: 5, seams: [[1, -1, [2, 3], 3], [2, 2, [1, 2, 3], 2]], stones: [[2, 0, 4], [-1, 2, 0], [-2, 0, 1]], deck: ['pair', 'rake', 'kite', 'down', 'dot', 'hook', 'stem', 'fan', 'bar', 'slash', 'crown', 'dot'] },
        { name: ['Kho tím', 'Violet Vault'], radius: 4, goal: 7, seams: [[0, -2, [2, 3, 4], 1], [1, 2, [3, 4], 4]], stones: [[-3, 0, 3], [3, -2, 0], [1, -3, 2], [0, 0, 1]], deck: ['stem', 'pair', 'fan', 'cup', 'rake', 'hook', 'dot', 'kite', 'bar', 'slash', 'down', 'crown'] },
        { name: ['Vết nứt hổ phách', 'Amber Fault'], radius: 4, goal: 8, seams: [[2, -1, [3, 4], 2], [0, 2, [2, 3], 3]], stones: [[-2, 2, 0], [-1, -1, 4], [0, 1, 2], [1, -3, 4]], deck: ['slash', 'down', 'wave', 'dot', 'bar', 'fan', 'rake', 'pair', 'flare', 'stem', 'cup', 'dot'] },
        { name: ['Kinh tuyến hoa hồng', 'Rose Meridian'], radius: 4, goal: 10, seams: [[1, 0, [3, 4, 5], 3], [0, -3, [2, 3], 1], [2, -3, [2, 3, 4], 0]], stones: [[-1, -1, 2], [2, -2, 4], [0, 3, 1]], deck: ['bar', 'down', 'rake', 'arc', 'dot', 'kite', 'hook', 'slash', 'crown', 'stem', 'wave', 'pair'] },
        { name: ['Hoa cực', 'Polar Bloom'], radius: 4, goal: 12, seams: [[1, -2, [2, 3, 4], 4], [2, 2, [1, 2, 3], 0], [0, 2, [1, 2, 3], 1]], stones: [[0, -3, 3], [-2, 3, 2], [1, 1, 3], [3, -1, 2]], deck: ['stem', 'bar', 'rake', 'fan', 'arc', 'dot', 'flare', 'slash', 'bend', 'wave', 'down', 'pair'] },
        { name: ['Vương miện mặt trời', 'Solar Crown'], radius: 4, goal: 14, seams: [[0, 0, [3, 4, 5], 2], [1, 0, [3, 4, 5], 3], [2, 0, [3, 4, 5], 1]], stones: [[3, -2, 4], [2, 1, 0], [-2, -1, 4], [-3, 2, 0]], deck: ['bar', 'stem', 'rake', 'flare', 'crown', 'slash', 'kite', 'dot', 'wave', 'hook', 'dot', 'pair'] },
        { name: ['Lăng kính vô hạn', 'Infinite Prism'], radius: 4, goal: 16, seams: [[0, -2, [2, 3, 4], 4], [1, -2, [3, 4, 5], 1], [2, -2, [1, 2, 3], 3], [1, 3, [1, 2, 3], 2]], stones: [[-4, 3, 0], [3, -4, 2], [1, 1, 4], [0, 0, 0]], deck: ['stem', 'bar', 'rake', 'arc', 'hook', 'down', 'wave', 'cup', 'dot', 'flare', 'kite', 'pair', 'fan', 'slash', 'dot'] }
    ];
    var AXES = [function (c) { return c.q; }, function (c) { return c.r; }, function (c) { return -c.q - c.r; }];
    function cellId(q, r) { return q + ':' + r; }
    function makeBoard(radius) {
        var cells = [], q, r;
        for (q = -radius; q <= radius; q++) for (r = Math.max(-radius, -radius - q); r <= Math.min(radius, radius - q); r++) cells.push({ q: q, r: r, id: cellId(q, r) });
        var groups = [], a, i;
        for (a = 0; a < 3; a++) for (i = -radius; i <= radius; i++) groups.push(cells.filter(function (c) { return AXES[a](c) === i; }));
        return { cells: cells, groups: groups };
    }
    function makeLevel(index) {
        var level = LEVELS[index], board = makeBoard(level.radius), tiles = {}, s, group, pos;
        for (s = 0; s < level.seams.length; s++) {
            group = board.groups[level.seams[s][0] * (level.radius * 2 + 1) + level.seams[s][1] + level.radius];
            for (pos = 0; pos < group.length; pos++) if (level.seams[s][2].indexOf(pos) < 0) tiles[group[pos].id] = level.seams[s][3];
        }
        for (s = 0; s < level.stones.length; s++) tiles[cellId(level.stones[s][0], level.stones[s][1])] = level.stones[s][2];
        return { level: level, board: board, tiles: tiles };
    }
    function fullLines(board, tiles) {
        return board.groups.filter(function (group) { return group.every(function (c) { return c.id in tiles; }); });
    }
    function fits(state, piece, q, r) {
        if (!piece || !Number.isInteger(q) || !Number.isInteger(r)) return false;
        var radius = state.level.radius;
        return piece.offsets.every(function (o) {
            var x = q + o[0], y = r + o[1];
            return Math.max(Math.abs(x), Math.abs(y), Math.abs(x + y)) <= radius && !(cellId(x, y) in state.tiles);
        });
    }
    function hasMove(state) {
        return state.tray.some(function (piece) {
            return piece && state.board.cells.some(function (c) { return fits(state, piece, c.q, c.r); });
        });
    }
    function refill(state) {
        state.tray = [];
        for (var i = 0; i < SLOTS; i++) {
            var serial = state.cursor++;
            state.tray.push({ offsets: SHAPES[state.level.deck[serial % state.level.deck.length]], color: (serial + state.index) % GEMS.length });
        }
    }
    /** Một lượt chơi: đi từ chặng 0, điểm cộng dồn qua các chặng. */
    function createRun() {
        var made = makeLevel(0);
        var state = { index: 0, level: made.level, board: made.board, tiles: made.tiles, tray: [], cursor: 0, score: 0, lines: 0, combo: 0, bestCombo: 0, moves: 0, phase: 'playing', result: null };
        refill(state);
        return state;
    }
    function place(state, slot, q, r) {
        var piece = state.tray[slot];
        if (state.phase !== 'playing' || !fits(state, piece, q, r)) return null;
        var i, lines, seen = {}, cleared = [], points;
        for (i = 0; i < piece.offsets.length; i++) state.tiles[cellId(q + piece.offsets[i][0], r + piece.offsets[i][1])] = piece.color;
        lines = fullLines(state.board, state.tiles);
        lines.forEach(function (group) { group.forEach(function (c) { if (!seen[c.id]) { seen[c.id] = 1; cleared.push({ q: c.q, r: c.r, id: c.id, color: state.tiles[c.id] }); } }); });
        cleared.forEach(function (c) { delete state.tiles[c.id]; });
        state.moves++;
        state.combo = lines.length ? state.combo + 1 : 0;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        state.lines += lines.length;
        points = piece.offsets.length * PLACE + (lines.length * LINE + cleared.length * CELL) * state.combo;
        state.score += points;
        state.tray[slot] = null;
        if (state.tray.every(function (p) { return p === null; })) refill(state);
        if (state.lines >= state.level.goal) {
            if (state.index >= LEVELS.length - 1) { state.phase = 'victory'; state.result = 'win'; }
            else { state.phase = 'stageclear'; state.result = 'stageclear'; }
        } else if (!hasMove(state)) { state.phase = 'gameover'; state.result = 'loss'; }
        return { q: q, r: r, color: piece.color, lines: lines, cleared: cleared, points: points, combo: state.combo };
    }
    /** Sang chặng kế: bàn mới, điểm và số hàng của lượt giữ nguyên. */
    function nextStage(state) {
        if (state.phase !== 'stageclear' || state.index >= LEVELS.length - 1) return false;
        var made = makeLevel(state.index + 1), score = state.score, lines = state.lines, moves = state.moves, best = state.bestCombo;
        state.index++; state.level = made.level; state.board = made.board; state.tiles = made.tiles;
        state.score = score; state.lines = lines; state.moves = moves; state.bestCombo = best;
        state.combo = 0; state.phase = 'playing'; state.result = null;
        refill(state);
        return true;
    }
    // ─── Bản lưu: chỉ lưu chặng đã qua và điểm, không lưu bàn ───
    function pack(state) { return { stage: state.index, score: state.score, lines: state.lines, moves: state.moves }; }
    function resume(saved) {
        if (!saved || typeof saved !== 'object') return null;
        var stage = saved.stage, score = saved.score;
        if (!Number.isInteger(stage) || stage < 0 || stage >= LEVELS.length) return null;
        if (!Number.isInteger(score) || score < 0) return null;
        var state = createRun();
        for (var i = 0; i < stage; i++) { state.index = i; state.phase = 'stageclear'; if (!nextStage(state)) return null; }
        state.score = score;
        state.lines = Number.isInteger(saved.lines) && saved.lines >= 0 ? saved.lines : 0;
        state.moves = Number.isInteger(saved.moves) && saved.moves >= 0 ? saved.moves : 0;
        return state;
    }
    function reached(saved) { return saved && Number.isInteger(saved.stage) ? saved.stage + 1 : 0; }
    function label(saved) {
        if (!saved || !Number.isInteger(saved.stage)) return { done: true };
        return { level: saved.stage + 1, score: Number.isInteger(saved.score) ? saved.score : 0, done: saved.stage >= LEVELS.length - 1 && saved.done === true };
    }
    var api = { RULES: RULES, GEMS: GEMS, SHAPES: SHAPES, LEVELS: LEVELS, SLOTS: SLOTS, cellId: cellId, makeBoard: makeBoard, makeLevel: makeLevel, fullLines: fullLines, fits: fits, hasMove: hasMove, createRun: createRun, place: place, nextStage: nextStage, pack: pack, resume: resume, reached: reached, label: label };
    root.HexCore = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
