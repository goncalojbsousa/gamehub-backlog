(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var ROUND_MS = 60000, PENALTY_MS = 3000;
    var score, streak, solved, missed, locked, run = 0;
    $('l1').textContent = T('Giây', 'Seconds');
    $('l2').textContent = T('Chuỗi đúng', 'Streak');
    $('l3').textContent = T('Điểm', 'Score');
    var clock = Clock(function (ms) {
        $('time').textContent = Math.max(0, Math.ceil((ROUND_MS - ms) / 1000));
        if (ms < ROUND_MS) return;
        clock.stop();
        // The whole 60 seconds without a miss: known only now.
        if (!missed && solved >= 10) earned('no-mistakes');
        if (!missed && solved >= 30) earned('thirty-clean');
        round.end(score); dress();
    });
    /** Doc 154: src/data/achievements/g9k-tinh-nham.json. A g9k.js kept from before has no achieve(). */
    function earned(id) { if (window.G9K && G9K.achieve) G9K.achieve(id); }
    var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
    var multiplier = function () { return Math.min(5, 1 + Math.floor(streak / 3)); };

    /** Harder every 5 right answers: small sums, two-digit sums, tables, then mixed. */
    function problem() {
        var level = Math.min(4, Math.floor(solved / 5)), a, b;
        var kind = level === 0 ? '+' : shuffle(level === 1 ? ['+', '−'] : level === 2 ? ['+', '−', '×'] : ['+', '−', '×', '÷'])[0];
        if (kind === '×') { a = rnd(2, 6 + level); b = rnd(2, 9); return { text: a + ' × ' + b, answer: a * b }; }
        if (kind === '÷') { a = rnd(2, 9); b = rnd(2, 9); return { text: a * b + ' ÷ ' + a, answer: b }; }
        var top = [9, 20, 50, 80, 99][level];
        a = rnd(2, top); b = rnd(2, top);
        if (kind === '−') { if (a < b) { var k = a; a = b; b = k; } return { text: a + ' − ' + b, answer: a - b }; }
        return { text: a + ' + ' + b, answer: a + b };
    }
    function choices(answer) {
        var set = [answer];
        shuffle([1, -1, 2, -2, 10, -10, 3, -3]).forEach(function (d) {
            if (set.length < 4 && answer + d >= 0) set.push(answer + d);
        });
        return shuffle(set);
    }
    function ask() {
        var p = problem();
        locked = false;
        $('sum').textContent = p.text;
        $('combo').textContent = '×' + multiplier();
        var box = $('answers');
        box.innerHTML = '';
        choices(p.answer).forEach(function (value) {
            var b = document.createElement('button');
            b.textContent = value;
            b.onclick = function () { pick(b, value, p.answer); };
            box.appendChild(b);
        });
    }
    function pick(button, value, answer) {
        if (locked || !round.playing()) return;
        locked = true;
        var right = value === answer, mine = run;
        button.className = right ? 'ok' : 'bad';
        if (right) {
            score += 10 * multiplier();
            streak++; solved++;
            if (streak === 3) earned('times-two');
            if (streak === 5) earned('five-in-a-row');
            if (streak === 12) earned('times-five');
            if (solved === 20) earned('twenty-right');
            $('score').textContent = num(score);
            $('note').textContent = '';
        } else {
            streak = 0; missed++;
            clock.add(PENALTY_MS);
            $('note').textContent = T('Đáp án: ', 'Answer: ') + answer + T(' · trừ 3 giây', ' · 3 seconds lost');
        }
        setTimeout(function () { if (mine === run && round.playing()) ask(); }, right ? 160 : 900);
    }
    // ─── Hai người cùng máy (mental-math-duo.js) ────────────────────────────
    // Ván 2 người kết thúc "im lặng": không điểm, không kỷ lục, không tính vào thử thách ngày.
    var SOLO_HINT = T('Đúng liền 3 câu là điểm được nhân thêm!', 'Three right in a row raises your multiplier!');
    var two = false, levels = [1, 1];

    function setTwo(on) {
        two = on;
        if (window.G9K && G9K.together) G9K.together(on);
        game.chip.hint = on ? '' : SOLO_HINT; // bong bóng của Chip sẽ che bàn phím của một người
        document.body.classList.toggle('two', on);
    }
    /** Adds the mode picker to the cover shell.js has just drawn, above its button. */
    function dress() {
        var cover = document.querySelector('.cover');
        cover.insertBefore(MathDuo.setup({
            two: two, levels: levels,
            onMode: setTwo,
            onLevel: function (who, level) { levels[who] = level; },
        }), cover.querySelector('.go'));
    }
    function duoOver(players) {
        round.end(undefined, {
            silent: true, chip: false,
            heading: players ? MathDuo.heading(players) : T('Đã dừng ván', 'Game stopped'),
        });
        if (!players) return dress();
        var cover = document.querySelector('.cover'), go = cover.querySelector('.go');
        var foot = document.createElement('div');
        foot.className = 'foot';
        foot.textContent = T('Chơi 2 người cho vui, không ghi kỷ lục.', 'Two-player games are just for fun: no records.');
        var change = document.createElement('button');
        change.type = 'button'; change.className = 'link';
        change.textContent = T('Đổi mức hoặc cách chơi', 'Change level or mode');
        var cards = MathDuo.result(players);
        change.onclick = function () {
            [cards, foot, change].forEach(function (n) { n.remove(); });
            cover.querySelector('h1').textContent = game.title;
            go.textContent = T('Bắt đầu', 'Start');
            dress();
            go.focus({ preventScroll: true });
        };
        cover.insertBefore(cards, go);
        cover.appendChild(change);
        cover.appendChild(foot);
        FX.sound('win');
        FX.confetti();
    }

    var game = {
        title: T('Tính nhẩm 60 giây', '60-Second Maths'),
        help: T('Chọn đáp án đúng, càng nhiều càng tốt. Đúng liên tiếp 3 câu thì điểm nhân thêm, tối đa ×5. Sai bị trừ 3 giây.', 'Pick the right answer as often as you can. Every 3 in a row raises the multiplier, up to ×5. A miss costs 3 seconds.'),
        chip: { hint: SOLO_HINT },
        start: function () {
            if (two) return MathDuo.play({ levels: levels, ms: ROUND_MS, onEnd: duoOver });
            run++; score = 0; streak = 0; solved = 0; missed = 0;
            $('score').textContent = '0'; $('note').textContent = '';
            clock.start(); ask();
        },
    };
    var round = Round(game);
    dress();
})();
