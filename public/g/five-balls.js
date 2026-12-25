/**
 * Xếp 5 bi cùng màu: đưa bi tới ô trống có đường đi, xếp từ 5 bi cùng màu
 * thẳng hàng (ngang, dọc, chéo) để dọn. Mỗi lượt đi không dọn được thì có 3 bi
 * mới. Bàn đầy là hết lượt. Mỗi màu có một kí hiệu riêng cho người khó phân biệt màu.
 */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = 9, NEW = 3;
    var COLORS = ['#fb7185', '#fbbf24', '#34d399', '#38bdf8', '#a78bfa', '#f472b6', '#f5f3ff'];
    var MARKS = ['●', '▲', '■', '◆', '★', '♥', '✚'];
    var grid, small, next, score, selected, busy, cursor = 40;
    var cells = [];
    $('l1').textContent = T('Điểm', 'Score');
    $('l2').textContent = T('Bi tiếp theo', 'Next');
    $('l3').textContent = T('Ô trống', 'Free');
    $('stop').textContent = T('Kết thúc lượt', 'End round');

    for (var i = 0; i < N * N; i++) {
        var b = document.createElement('button');
        b.className = 'cell'; b.dataset.i = i; b.tabIndex = -1;
        b.setAttribute('role', 'gridcell');
        $('board').appendChild(b); cells.push(b);
    }

    function free() { var f = []; grid.forEach(function (v, i) { if (v < 0) f.push(i); }); return f; }
    function pickNext() { next = [0, 1, 2].map(function () { return Math.floor(Math.random() * COLORS.length); }); }
    /** Shows where the next balls will land, as small dots. */
    function plan() {
        small = {};
        var f = shuffle(free());
        next.forEach(function (c, k) { if (f[k] !== undefined) small[f[k]] = c; });
    }
    function ballEl(color, cls) {
        var d = document.createElement('span');
        d.className = 'ball' + (cls ? ' ' + cls : '');
        d.style.background = COLORS[color];
        d.textContent = MARKS[color];
        return d;
    }
    function draw() {
        cells.forEach(function (c, i) {
            c.innerHTML = '';
            c.classList.toggle('cur', i === cursor && document.activeElement === c);
            if (grid[i] >= 0) c.appendChild(ballEl(grid[i], i === selected ? 'sel' : ''));
            else if (small[i] !== undefined) c.appendChild(ballEl(small[i], 'small'));
            var label = grid[i] >= 0 ? T('Bi ', 'Ball ') + MARKS[grid[i]] : T('Ô trống', 'Empty');
            c.setAttribute('aria-label', label + ' ' + (Math.floor(i / N) + 1) + '-' + (i % N + 1));
        });
        $('next').innerHTML = '';
        next.forEach(function (c) { var d = document.createElement('i'); d.style.background = COLORS[c]; $('next').appendChild(d); });
        $('score').textContent = num(score);
        $('free').textContent = free().length;
    }
    /** Cells from a to b through empty cells (4 directions), or null. */
    function path(a, b) {
        var prev = {}, wave = [a];
        prev[a] = a;
        while (wave.length) {
            var at = wave.shift();
            if (at === b) break;
            var x = at % N, y = Math.floor(at / N);
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
                var nx = x + d[0], ny = y + d[1], n = ny * N + nx;
                if (nx >= 0 && ny >= 0 && nx < N && ny < N && grid[n] < 0 && prev[n] === undefined) { prev[n] = at; wave.push(n); }
            });
        }
        if (prev[b] === undefined) return null;
        var out = [b];
        while (out[0] !== a) out.unshift(prev[out[0]]);
        return out;
    }
    /** Every ball in a line of 5 or more through cell i, with i. */
    function lines(i) {
        var color = grid[i], x = i % N, y = Math.floor(i / N), found = [];
        [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(function (d) {
            var run = [i];
            [1, -1].forEach(function (s) {
                for (var k = 1; ; k++) {
                    var nx = x + d[0] * k * s, ny = y + d[1] * k * s;
                    if (nx < 0 || ny < 0 || nx >= N || ny >= N || grid[ny * N + nx] !== color) break;
                    run.push(ny * N + nx);
                }
            });
            if (run.length >= 5) run.forEach(function (c) { if (found.indexOf(c) < 0) found.push(c); });
        });
        return found;
    }
    /** Removes the lines through these cells; returns true when any went. */
    function clear(list) {
        var gone = [];
        list.forEach(function (i) { lines(i).forEach(function (c) { if (gone.indexOf(c) < 0) gone.push(c); }); });
        if (!gone.length) return false;
        // 5 balls: 10 points, each extra ball is worth more (6: 18, 7: 28, 9: 54).
        var gain = 10 + (gone.length - 5) * (gone.length + 2), color = COLORS[grid[gone[0]]];
        score += gain;
        gone.forEach(function (c) {
            var b = cells[c].firstChild, r = cells[c].getBoundingClientRect();
            if (b) b.classList.add('gone');
            FX.burst(r.left + r.width / 2, r.top + r.height / 2, color, 8);
        });
        var mid = cells[gone[Math.floor(gone.length / 2)]].getBoundingClientRect();
        FX.float(mid.left + mid.width / 2, mid.top, '+' + gain, '#fde68a', 26);
        FX.sound('good');
        gone.forEach(function (c) { grid[c] = -1; });
        if (navigator.vibrate) navigator.vibrate(20);
        return true;
    }
    function drop() {
        var placed = [];
        Object.keys(small).forEach(function (k) {
            var i = +k;
            if (grid[i] >= 0) { var f = free(); if (!f.length) return; i = f[Math.floor(Math.random() * f.length)]; }
            grid[i] = small[k]; placed.push(i);
        });
        // Fewer than three landed when the board was nearly full.
        var f = free();
        for (var k = placed.length; k < NEW && f.length; k++) {
            var at = f.splice(Math.floor(Math.random() * f.length), 1)[0];
            grid[at] = next[k]; placed.push(at);
        }
        clear(placed);
        pickNext();
        plan();
    }
    function finish() {
        busy = true;
        FX.sound('lose');
        setTimeout(function () { if (score > 0) FX.confetti(); round.end(score, { text: T('Điểm lượt này', 'Your score this round') }); }, 450);
    }
    function tap(i) {
        if (!round.playing() || busy) return;
        cursor = i;
        if (grid[i] >= 0) { selected = selected === i ? -1 : i; FX.sound('tap'); draw(); return; }
        if (selected < 0) return;
        var p = path(selected, i);
        if (!p) {
            FX.shake(cells[i]); FX.sound('bad');
            return;
        }
        busy = true;
        var color = grid[selected], step = 0;
        var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        grid[selected] = -1; selected = -1;
        (function walk() {
            if (!round.playing()) return;
            p.forEach(function (c) { cells[c].classList.remove('path'); });
            if (step < p.length - 1 && !reduce) {
                cells[p[step]].innerHTML = '';
                cells[p[++step]].innerHTML = '';
                cells[p[step]].appendChild(ballEl(color));
                setTimeout(walk, 35);
                return;
            }
            grid[i] = color;
            cells[i].innerHTML = ''; cells[i].appendChild(ballEl(color, 'land'));
            FX.sound('drop');
            var hit = clear([i]);
            setTimeout(function () {
                if (!hit) drop();
                busy = false;
                draw();
                if (!free().length) finish();
            }, hit ? 260 : 0);
        })();
    }
    $('board').addEventListener('click', function (e) {
        var c = e.target.closest('.cell');
        if (c) tap(+c.dataset.i);
    });
    $('board').addEventListener('keydown', function (e) {
        var x = cursor % N, y = Math.floor(cursor / N);
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (d) {
            e.preventDefault();
            x = Math.min(N - 1, Math.max(0, x + d[0])); y = Math.min(N - 1, Math.max(0, y + d[1]));
            cursor = y * N + x;
            cells[cursor].focus({ preventScroll: true });
            draw();
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            tap(cursor);
        }
    });
    $('stop').onclick = function () { if (round.playing()) round.end(score); };
    FX.soundButton();

    grid = new Array(N * N).fill(-1); small = {}; next = []; score = 0; selected = -1;
    draw();
    var round = Round({
        title: T('Xếp 5 bi cùng màu', 'Five in a Row Balls'),
        help: T('Chạm bi rồi chạm ô trống để đưa bi tới. Xếp 5 bi cùng màu thẳng hàng để dọn. Bàn đầy là hết lượt.',
            'Tap a ball, then an empty cell. Line up 5 of one colour to clear them. A full board ends the round.'),
        chip: { hint: T('Mẹo: dọn bi ở giữa bàn trước, để còn đường đi.', 'Tip: clear the middle first to keep paths open.') },
        start: function () {
            grid = new Array(N * N).fill(-1); score = 0; selected = -1; busy = false; cursor = 40;
            next = [0, 1, 2, 3, 4].map(function () { return Math.floor(Math.random() * COLORS.length); });
            plan(); drop();
            draw();
            cells[cursor].tabIndex = 0;
            cells[cursor].focus({ preventScroll: true });
        },
    });
    // Arrow keys move around the board from the one focusable cell.
    cells.forEach(function (c, i) { c.addEventListener('focus', function () { cursor = i; cells.forEach(function (o) { o.tabIndex = o === c ? 0 : -1; }); }); });
})();
