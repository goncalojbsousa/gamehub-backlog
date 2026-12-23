/**
 * Tính nhẩm 60 giây, hai người cùng máy (docs/nghiep-vu/97b-mental-math-two-players.md).
 * Mỗi người một nửa màn hình, một bàn phím số và một mức riêng; cùng 60 giây.
 *   Màn dọc: hai nửa trên/dưới, nửa trên xoay 180° khi máy có cảm ứng (ngồi đối diện).
 *   Màn ngang: hai nửa trái/phải. Trái dùng hàng số, phải dùng bàn phím số hoặc chuột.
 * Hai người cùng mức thì gặp cùng một dãy câu. Không gửi gì cho Game9K: mental-math.js lo.
 */
(function () {
    'use strict';
    var LOCK_RIGHT = 160, LOCK_WRONG = 1300, SHOW_HELP_MS = 700;

    // ─── Luật (không đụng tới trang; tests/player/mental-math-duo.test.ts) ───
    var LEVELS = [
        { id: 'add10', name: T('Cộng trong 10', 'Add to 10') },
        { id: 'sum20', name: T('Cộng trừ trong 20', 'Add, subtract to 20') },
        { id: 'sum100', name: T('Cộng trừ trong 100', 'Add, subtract to 100') },
        { id: 'tables', name: T('Nhân chia', 'Times and divide') },
        { id: 'all', name: T('Cả bốn phép', 'All four') },
    ];
    var NAMES = [T('Người 1', 'Player 1'), T('Người 2', 'Player 2')];
    var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
    function add(sum, least) { var a = rnd(least, sum - least); return { text: a + ' + ' + (sum - a), answer: sum }; }
    function take(from, least) { var b = rnd(least, from - least); return { text: from + ' − ' + b, answer: from - b }; }
    function problem(level) {
        var half = Math.random() < 0.5;
        if (level === 0) return add(rnd(2, 10), 1);
        if (level === 1) return half ? add(rnd(4, 20), 1) : take(rnd(3, 20), 1);
        if (level === 2) return half ? add(rnd(21, 100), 5) : take(rnd(21, 100), 5);
        if (level === 3) {
            var a = rnd(2, 9), b = rnd(2, 9);
            return half ? { text: a + ' × ' + b, answer: a * b } : { text: a * b + ' ÷ ' + a, answer: b };
        }
        return problem(rnd(2, 3));
    }
    /** Câu thứ i, sinh khi cần, không lặp hai câu liền nhau. */
    function deck(level) {
        var list = [];
        return function (i) {
            while (list.length <= i) {
                var p = problem(level), last = list[list.length - 1];
                if (!last || last.text !== p.text) list.push(p);
            }
            return list[i];
        };
    }
    /** Bộ câu của hai người: cùng mức thì chung một bộ, cho công bằng. */
    function decks(levels) {
        var one = deck(levels[0]);
        return [one, levels[0] === levels[1] ? one : deck(levels[1])];
    }
    function Player(level, cards) {
        return { level: level, cards: cards, at: 0, typed: '', score: 0, streak: 0, best: 0, right: 0, wrong: 0, locked: false };
    }
    var times = function (p) { return Math.min(5, 1 + Math.floor(p.streak / 3)); };
    /**
     * Một phím: '0'…'9', 'erase' hoặc 'skip'. Đủ số chữ số của đáp án là chấm luôn, không cần nút OK.
     * Trả về 'typed' | 'right' | 'wrong' | 'skip' | null. Sai không trừ điểm: chỉ dừng để xem đáp án.
     */
    function press(p, key) {
        if (p.locked) return null;
        if (key === 'erase') { p.typed = p.typed.slice(0, -1); return 'typed'; }
        if (key === 'skip') { p.streak = 0; p.locked = true; return 'skip'; }
        var answer = String(p.cards(p.at).answer);
        p.typed += key;
        if (p.typed.length < answer.length) return 'typed';
        p.locked = true;
        if (p.typed !== answer) { p.streak = 0; p.wrong++; return 'wrong'; }
        p.score += 10 * times(p);
        p.streak++; p.right++;
        p.best = Math.max(p.best, p.streak);
        return 'right';
    }
    function next(p) { p.at++; p.typed = ''; p.locked = false; }

    /** event.code → [người, phím]. Hàng số là của người bên trái, bàn phím số của người bên phải. */
    function keyOf(code) {
        var m = /^(Digit|Numpad)(\d)$/.exec(code);
        if (m) return [m[1] === 'Digit' ? 0 : 1, m[2]];
        return { Backspace: [0, 'erase'], KeyQ: [0, 'skip'], NumpadDecimal: [1, 'erase'], NumpadSubtract: [1, 'erase'], NumpadEnter: [1, 'skip'] }[code] || null;
    }

    /** Tiêu đề kể việc cả hai cùng làm được, không gọi ai là người thua. */
    function heading(players) {
        var n = players[0].right + players[1].right;
        if (!n) return T('Làm nóng xong rồi!', 'Warm-up done!');
        if (players[0].score === players[1].score) return T('Ngang tài ngang sức!', 'Evenly matched!');
        return T('Hai người cùng giải ' + n + ' câu!', 'You solved ' + n + ' together!');
    }
    /** Một lời khen có thật cho mỗi người, theo đúng ván vừa chơi. */
    function praise(p) {
        if (!p.right) return T('Khởi động xong, ván sau vào nhịp nhé!', 'Warmed up and ready for the next one!');
        if (p.best >= 5) return T('Đúng liền ' + p.best + ' câu, tập trung quá!', p.best + ' in a row, what focus!');
        if (p.right >= 3 && p.wrong <= 1) return T('Tính rất chắc tay!', 'Steady and accurate!');
        return T('Cố gắng rất tốt!', 'Great effort!');
    }

    // ─── Bố cục ──────────────────────────────────────────────────────────────
    function layout(w, h, touch) {
        var stack = h > w, mid = stack ? 48 : 0, half = stack ? (h - mid) / 2 : h;
        var facing = stack && touch, wide = half < 370;
        // Chỗ còn lại sau tên/điểm, phép tính, đệm (và chừa vùng an toàn của iPhone) chia cho các hàng phím.
        var rows = wide ? 2 : 4, room = half - 62 - 48 - 34 - (stack ? 26 : 50) - (rows - 1) * 8;
        return { stack: stack, facing: facing, wide: wide, key: Math.max(44, Math.min(76, Math.floor(room / rows))) };
    }
    // iPhone cũ (trước iOS 13) không có maxTouchPoints: hỏi thêm sự kiện chạm và loại con trỏ.
    var hasTouch = function () { return navigator.maxTouchPoints > 0 || 'ontouchstart' in window || matchMedia('(any-pointer: coarse)').matches; };
    var here = function () { return layout(innerWidth, innerHeight, hasTouch()); };

    window.MathDuo = { LEVELS: LEVELS, problem: problem, decks: decks, Player: Player, press: press, next: next, keyOf: keyOf, heading: heading, praise: praise, layout: layout, setup: setup, play: play, result: result };

    // ─── Dựng trang ──────────────────────────────────────────────────────────
    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        if (tag === 'button') n.type = 'button';
        return n;
    }
    function put(parent) {
        for (var i = 1; i < arguments.length; i++) parent.appendChild(arguments[i]);
        return parent;
    }
    /** Nhóm nút chọn một: chạm, hoặc phím mũi tên. */
    function choose(cls, label, names, value, onPick) {
        var box = el('div', cls);
        box.setAttribute('role', 'radiogroup');
        box.setAttribute('aria-label', label);
        var list = names.map(function (name, i) {
            var b = el('button', '', name);
            b.setAttribute('role', 'radio');
            b.onclick = function () { mark(i); onPick(i); };
            b.onkeydown = function (e) {
                var step = /^Arrow(Right|Down)$/.test(e.key) ? 1 : /^Arrow(Left|Up)$/.test(e.key) ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                var to = list[(i + step + list.length) % list.length];
                to.click(); to.focus();
            };
            return put(box, b).lastChild;
        });
        function mark(k) {
            list.forEach(function (b, i) { b.setAttribute('aria-checked', String(i === k)); b.tabIndex = i === k ? 0 : -1; });
        }
        mark(value);
        return box;
    }
    function setup(o) {
        var box = el('div', 'setup'), pair = el('div', 'levels'), at = here();
        var seats = at.stack ? [T('nửa trên', 'top half'), T('nửa dưới', 'bottom half')] : [T('bên trái', 'left side'), T('bên phải', 'right side')];
        NAMES.forEach(function (name, who) {
            var h = put(el('h2', '', name), el('small', '', seats[who]));
            put(pair, put(el('section'), h, choose('pick', T('Mức của ', 'Level for ') + name, LEVELS.map(function (l) { return l.name; }), o.levels[who], function (k) { o.onLevel(who, k); })));
        });
        pair.hidden = !o.two;
        pair.style.display = o.two ? '' : 'none';
        put(box, choose('seg', T('Cách chơi', 'Mode'), [T('Một mình', 'Solo'), T('2 người cùng máy', '2 on one device')], o.two ? 1 : 0, function (k) {
            pair.hidden = k === 0;
            pair.style.display = k ? '' : 'none';
            o.onMode(k === 1);
        }), pair);
        return box;
    }

    var KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'erase', '0', 'skip'];
    function half(p, who, onKey) {
        var ui = { root: el('section', 'half p' + (who + 1)), score: el('b', '', '0'), combo: el('i', '', '×1'), text: el('div'), slot: el('span'), eq: el('div', 'eq'), say: el('div', 'say'), keys: {} };
        ui.root.setAttribute('aria-label', NAMES[who]);
        ui.say.setAttribute('role', 'status');
        var keys = el('div', 'keys');
        KEYS.forEach(function (k) {
            var fn = k.length > 1, b = el('button', fn ? 'fn' : '', k === 'erase' ? '⌫' : k === 'skip' ? T('Bỏ qua', 'Skip') : k);
            if (k === 'erase') b.setAttribute('aria-label', T('Xoá', 'Erase'));
            // pointerdown, không phải click: hai người chạm cùng lúc thì ngón thứ hai không sinh ra click.
            b.addEventListener('pointerdown', function (e) { if (e.button > 0) return; e.preventDefault(); onKey(who, k); });
            b.addEventListener('mousedown', function (e) { e.preventDefault(); }); // giữ focus, để phím của người kia không bấm nhầm nút này
            b.addEventListener('click', function (e) { if (e.detail === 0) onKey(who, k); }); // trình đọc màn hình
            ui.keys[k] = b;
            put(keys, b);
        });
        put(ui.root,
            put(el('div', 'who'), el('span', '', NAMES[who]), ui.score, ui.combo),
            put(el('div', 'ask'), put(ui.eq, ui.text, ui.slot), ui.say),
            keys,
            el('p', 'keyhelp', who ? T('Bàn phím số hoặc chuột · dấu . xoá · Enter bỏ qua', 'Number pad or mouse · . erases · Enter skips') : T('Phím 1–0 hàng trên · Backspace xoá · Q bỏ qua', 'Top-row 1–0 · Backspace erases · Q skips')));
        return ui;
    }

    /** Một ván. onEnd(players) khi hết giờ, onEnd(null) khi hai người dừng sớm. */
    function play(o) {
        var bags = decks(o.levels);
        var players = [Player(o.levels[0], bags[0]), Player(o.levels[1], bags[1])];
        var state = 'count', timers = [];
        var root = el('div', 'duo'), mid = el('div', 'mid'), t1 = el('b', 't1'), t2 = el('b', 't2'), stop = el('button', '', '❚❚');
        var uis = players.map(function (p, who) { return half(p, who, onKey); });
        var halt = null;
        t1.setAttribute('aria-hidden', 'true');
        t2.setAttribute('aria-label', T('Giây còn lại', 'Seconds left'));
        stop.setAttribute('aria-label', T('Tạm dừng', 'Pause'));
        stop.onclick = pause;
        put(mid, t1, stop, t2);
        FX.soundButton(mid);
        put(root, uis[0].root, mid, uis[1].root);
        document.body.appendChild(root);
        root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        addEventListener('resize', fit);
        document.addEventListener('keydown', onDown);
        fit();
        time(0);

        var clock = Clock(function (ms) {
            time(ms);
            if (ms >= o.ms) close(players);
        });
        function later(f, ms) { timers.push(setTimeout(function () { if (state !== 'over') f(); }, ms)); }
        function time(ms) { t1.textContent = t2.textContent = Math.max(0, Math.ceil((o.ms - ms) / 1000)); }
        function fit() {
            var l = here();
            root.className = 'duo ' + (l.stack ? 'stack' : 'side') + (l.facing ? ' facing' : '') + (l.wide ? ' wide' : '');
            root.style.setProperty('--kh', l.key + 'px');
        }
        function draw(who) {
            var p = players[who], ui = uis[who];
            ui.eq.className = 'eq';
            ui.text.textContent = p.cards(p.at).text + ' =';
            ui.slot.textContent = p.typed;
            ui.slot.style.display = '';
            ui.score.textContent = num(p.score);
            ui.combo.textContent = '×' + times(p);
        }
        // Đếm 3, 2, 1 để hai người cùng bắt đầu.
        (function count(n) {
            if (state === 'halt') return later(function () { count(n); }, 200);
            if (!n) {
                state = 'play';
                uis.forEach(function (ui, who) { ui.say.textContent = ''; draw(who); });
                return clock.start();
            }
            uis.forEach(function (ui, who) {
                ui.eq.className = 'eq count'; ui.text.textContent = n; ui.slot.style.display = 'none';
                ui.say.textContent = LEVELS[players[who].level].name;
            });
            FX.sound('tap');
            later(function () { count(n - 1); }, SHOW_HELP_MS);
        })(3);

        function onKey(who, key) {
            if (state !== 'play') return;
            var p = players[who], ui = uis[who], got = press(p, key);
            if (!got) return;
            var b = ui.keys[key];
            b.classList.add('down');
            setTimeout(function () { b.classList.remove('down'); }, 110);
            draw(who);
            if (got === 'typed') return;
            if (got === 'right') {
                ui.eq.classList.add('ok');
                ui.say.textContent = '';
                var r = ui.slot.getBoundingClientRect();
                FX.burst(r.left + r.width / 2, r.top + r.height / 2, who ? '#fcd34d' : '#7dd3fc', 10);
                FX.sound('good');
            } else {
                if (got === 'wrong') { ui.eq.classList.add('bad'); FX.sound('drop'); }
                ui.say.textContent = T('Đáp án: ', 'Answer: ') + p.cards(p.at).answer;
            }
            later(function () { next(p); ui.say.textContent = ''; draw(who); }, got === 'right' ? LOCK_RIGHT : LOCK_WRONG);
        }
        function onDown(e) {
            if (e.key === 'Escape') { if (halt) resume(); else pause(); return; }
            var k = keyOf(e.code);
            if (!k || halt || e.ctrlKey || e.metaKey || e.altKey) return;
            e.preventDefault();
            if (!e.repeat) onKey(k[0], k[1]);
        }
        var held = 0, was = '';
        function pause() {
            if (halt || state === 'over') return;
            was = state; state = 'halt';
            held = clock.ms(); clock.stop();
            var on = el('button', 'go', T('Chơi tiếp', 'Keep playing')), off = el('button', 'link', T('Kết thúc ván', 'End this game'));
            on.onclick = resume;
            off.onclick = function () { close(null); };
            halt = put(el('div', 'halt'), el('h2', '', T('Tạm dừng', 'Paused')), on, off);
            halt.setAttribute('role', 'dialog');
            halt.setAttribute('aria-label', T('Tạm dừng', 'Paused'));
            root.appendChild(halt);
            on.focus({ preventScroll: true });
        }
        function resume() {
            halt.remove(); halt = null;
            state = was;
            if (was === 'play') { clock.start(); clock.add(held); }
        }
        function close(done) {
            if (state === 'over') return;
            state = 'over';
            clock.stop();
            timers.forEach(clearTimeout);
            removeEventListener('resize', fit);
            document.removeEventListener('keydown', onDown);
            root.remove();
            o.onEnd(done);
        }
    }

    function result(players) {
        var box = el('div', 'cards' + (here().facing ? ' facing' : ''));
        players.forEach(function (p, who) {
            var ahead = p.score > players[1 - who].score;
            put(box, put(el('section', 'card p' + (who + 1)),
                el('h2', '', (ahead ? '⭐ ' : '') + NAMES[who]),
                el('strong', '', num(p.score)),
                el('div', '', T(p.right + ' câu đúng · ', p.right + ' right · ') + LEVELS[p.level].name),
                el('em', '', praise(p))));
        });
        return box;
    }
})();
