/** Shared by Game9K's own games: language, the start and end covers, a clock that stops with the tab. */
(function () {
    'use strict';
    function language() {
        try {
            // Same origin as the Game9K page, which keeps <html lang> on the chosen language.
            if (window.parent !== window) return window.parent.document.documentElement.lang;
        } catch (e) { /* framed by another site */ }
        // Opened on its own (offline page, shared link): the language chosen on Game9K.
        var chosen = /(?:^|;\s*)language=([a-z]{2})/.exec(document.cookie);
        return (chosen && chosen[1]) || navigator.language || 'vi';
    }
    var vi = /^vi/i.test(language());
    document.documentElement.lang = vi ? 'vi' : 'en';

    /** T('Điểm', 'Score') */
    window.T = function (viText, enText) { return vi ? viText : enText; };
    window.num = function (n) { return n.toLocaleString(vi ? 'vi-VN' : 'en-US'); };
    /** 83 → "1:23", for games scored in seconds. */
    window.clockText = function (sec) { return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
    window.shuffle = function (list) {
        for (var i = list.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var keep = list[i]; list[i] = list[j]; list[j] = keep;
        }
        return list;
    };

    /**
     * Round({ title, help, start }) draws the covers. start() runs on every new
     * round; call round.end(score) once when it is over.
     * round.end(score, { shown, text, heading }) changes the end cover: shown is
     * the score as written (a time such as "1:23"), text the line under it.
     * round.end() with no number ends the round without a score (a lost round
     * of a game where a lower time is better must not become a record).
     */
    window.Round = function (game) {
        document.title = game.title;
        var cover = document.createElement('div');
        cover.className = 'cover';
        document.querySelector('.stage').appendChild(cover);
        var playing = false;

        function show(heading, score, text, button) {
            cover.innerHTML = '';
            var h = document.createElement('h1'); h.textContent = heading; cover.appendChild(h);
            if (score !== null) {
                var s = document.createElement('div'); s.className = 'score'; s.textContent = score; cover.appendChild(s);
            }
            var p = document.createElement('p'); p.textContent = text; cover.appendChild(p);
            var b = document.createElement('button'); b.className = 'go'; b.textContent = button; cover.appendChild(b);
            b.onclick = begin;
            cover.hidden = false;
            b.focus({ preventScroll: true });
        }
        function begin() {
            cover.hidden = true;
            playing = true;
            G9K.roundStart();
            game.start();
        }
        show(game.title, null, game.help, T('Bắt đầu', 'Start'));
        return {
            playing: function () { return playing; },
            end: function (score, opts) {
                if (!playing) return;
                playing = false;
                var o = opts || {}, has = typeof score === 'number' && isFinite(score);
                show(o.heading || T('Hết lượt', 'Round over'), has ? (o.shown || num(score)) : null,
                    o.text || (has ? T('Điểm lượt này', 'Your score this round') : T('Lượt này không tính điểm.', 'No score this round.')), T('Chơi lại', 'Play again'));
                G9K.roundEnd(has ? score : undefined);
            },
        };
    };

    /** Counts only while the tab is visible. tick(ms) gets the running total, every 100 ms. */
    window.Clock = function (tick) {
        var total = 0, last = 0, timer = null;
        function step() {
            var now = performance.now();
            if (!document.hidden) total += Math.min(now - last, 500);
            last = now;
            tick(total);
        }
        return {
            start: function () { this.stop(); total = 0; last = performance.now(); timer = setInterval(step, 100); },
            stop: function () { clearInterval(timer); timer = null; },
            add: function (ms) { total += ms; },
            ms: function () { return total; },
        };
    };
})();
