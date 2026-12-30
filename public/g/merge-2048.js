(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var COLORS = { 2: '#ede9fe', 4: '#ddd6fe', 8: '#fde68a', 16: '#fcd34d', 32: '#fbbf24', 64: '#fb923c', 128: '#f472b6', 256: '#34d399', 512: '#22d3ee', 1024: '#60a5fa', 2048: '#facc15' };
    var grid, score;
    $('l1').textContent = T('Ô lớn nhất', 'Best tile');
    $('l2').textContent = T('Điểm', 'Score');
    $('stop').textContent = T('Kết thúc lượt', 'End round');

    function add() {
        var free = [];
        grid.forEach(function (v, i) { if (!v) free.push(i); });
        var at = free[Math.floor(Math.random() * free.length)];
        grid[at] = Math.random() < 0.9 ? 2 : 4;
        return at;
    }
    function draw(fresh) {
        $('board').innerHTML = '';
        grid.forEach(function (v, i) {
            var c = document.createElement('div');
            c.className = 'cell' + (fresh.indexOf(i) >= 0 ? ' new' : '');
            if (v) { c.textContent = v; c.style.background = COLORS[v] || '#facc15'; if (v > 999) c.style.fontSize = 'clamp(15px, 5vw, 26px)'; }
            $('board').appendChild(c);
        });
        $('score').textContent = num(score);
        $('top').textContent = Math.max.apply(null, grid);
    }
    /** Doc 154: src/data/achievements/g9k-2048.json. A g9k.js kept from before has no achieve(). */
    function earned(id) { if (window.G9K && G9K.achieve) G9K.achieve(id); }
    var TILES = [128, 512, 1024, 2048];
    /** The round is over: no move left, or the player ended it. */
    function finish() {
        if (!round.playing()) return;
        var top = Math.max.apply(null, grid);
        if (top >= 256 && [0, 3, 12, 15].some(function (i) { return grid[i] === top; })) earned('keep-corner');
        round.end(score);
    }
    /** The four cells of line n, in the order tiles slide. */
    function line(dir, n) {
        return [0, 1, 2, 3].map(function (k) {
            return dir === 'left' ? n * 4 + k : dir === 'right' ? n * 4 + 3 - k : dir === 'up' ? k * 4 + n : (3 - k) * 4 + n;
        });
    }
    /** { next, gain, made } of a move: made is the tiles merged into; next is null when nothing moves. */
    function slide(dir) {
        var next = grid.slice(), gain = 0, moved = false, made = [];
        for (var n = 0; n < 4; n++) {
            var cells = line(dir, n), tiles = cells.map(function (i) { return grid[i]; }).filter(Boolean), out = [];
            for (var k = 0; k < tiles.length; k++) {
                if (tiles[k] === tiles[k + 1]) { out.push(tiles[k] * 2); made.push(tiles[k] * 2); gain += tiles[k] * 2; k++; } else out.push(tiles[k]);
            }
            cells.forEach(function (i, p) { next[i] = out[p] || 0; if (next[i] !== grid[i]) moved = true; });
        }
        return { next: moved ? next : null, gain: gain, made: made };
    }
    function move(dir) {
        if (!round.playing()) return;
        var m = slide(dir);
        if (!m.next) return;
        grid = m.next; score += m.gain;
        draw([add()]);
        TILES.forEach(function (n) { if (m.made.indexOf(n) >= 0) earned('tile-' + n); });
        if (score >= 1000 && score - m.gain < 1000) earned('first-thousand');
        if (!['left', 'right', 'up', 'down'].some(function (d) { return slide(d).next; })) {
            setTimeout(finish, 500);
        }
    }
    addEventListener('keydown', function (e) {
        var dir = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
        if (dir && round.playing()) { e.preventDefault(); move(dir); }
    });
    var from = null;
    $('board').addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; this.setPointerCapture(e.pointerId); });
    $('board').addEventListener('pointerup', function (e) {
        if (!from) return;
        var dx = e.clientX - from[0], dy = e.clientY - from[1];
        from = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    $('stop').onclick = finish;
    grid = new Array(16).fill(0); score = 0; draw([]);
    // Khoảnh khắc Game9K: the board as numbers, drawn again on the card (no picture).
    if (window.G9K && G9K.scene) G9K.scene(function () { return grid.some(Boolean) ? { g: grid.slice() } : null; });
    var round = Round({
        title: T('Ghép số 2048', '2048 Merge'),
        help: T('Vuốt hoặc dùng phím mũi tên để dồn ô. Hai ô giống nhau ghép thành một. Hết nước đi là hết lượt.', 'Swipe or use the arrow keys. Equal tiles merge. The round ends when no move is left.'),
        chip: { hint: T('Mẹo: giữ ô lớn nhất ở một góc cho dễ ghép.', 'Tip: keep your biggest tile in one corner.') },
        start: function () { grid = new Array(16).fill(0); score = 0; draw([add(), add()]); $('board').focus({ preventScroll: true }); },
    });
})();
