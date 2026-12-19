(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var FACES = ['🐶', '🐱', '🦊', '🐼', '🐸', '🐵', '🦁', '🐯', '🐰', '🐷', '🐔', '🐙'];
    // Three boards a round. par: seconds within which the time bonus still pays.
    var BOARDS = [{ cols: 3, pairs: 6, par: 40 }, { cols: 4, pairs: 8, par: 60 }, { cols: 4, pairs: 10, par: 80 }];
    var level, score, misses, left, first, busy, run = 0;
    $('l1').textContent = T('Bàn', 'Board');
    $('l2').textContent = T('Giây', 'Seconds');
    $('l3').textContent = T('Điểm', 'Score');
    var clock = Clock(function (ms) { $('time').textContent = Math.floor(ms / 1000); });

    function deal() {
        var b = BOARDS[level];
        misses = 0; left = b.pairs; first = null; busy = false;
        $('level').textContent = (level + 1) + '/' + BOARDS.length;
        var faces = shuffle(FACES.slice()).slice(0, b.pairs);
        var board = $('board');
        board.innerHTML = '';
        board.style.gridTemplateColumns = 'repeat(' + b.cols + ', 1fr)';
        shuffle(faces.concat(faces)).forEach(function (face, i) {
            var card = document.createElement('button');
            card.className = 'card';
            card.setAttribute('aria-label', T('Thẻ ', 'Card ') + (i + 1));
            card.innerHTML = '<span aria-hidden="true">' + face + '</span>';
            card.onclick = function () { flip(card, face, i); };
            board.appendChild(card);
        });
        clock.start();
    }
    function flip(card, face, i) {
        if (busy || !round.playing() || card.classList.contains('open') || card.classList.contains('done')) return;
        card.classList.add('open');
        card.setAttribute('aria-label', face);
        if (!first) { first = { card: card, face: face, i: i }; return; }
        var other = first; first = null;
        if (other.face === face) {
            [card, other.card].forEach(function (c) { c.classList.remove('open'); c.classList.add('done'); });
            if (--left === 0) boardDone();
            return;
        }
        misses++;
        busy = true;
        var mine = run;
        setTimeout(function () {
            if (mine !== run) return;
            [[card, i], [other.card, other.i]].forEach(function (p) {
                p[0].classList.remove('open');
                p[0].setAttribute('aria-label', T('Thẻ ', 'Card ') + (p[1] + 1));
            });
            busy = false;
        }, 700);
    }
    function boardDone() {
        var b = BOARDS[level], mine = run;
        clock.stop();
        score += b.pairs * 100 + Math.max(0, b.pairs * 50 - misses * 10) + Math.max(0, b.par - Math.floor(clock.ms() / 1000)) * 5;
        $('score').textContent = num(score);
        level++;
        setTimeout(function () {
            if (mine !== run) return;
            if (level < BOARDS.length) deal(); else round.end(score);
        }, 600);
    }
    var round = Round({
        title: T('Lật thẻ trí nhớ', 'Memory Flip'),
        help: T('Lật hai thẻ giống nhau để ghi điểm. Có 3 bàn, càng ít lật sai và càng nhanh thì điểm càng cao.', 'Flip two matching cards. Three boards: fewer misses and less time score more.'),
        chip: { hint: T('Nhớ cả những thẻ lật sai: lát nữa sẽ cần.', 'Remember the misses too: you will need them soon.') },
        start: function () { run++; level = 0; score = 0; $('score').textContent = '0'; deal(); },
    });
})();
