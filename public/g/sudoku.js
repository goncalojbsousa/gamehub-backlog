(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var LEVELS = [
        { key: 'easy', name: T('Dễ', 'Easy') },
        { key: 'medium', name: T('Vừa', 'Medium') },
        { key: 'hard', name: T('Khó', 'Hard') },
        { key: 'very-hard', name: T('Rất khó', 'Very hard') },
    ];
    var level = LEVELS[0];
    var given, value, notes, solution, sel = 40, noting = false, cells = [], padKeys = {};
    $('l1').textContent = T('Thời gian', 'Time');
    $('l2').textContent = T('Mức', 'Level');
    $('quit').textContent = T('Bỏ cuộc', 'Give up');

    /** Row, column and box of every cell, and the 20 peers of each. */
    var PEERS = [];
    for (var i = 0; i < 81; i++) {
        var r = Math.floor(i / 9), c = i % 9, list = [];
        for (var j = 0; j < 81; j++) {
            var r2 = Math.floor(j / 9), c2 = j % 9;
            if (j !== i && (r2 === r || c2 === c || (Math.floor(r2 / 3) === Math.floor(r / 3) && Math.floor(c2 / 3) === Math.floor(c / 3)))) list.push(j);
        }
        PEERS.push(list);
    }

    // Board: nine boxes of nine cells, so the box lines are thicker.
    for (var b = 0; b < 9; b++) {
        var box = document.createElement('div');
        box.className = 'box';
        for (var k = 0; k < 9; k++) {
            var idx = (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + k % 3;
            var cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.i = idx;
            cells[idx] = cell;
            box.appendChild(cell);
        }
        $('board').appendChild(box);
    }
    $('board').setAttribute('aria-label', T('Lưới Sudoku', 'Sudoku grid'));
    $('board').addEventListener('pointerdown', function (e) {
        var t = e.target.closest('.cell');
        if (!t || !round.playing()) return;
        sel = +t.dataset.i;
        draw();
    });

    // Pad: 1–9, notes, erase.
    function key(label, cls, act) {
        var btn = document.createElement('button');
        btn.textContent = label;
        if (cls) btn.className = cls;
        btn.addEventListener('click', function () { if (round.playing()) act(); $('board').focus({ preventScroll: true }); });
        $('pad').appendChild(btn);
        return btn;
    }
    [1, 2, 3, 4, 5, 'n', 6, 7, 8, 9, 'x'].forEach(function (d) {
        if (d === 'n') padKeys.n = key(T('✎ Ghi chú', '✎ Notes'), 'tool note', function () { noting = !noting; draw(); });
        else if (d === 'x') padKeys.x = key(T('⌫ Xoá', '⌫ Erase'), 'tool erase', erase);
        else padKeys[d] = key(String(d), '', function () { put(d); });
    });
    padKeys.n.setAttribute('aria-pressed', 'false');

    function put(d) {
        if (given[sel]) return;
        if (noting) {
            if (value[sel]) return;
            notes[sel] ^= 1 << d;
        } else {
            value[sel] = value[sel] === d ? 0 : d;
            notes[sel] = 0;
            // A placed digit is no longer a candidate for its peers.
            if (value[sel]) PEERS[sel].forEach(function (p) { notes[p] &= ~(1 << d); });
        }
        draw();
        check();
    }
    function erase() {
        if (given[sel]) return;
        value[sel] = 0; notes[sel] = 0;
        draw();
    }
    function bad(i) {
        return value[i] && PEERS[i].some(function (p) { return value[p] === value[i]; });
    }
    function draw() {
        var v = value[sel], counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        value.forEach(function (x) { counts[x]++; });
        cells.forEach(function (el, i) {
            var cls = 'cell';
            if (given[i]) cls += ' given';
            if (i === sel) cls += ' sel';
            else if (v && value[i] === v) cls += ' same';
            else if (PEERS[sel].indexOf(i) >= 0) cls += ' peer';
            if (bad(i)) cls += ' bad';
            el.className = cls;
            if (value[i]) el.textContent = value[i];
            else if (notes[i]) {
                var h = '<div class="notes">';
                for (var d = 1; d <= 9; d++) h += '<span>' + (notes[i] & (1 << d) ? d : '') + '</span>';
                el.innerHTML = h + '</div>';
            } else el.textContent = '';
        });
        for (var d = 1; d <= 9; d++) padKeys[d].classList.toggle('done', counts[d] >= 9);
        padKeys.n.classList.toggle('on', noting);
        padKeys.n.setAttribute('aria-pressed', String(noting));
    }
    function check() {
        if (value.join('') !== solution) return;
        clock.stop();
        var sec = Math.max(1, Math.ceil(clock.ms() / 1000));
        $('time').textContent = clockText(sec);
        $('board').classList.add('won');
        $('quit').hidden = true;
        setTimeout(function () {
            round.end(sec, { shown: clockText(sec), text: T('Thời gian hoàn thành', 'Finish time') + ' · ' + T('mức ', 'level: ') + level.name });
        }, 600);
    }

    addEventListener('keydown', function (e) {
        if (!round.playing()) return;
        var r = Math.floor(sel / 9), c = sel % 9;
        var move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
        if (move) {
            e.preventDefault();
            sel = ((r + move[0] + 9) % 9) * 9 + (c + move[1] + 9) % 9;
            draw();
        } else if (/^[1-9]$/.test(e.key)) { e.preventDefault(); put(+e.key); }
        else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { e.preventDefault(); erase(); }
        else if (e.key === 'n' || e.key === 'N') { noting = !noting; draw(); }
    });

    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });

    /** Board and pad sized to the stage: pad below in portrait, beside in landscape. */
    function layout() {
        var st = $('stage'), w = st.clientWidth - 24, h = st.clientHeight - 16, play = $('play'), size;
        var side = w > h * 1.15;
        play.classList.toggle('side', side);
        if (side) {
            var p = Math.min(230, Math.max(130, w * 0.32));
            size = Math.min(h, w - p - 12);
            play.style.setProperty('--p', p + 'px');
        } else {
            size = Math.min(w, h - Math.min(110, Math.max(94, h * 0.16)) - 10);
        }
        play.style.setProperty('--b', Math.max(180, Math.floor(size)) + 'px');
    }
    addEventListener('resize', layout);
    layout();

    function empty() {
        given = new Array(81).fill(false); value = new Array(81).fill(0); notes = new Array(81).fill(0);
    }
    empty(); draw();

    $('quit').onclick = function () {
        if (!round.playing()) return;
        clock.stop();
        $('quit').hidden = true;
        round.end(undefined, { heading: T('Đã bỏ cuộc', 'You gave up'), text: T('Lượt này không tính điểm', 'No score this round') + ' · ' + T('mức ', 'level: ') + level.name });
    };

    var round = Round({
        title: T('Sudoku', 'Sudoku'),
        help: T('Điền số 1–9 để mỗi hàng, cột và khối 3×3 có đủ chín số. Chọn mức rồi bấm Bắt đầu. Giải càng nhanh càng tốt.', 'Fill in 1–9 so every row, column and 3×3 box holds all nine. Pick a level, then Start. The faster, the better.'),
        start: function () {
            var puzzle = sudoku.generate(level.key);
            solution = sudoku.solve(puzzle);
            empty();
            for (var i = 0; i < 81; i++) if (puzzle[i] !== '.') { given[i] = true; value[i] = +puzzle[i]; }
            sel = value.indexOf(0); noting = false;
            $('board').classList.remove('won');
            $('lvl').textContent = level.name;
            $('quit').hidden = false;
            layout(); draw();
            $('board').focus({ preventScroll: true });
            clock.start();
        },
    });

    // Level picker, put on the start and end covers above the Start button.
    var cover = document.querySelector('.cover');
    function picker() {
        var go = cover.querySelector('.go');
        if (!go || cover.querySelector('.levels')) return;
        var box = document.createElement('div');
        box.className = 'levels';
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', T('Mức', 'Level'));
        LEVELS.forEach(function (lv) {
            var btn = document.createElement('button');
            btn.textContent = lv.name;
            btn.setAttribute('aria-pressed', String(lv === level));
            btn.onclick = function () {
                level = lv;
                box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn)); });
            };
            box.appendChild(btn);
        });
        cover.insertBefore(box, go);
    }
    new MutationObserver(picker).observe(cover, { childList: true });
    picker();
})();
