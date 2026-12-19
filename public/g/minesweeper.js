(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var LEVELS = [
        { name: T('Dễ', 'Easy'), mines: 10 },
        { name: T('Vừa', 'Medium'), mines: 25 },
        { name: T('Khó', 'Hard'), mines: 45 },
    ];
    var MINE = '<svg class="mine" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round"><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3 5.3 18.7"/></g><circle cx="12" cy="12" r="6.6" fill="#1e1b4b"/><circle cx="9.8" cy="9.8" r="1.9" fill="#c4b5fd"/></svg>';
    var FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v18" stroke="#f5f3ff" stroke-width="2.2" stroke-linecap="round"/><path d="M8 4h10l-3 4 3 4H8z" fill="#fbbf24"/></svg>';
    var level = LEVELS[0], firstRound = true, lesson = 0, touchUsed = false;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function anim(el, frames, opts) { if (!calm && el.animate) el.animate(frames, opts); }
    function centre(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    /** First-round lessons in the footer: 1 open a square, 2 plant a flag, 0 none. */
    function tip(step) {
        lesson = step;
        $('tip').hidden = !step;
        $('tip').textContent = step === 1 ? T('Chạm một ô bất kỳ để bắt đầu', 'Tap any square to start')
            : step === 2 ? (touchUsed ? T('Nghi có mìn? Nhấn giữ ô đó để cắm cờ', 'Suspect a mine? Press and hold to flag it') : T('Nghi có mìn? Chuột phải để cắm cờ', 'Suspect a mine? Right-click to flag it')) : '';
        if (els[cur]) els[cur].classList.toggle('hint', step === 1);
        layout();
    }
    var W, H, N, mine, open, flag, count, near, els = [], state = 'ready', cur = 0, flagMode = false, opened, flags, press = null;
    $('l1').textContent = T('Thời gian', 'Time');
    $('l2').textContent = T('Mìn còn', 'Mines left');
    $('l3').textContent = T('Mức', 'Level');
    $('m0').textContent = T('Mở', 'Open');
    $('m1').textContent = T('Cắm cờ', 'Flag');
    $('mode').setAttribute('aria-label', T('Chế độ chạm: mở ô hoặc cắm cờ', 'Tap mode: open or flag'));
    $('quit').textContent = T('Bỏ cuộc', 'Give up');

    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });

    /** Board shape for the level and the room the stage has: tall, wide or square. */
    function shape() {
        var w = $('stage').clientWidth - 24, h = $('stage').clientHeight - 16;
        var tall = h > w * 1.25, wide = w > h * 1.25;
        if (level === LEVELS[0]) return [9, 9];
        if (level === LEVELS[1]) return tall ? [10, 14] : wide ? [14, 10] : [12, 12];
        return tall ? [12, 20] : wide ? [20, 12] : [16, 16];
    }
    function layout() {
        if (!W) return;
        var w = $('stage').clientWidth - 24, h = $('stage').clientHeight - 16;
        var gap = Math.min(w / W, h / H) >= 36 ? 3 : 2;
        w -= 4 * gap; h -= 4 * gap; // the board's frame
        var s = Math.floor(Math.min((w - gap * (W - 1)) / W, (h - gap * (H - 1)) / H, 72));
        var f = $('field');
        f.style.setProperty('--s', Math.max(12, s) + 'px');
        f.style.setProperty('--g', gap + 'px');
        f.style.gridTemplateColumns = 'repeat(' + W + ', var(--s))';
    }
    addEventListener('resize', layout);

    function build() {
        var dim = shape();
        W = dim[0]; H = dim[1]; N = W * H;
        mine = null; open = new Uint8Array(N); flag = new Uint8Array(N); count = new Uint8Array(N);
        opened = 0; flags = 0; cur = Math.floor(H / 2) * W + Math.floor(W / 2);
        near = [];
        for (var i = 0; i < N; i++) {
            var x = i % W, y = Math.floor(i / W), list = [];
            for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
                if ((dx || dy) && x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) list.push(i + dy * W + dx);
            }
            near.push(list);
        }
        var f = $('field');
        f.innerHTML = ''; els = [];
        for (var k = 0; k < N; k++) {
            var el = document.createElement('div');
            el.dataset.i = k;
            f.appendChild(el);
            els.push(el);
        }
        layout();
        for (var j = 0; j < N; j++) paint(j);
        $('left').textContent = level.mines;
    }
    /** Mines go in after the first tap, never on it or next to it, so it always opens an area. */
    function place(first) {
        mine = new Uint8Array(N);
        var spots = [];
        for (var i = 0; i < N; i++) if (i !== first && near[first].indexOf(i) < 0) spots.push(i);
        shuffle(spots).slice(0, level.mines).forEach(function (i) { mine[i] = 1; });
        for (var j = 0; j < N; j++) count[j] = near[j].filter(function (k) { return mine[k]; }).length;
        clock.start();
    }
    function paint(i, how) {
        var el = els[i], cls = 'sq';
        if (open[i]) {
            cls += ' open';
            if (how === 'boom' || how === 'mine') { el.innerHTML = MINE; cls += how === 'boom' ? ' boom' : ' mined'; }
            else if (count[i]) { el.textContent = count[i]; cls += ' n' + count[i]; }
            else el.textContent = '';
        } else if (flag[i]) {
            el.innerHTML = FLAG;
            if (how === 'wrong') cls += ' wrong';
        } else el.textContent = '';
        if (i === cur && state === 'play' && kbd) cls += ' cur';
        el.className = cls;
    }
    var kbd = false;

    function toggleFlag(i) {
        if (open[i]) return;
        flag[i] ^= 1;
        flags += flag[i] ? 1 : -1;
        $('left').textContent = level.mines - flags;
        paint(i);
        if (flag[i]) {
            // The flag drops in and bounces.
            anim(els[i].firstChild, [{ transform: 'translateY(-60%) scale(.3)', opacity: 0 }, { transform: 'translateY(8%) scale(1.2)', opacity: 1, offset: .6 }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' });
            FX.sound('drop');
            if (lesson === 2) tip(0);
        } else {
            anim(els[i], [{ transform: 'scale(.85)' }, { transform: 'scale(1)' }], 160);
            FX.sound('tap');
        }
    }
    /** Opens i and the empty area around it; squares pop in as a ripple spreading from i. */
    function reveal(i) {
        var queue = [i], dist = {}, n = 0;
        dist[i] = 0;
        while (queue.length) {
            var k = queue.shift();
            if (open[k] || flag[k]) continue;
            open[k] = 1; opened++; n++;
            paint(k);
            anim(els[k], [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'scale(1)' }], { duration: 260, delay: Math.min(dist[k] * 28, 420), easing: 'ease-out', fill: 'backwards' });
            if (!count[k]) near[k].forEach(function (m) { if (!open[m] && !flag[m] && !(m in dist)) { dist[m] = dist[k] + 1; queue.push(m); } });
        }
        return n;
    }
    function dig(i) {
        if (flag[i] || open[i]) return;
        if (!mine) place(i);
        if (mine[i]) return lose(i);
        var n = reveal(i);
        if (lesson === 1) tip(firstRound ? 2 : 0);
        if (n >= 8) { var at = centre(els[i]); FX.burst(at[0], at[1], '#a5b4fc', 14); FX.sound('good'); } else FX.sound('tap');
        won();
    }
    /** A number with as many flags around it as it says opens the rest of its neighbours. */
    function chord(i) {
        if (!count[i]) return;
        var around = near[i].filter(function (k) { return flag[k]; }).length;
        if (around !== count[i]) return;
        var hit = -1;
        near[i].forEach(function (k) {
            if (open[k] || flag[k]) return;
            if (mine[k]) { if (hit < 0) hit = k; } else reveal(k);
        });
        if (hit >= 0) return lose(hit);
        FX.sound('tap');
        won();
    }
    function act(i, flagging) {
        if (state !== 'play') return;
        if (open[i]) chord(i);
        else if (flagging) toggleFlag(i);
        else dig(i);
    }
    function won() {
        if (state !== 'play' || opened !== N - level.mines) return;
        state = 'over';
        clock.stop();
        var sec = Math.max(1, Math.ceil(clock.ms() / 1000));
        $('time').textContent = clockText(sec);
        for (var i = 0; i < N; i++) {
            if (!mine[i]) continue;
            if (!flag[i]) { flag[i] = 1; paint(i); }
            anim(els[i], [{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 420, delay: (i % W + Math.floor(i / W)) * 25 });
        }
        $('left').textContent = '0';
        $('quit').hidden = true;
        firstRound = false; tip(0);
        FX.sound('win');
        FX.confetti();
        setTimeout(function () {
            round.end(sec, { shown: clockText(sec), chipKey: 'l' + LEVELS.indexOf(level), text: T('Thời gian hoàn thành', 'Finish time') + ' · ' + T('mức ', 'level: ') + level.name });
        }, 1500);
    }
    function lose(hit) {
        state = 'over';
        clock.stop();
        tip(0);
        // The blast: a flash, a shock ring, sparks, a jolt; then the other mines pop up outward from it.
        var hx = hit % W, hy = Math.floor(hit / W), at = centre(els[hit]);
        open[hit] = 1; paint(hit, 'boom');
        anim(els[hit], [{ transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
        if (!calm) {
            var ring = document.createElement('div'), br = $('board').getBoundingClientRect();
            ring.className = 'ring';
            ring.style.left = at[0] - br.left + 'px'; ring.style.top = at[1] - br.top + 'px';
            $('board').appendChild(ring);
            setTimeout(function () { ring.remove(); }, 700);
        }
        FX.burst(at[0], at[1], '#fde68a', 18); FX.burst(at[0], at[1], '#fb923c', 14); FX.burst(at[0], at[1], '#f5f3ff', 8);
        FX.shake($('board'));
        FX.sound('bad');
        setTimeout(function () { FX.sound('lose'); }, 350);
        for (var i = 0; i < N; i++) {
            if (mine[i] && !flag[i] && i !== hit) {
                open[i] = 1; paint(i, 'mine');
                anim(els[i], [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .7 }, { transform: 'scale(1)' }], { duration: 260, delay: 150 + Math.max(Math.abs(i % W - hx), Math.abs(Math.floor(i / W) - hy)) * 45, fill: 'backwards' });
            } else if (flag[i] && !mine[i]) paint(i, 'wrong');
        }
        $('quit').hidden = true;
        setTimeout(function () {
            round.end(undefined, { heading: T('Trúng mìn!', 'You hit a mine!'), text: T('Lượt này không tính điểm', 'No score this round') + ' · ' + T('mức ', 'level: ') + level.name });
        }, 1500);
    }

    // Touch and mouse: tap opens (or flags in flag mode), a long press or the right button flags.
    var f = $('field');
    function cellAt(e) { var t = e.target.closest('.sq'); return t ? +t.dataset.i : -1; }
    f.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    f.addEventListener('pointerdown', function (e) {
        var i = cellAt(e);
        if (i < 0 || state !== 'play') return;
        if (kbd) { kbd = false; paint(cur); }
        if (e.pointerType === 'mouse' && e.button === 2) { if (!open[i]) toggleFlag(i); return; }
        if (e.button !== 0) return;
        if (e.pointerType !== 'mouse') touchUsed = true;
        if (press) clearTimeout(press.timer);
        press = { i: i, x: e.clientX, y: e.clientY, id: e.pointerId, fired: false };
        if (e.pointerType !== 'mouse') {
            press.timer = setTimeout(function () {
                if (!press || state !== 'play' || open[press.i]) return;
                press.fired = true;
                toggleFlag(press.i);
                if (navigator.vibrate) navigator.vibrate(15);
            }, 350);
        }
    });
    f.addEventListener('pointermove', function (e) {
        if (press && press.id === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) { clearTimeout(press.timer); press = null; }
    });
    f.addEventListener('pointerup', function (e) {
        if (!press || press.id !== e.pointerId) return;
        var p = press;
        press = null;
        clearTimeout(p.timer);
        if (!p.fired && cellAt(e) === p.i) act(p.i, flagMode);
    });
    f.addEventListener('pointercancel', function () { if (press) clearTimeout(press.timer); press = null; });

    $('mode').onclick = function () {
        flagMode = !flagMode;
        this.setAttribute('aria-pressed', String(flagMode));
    };
    addEventListener('keydown', function (e) {
        if (state !== 'play') return;
        var move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        var old = cur;
        if (move) {
            e.preventDefault();
            cur = ((Math.floor(cur / W) + move[1] + H) % H) * W + (cur % W + move[0] + W) % W;
        } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === f) { e.preventDefault(); act(cur, false); }
        else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); act(cur, true); }
        else return;
        kbd = true;
        if (state === 'play') { paint(old); paint(cur); }
    });

    $('quit').onclick = function () {
        if (state !== 'play') return;
        state = 'over';
        clock.stop();
        $('quit').hidden = true;
        tip(0);
        FX.sound('lose');
        round.end(undefined, { heading: T('Đã bỏ cuộc', 'You gave up'), text: T('Lượt này không tính điểm', 'No score this round') + ' · ' + T('mức ', 'level: ') + level.name });
    };

    var round = Round({
        title: T('Dò mìn', 'Mine Finder'),
        help: T('Mở hết ô không có mìn. Mỗi số cho biết có bao nhiêu mìn chạm ô đó.', 'Open every square without a mine. Each number says how many mines touch it.'),
        chip: { lower: true, format: clockText }, // lượt đầu đã có bài dạy từng bước: không thêm bong bóng
        start: function () {
            state = 'play';
            $('time').textContent = '0:00';
            $('lvl').textContent = level.name;
            $('quit').hidden = false;
            build();
            tip(firstRound ? 1 : 0);
            f.focus({ preventScroll: true });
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
            btn.innerHTML = lv.name + '<small>' + lv.mines + ' ' + T('mìn', 'mines') + '</small>';
            btn.setAttribute('aria-pressed', String(lv === level));
            btn.onclick = function () {
                level = lv;
                box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn)); });
            };
            box.appendChild(btn);
        });
        cover.insertBefore(box, go);
        if (!cover.querySelector('.score')) {
            // A tiny picture of the rule: each 2 touches the two flagged squares.
            var mini = document.createElement('div');
            mini.className = 'mini';
            mini.setAttribute('aria-hidden', 'true');
            mini.innerHTML = '<i class="c">' + FLAG + '</i><i class="n2">2</i><i class="c">' + FLAG + '</i><i class="n1">1</i><i class="n2">2</i><i class="n1">1</i><i></i><i></i><i></i>';
            cover.insertBefore(mini, cover.querySelector('p'));
        }
    }
    FX.soundButton();
    new MutationObserver(picker).observe(cover, { childList: true });
    picker();
})();
