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
                var s = document.createElement('div'); s.className = 'score'; s.textContent = num(score); cover.appendChild(s);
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
            end: function (score) {
                if (!playing) return;
                playing = false;
                show(T('Hết lượt', 'Round over'), score, T('Điểm lượt này', 'Your score this round'), T('Chơi lại', 'Play again'));
                G9K.roundEnd(score);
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
