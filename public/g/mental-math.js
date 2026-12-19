(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var ROUND_MS = 60000, PENALTY_MS = 3000;
    var score, streak, solved, locked, run = 0;
    $('l1').textContent = T('Giây', 'Seconds');
    $('l2').textContent = T('Chuỗi đúng', 'Streak');
    $('l3').textContent = T('Điểm', 'Score');
    var clock = Clock(function (ms) {
        $('time').textContent = Math.max(0, Math.ceil((ROUND_MS - ms) / 1000));
        if (ms >= ROUND_MS) { clock.stop(); round.end(score); }
    });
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
            $('score').textContent = num(score);
            $('note').textContent = '';
        } else {
            streak = 0;
            clock.add(PENALTY_MS);
            $('note').textContent = T('Đáp án: ', 'Answer: ') + answer + T(' · trừ 3 giây', ' · 3 seconds lost');
        }
        setTimeout(function () { if (mine === run && round.playing()) ask(); }, right ? 160 : 900);
    }
    var round = Round({
        title: T('Tính nhẩm 60 giây', '60-Second Maths'),
        help: T('Chọn đáp án đúng, càng nhiều càng tốt. Đúng liên tiếp 3 câu thì điểm nhân thêm, tối đa ×5. Sai bị trừ 3 giây.', 'Pick the right answer as often as you can. Every 3 in a row raises the multiplier, up to ×5. A miss costs 3 seconds.'),
        chip: { hint: T('Đúng liền 3 câu là điểm được nhân thêm!', 'Three right in a row raises your multiplier!') },
        start: function () {
            run++; score = 0; streak = 0; solved = 0;
            $('score').textContent = '0'; $('note').textContent = '';
            clock.start(); ask();
        },
    });
})();
