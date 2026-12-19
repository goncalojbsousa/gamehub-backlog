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
    var given, value, notes, solution, sel = 40, noting = false, cells = [], padKeys = {}, firstRound = true, taught = false;
    var hist = [], hinted, mistakes = 0, hints = 0, HINT_MS = 30000;
    $('l1').textContent = T('Thời gian', 'Time');
    $('l2').textContent = T('Mức', 'Level');
    $('l3').textContent = T('Lỗi', 'Mistakes');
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
    function key(parent, label, cls, act) {
        var btn = document.createElement('button');
        btn.innerHTML = label;
        if (cls) btn.className = cls;
        btn.addEventListener('click', function () { if (round.playing()) act(); $('board').focus({ preventScroll: true }); });
        parent.appendChild(btn);
        return btn;
    }
    // Tools (undo, erase, notes, hint) and the nine digits.
    var tools = document.createElement('div'), digits = document.createElement('div');
    tools.className = 'tools'; digits.className = 'digits';
    $('pad').appendChild(tools); $('pad').appendChild(digits);
    padKeys.u = key(tools, '<i>↶</i>' + T('Hoàn tác', 'Undo'), 'tool', undo);
    padKeys.x = key(tools, '<i>⌫</i>' + T('Xoá', 'Erase'), 'tool', erase);
    padKeys.n = key(tools, '<i>✎</i>' + T('Ghi chú', 'Notes'), 'tool note', function () { noting = !noting; draw(); });
    padKeys.h = key(tools, '<i>💡</i>' + T('Gợi ý', 'Hint'), 'tool hintk', hint);
    padKeys.h.title = T('Điền đúng một ô, phạt +30 giây', 'Fills one square, +30 s');
    for (var dk = 1; dk <= 9; dk++) (function (d) {
        padKeys[d] = key(digits, String(d), '', function () { put(d); });
        padKeys[d].appendChild(document.createElement('small'));
    })(dk);
    padKeys.n.setAttribute('aria-pressed', 'false');

    /** Cells of the row, column and box of i. */
    function units(i) {
        var r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3, row = [], col = [], box = [];
        for (var k = 0; k < 9; k++) {
            row.push(r * 9 + k); col.push(k * 9 + c);
            box.push((br + Math.floor(k / 3)) * 9 + bc + k % 3);
        }
        return [row, col, box];
    }
    function centre(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    function save() {
        hist.push([value.slice(), notes.slice(), sel]);
        if (hist.length > 300) hist.shift();
    }
    function undo() {
        var h = hist.pop();
        if (!h) { FX.shake($('pad').querySelector('.tool')); return; }
        value = h[0]; notes = h[1]; sel = h[2];
        // Hinted squares stay filled: their penalty is already paid.
        hinted.forEach(function (on, i) { if (on) { value[i] = +solution[i]; notes[i] = 0; } });
        FX.sound('tap');
        draw();
        if (cells[sel].animate) cells[sel].animate([{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], 180);
    }
    /** Fills the selected square, or the empty square with fewest candidates, with its answer for +30 s. */
    function hint() {
        var target = sel;
        if (given[target] || hinted[target] || value[target] === +solution[target]) {
            var bestN = 10;
            target = -1;
            for (var i = 0; i < 81; i++) {
                if (given[i] || hinted[i] || value[i] === +solution[i]) continue;
                var seen = 0;
                PEERS[i].forEach(function (p) { if (value[p] && value[p] === +solution[p]) seen |= 1 << value[p]; });
                var n = 0;
                for (var d = 1; d <= 9; d++) if (!(seen & (1 << d))) n++;
                if (n < bestN) { bestN = n; target = i; }
            }
            if (target < 0) return;
        }
        sel = target;
        hinted[sel] = true;
        value[sel] = +solution[sel]; notes[sel] = 0;
        PEERS[sel].forEach(function (p) { notes[p] &= ~(1 << value[sel]); });
        hints++;
        clock.add(HINT_MS);
        draw();
        var el = cells[sel], at = centre(el);
        if (el.animate) el.animate([{ transform: 'scale(.4) rotate(-12deg)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
        FX.burst(at[0], at[1], '#6ee7b7', 12);
        FX.float(at[0], at[1] - 14, T('+30 giây', '+30 s'), '#fb7185');
        FX.sound('good');
        if (firstRound && !taught) { taught = true; tip(''); }
        check();
    }
    function wrong(i) { return value[i] && !given[i] && value[i] !== +solution[i]; }
    function put(d) {
        if (given[sel] || hinted[sel]) { FX.shake(cells[sel]); return; }
        if (noting) {
            if (value[sel]) return;
            save();
            notes[sel] ^= 1 << d;
            FX.sound('tap');
            draw();
            return;
        }
        save();
        value[sel] = value[sel] === d ? 0 : d;
        notes[sel] = 0;
        // A placed digit is no longer a candidate for its peers.
        if (value[sel]) PEERS[sel].forEach(function (p) { notes[p] &= ~(1 << d); });
        draw();
        if (!value[sel]) return;
        var el = cells[sel], at = centre(el);
        if (el.animate) el.animate([{ transform: 'scale(.55)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
        if (wrong(sel) || bad(sel)) {
            if (wrong(sel)) { mistakes++; $('miss').textContent = mistakes; if ($('miss').animate) $('miss').animate([{ transform: 'scale(1.5)', color: '#fb7185' }, { transform: 'scale(1)' }], 300); }
            FX.shake(el); FX.sound('bad'); return;
        }
        if (firstRound && !taught) { taught = true; tip(''); }
        if (check()) return;
        // A row, column or box finished correctly: a sweep of light and a chime.
        var done = units(sel).filter(function (u) { return u.every(function (i) { return value[i] && value[i] === +solution[i]; }); });
        if (done.length) {
            FX.sound('good');
            FX.burst(at[0], at[1], '#fcd34d', 16);
            done.forEach(function (u) {
                u.forEach(function (i, k) {
                    if (cells[i].animate) cells[i].animate([{ backgroundColor: '#fffdf8' }, { backgroundColor: '#bbf7d0' }, { backgroundColor: '#fffdf8' }], { duration: 520, delay: k * 35 });
                });
            });
        } else FX.sound('tap');
    }
    function tip(text) { $('tip').textContent = text; $('tip').hidden = !text; layout(); cells.forEach(function (c) { c.classList.remove('hint'); }); }
    function erase() {
        if (given[sel] || hinted[sel] || (!value[sel] && !notes[sel])) return;
        save();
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
            else if (hinted[i]) cls += ' hinted';
            if (i === sel) cls += ' sel';
            else if (v && value[i] === v) cls += ' same';
            else if (PEERS[sel].indexOf(i) >= 0) cls += ' peer';
            if (bad(i) || wrong(i)) cls += ' bad';
            el.className = cls;
            if (value[i]) el.textContent = value[i];
            else if (notes[i]) {
                var h = '<div class="notes">';
                for (var d = 1; d <= 9; d++) h += '<span>' + (notes[i] & (1 << d) ? d : '') + '</span>';
                el.innerHTML = h + '</div>';
            } else el.textContent = '';
        });
        for (var d = 1; d <= 9; d++) {
            padKeys[d].classList.toggle('done', counts[d] >= 9);
            padKeys[d].lastChild.textContent = counts[d] >= 9 ? '' : 9 - counts[d];
        }
        if (firstRound && !taught && round && round.playing()) cells[sel].classList.add('hint');
        padKeys.n.classList.toggle('on', noting);
        padKeys.n.setAttribute('aria-pressed', String(noting));
        padKeys.u.disabled = !hist.length;
    }
    function check() {
        if (value.join('') !== solution) return false;
        clock.stop();
        firstRound = false;
        var sec = Math.max(1, Math.ceil(clock.ms() / 1000));
        $('time').textContent = clockText(sec);
        $('quit').hidden = true;
        // A wave of green across the grid, confetti, a fanfare.
        cells.forEach(function (el, i) {
            if (el.animate) el.animate([{ backgroundColor: '#fffdf8', transform: 'scale(1)' }, { backgroundColor: '#86efac', transform: 'scale(.86)' }, { backgroundColor: '#dcfce7', transform: 'scale(1)' }], { duration: 500, delay: (Math.floor(i / 9) + i % 9) * 40, fill: 'forwards' });
        });
        FX.sound('win');
        FX.confetti();
        setTimeout(function () {
            var extra = [T('mức ', 'level: ') + level.name, mistakes + ' ' + T('lỗi', mistakes === 1 ? 'mistake' : 'mistakes')];
            if (hints) extra.push(hints + ' ' + T('gợi ý (+', hints === 1 ? 'hint (+' : 'hints (+') + hints * 30 + T(' giây)', ' s)'));
            round.end(sec, { shown: clockText(sec), chipKey: 'l' + LEVELS.indexOf(level), text: T('Thời gian hoàn thành', 'Finish time') + ' · ' + extra.join(' · ') });
        }, 1300);
        return true;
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
        else if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undo(); }
        else if (e.key === 'n' || e.key === 'N') { noting = !noting; draw(); }
    });

    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });

    /** Board and pad sized to the stage: pad below in portrait, beside in landscape. */
    function layout() {
        var st = $('stage'), w = st.clientWidth - 24, h = st.clientHeight - 16, play = $('play'), size;
        var side = w > h * 1.15, tipEl = $('tip');
        play.classList.toggle('side', side);
        // The first-round tip sits under the pad in portrait and in the footer beside a wide board.
        if (side) $('quit').before(tipEl); else play.appendChild(tipEl);
        if (side) {
            var p = Math.min(260, Math.max(130, w * 0.32));
            size = Math.min(h, w - p - 18);
            play.style.setProperty('--p', p + 'px');
        } else {
            var tipH = tipEl.hidden ? 0 : 34;
            var padH = Math.max(108, Math.min(150, h - w - tipH - 12));
            size = Math.min(w, h - padH - tipH - 12);
            play.style.setProperty('--k', Math.floor(padH - 58) + 'px');
        }
        play.style.setProperty('--b', Math.max(180, Math.floor(size)) + 'px');
    }
    addEventListener('resize', layout);
    layout();

    function empty() {
        given = new Array(81).fill(false); value = new Array(81).fill(0); notes = new Array(81).fill(0);
        hinted = new Array(81).fill(false); hist = []; mistakes = 0; hints = 0;
        $('miss').textContent = '0';
    }
    empty(); draw();

    $('quit').onclick = function () {
        if (!round.playing()) return;
        clock.stop();
        $('quit').hidden = true;
        tip('');
        FX.sound('lose');
        round.end(undefined, { heading: T('Đã bỏ cuộc', 'You gave up'), text: T('Lượt này không tính điểm', 'No score this round') + ' · ' + T('mức ', 'level: ') + level.name });
    };

    var round = Round({
        title: T('Sudoku', 'Sudoku'),
        help: T('Điền 1–9: không trùng số trong hàng, cột, khối 3×3. Giải càng nhanh càng tốt.', 'Fill in 1–9: no repeats in a row, column or 3×3 box. The faster, the better.'),
        chip: { lower: true, format: clockText }, // lượt đầu đã có lời dẫn riêng ở chân bàn: không thêm bong bóng
        start: function () {
            var puzzle = sudoku.generate(level.key);
            solution = sudoku.solve(puzzle);
            empty();
            for (var i = 0; i < 81; i++) if (puzzle[i] !== '.') { given[i] = true; value[i] = +puzzle[i]; }
            sel = value.indexOf(0); noting = false;
            cells.forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); });
            tip(firstRound && !taught ? T('Chạm ô trống, rồi chọn số', 'Tap an empty square, then a number') : '');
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
        if (!cover.querySelector('.score')) {
            // A tiny picture of the rule on the first cover.
            var mini = document.createElement('div');
            mini.className = 'mini';
            mini.setAttribute('aria-hidden', 'true');
            ['5', '3', '', '6', '', '9', '', '8', '1'].forEach(function (v, k) {
                var i = document.createElement('i');
                i.textContent = k === 4 ? '7' : v;
                if (k === 4) i.className = 'y';
                mini.appendChild(i);
            });
            cover.insertBefore(mini, cover.querySelector('p'));
        }
    }
    FX.soundButton();
    new MutationObserver(picker).observe(cover, { childList: true });
    picker();
})();
