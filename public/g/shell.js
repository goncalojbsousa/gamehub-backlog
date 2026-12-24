/** Shared by Game9K's own games: language, the start and end covers, a clock that stops with the tab. */
(function () {
    'use strict';
    var shellSrc = document.currentScript && document.currentScript.src;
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

    /**
     * G9K_LANG: one of Game9K's 12 codes, for games that carry their own text in every language
     * (T() and num() above stay Vietnamese/English for the other games). Same order as language():
     * the Game9K page's <html lang>, then the "language" cookie, then the browser; an unknown code is 'en'.
     */
    window.G9K_LANG = (function () {
        var codes = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
        var tries = [];
        try { if (window.parent !== window) tries.push(window.parent.document.documentElement.lang); } catch (e) { /* framed by another site */ }
        var chosen = /(?:^|;\s*)language=([a-zA-Z]{2})/.exec(document.cookie);
        if (chosen) tries.push(chosen[1]);
        tries.push(navigator.language);
        for (var i = 0; i < tries.length; i++) {
            if (!tries[i]) continue;
            var code = String(tries[i]).slice(0, 2).toLowerCase();
            return codes.indexOf(code) >= 0 ? code : 'en';
        }
        return 'en';
    })();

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
     * Chip('loading', cover) / Chip('hint', text, opts) / Chip('result', {...}): Chip the mascot
     * (chip-kit.js, docs/nghiep-vu/43-bo-khung-chip.md). The kit loads only after the game's first
     * frame; calls made before it arrives wait for it. Same folder, no other request.
     */
    var chipWait = null;
    window.Chip = function () {
        var args = [].slice.call(arguments);
        // Chip(stillWanted, 'result', ...): the call is dropped if the screen changed before the kit came.
        var wanted = typeof args[0] === 'function' ? args.shift() : null;
        function run() { if (window.G9KChip && (!wanted || wanted())) return G9KChip[args[0]].apply(null, args.slice(1)); }
        if (window.G9KChip) return run();
        if (!chipWait) {
            chipWait = [];
            var add = function () {
                var s = document.createElement('script');
                s.src = shellSrc ? shellSrc.replace(/shell\.js(\?.*)?$/, 'chip-kit.js') : 'chip-kit.js';
                s.async = true;
                s.onload = function () { var q = chipWait; chipWait = []; q.forEach(function (f) { f(); }); };
                document.head.appendChild(s);
            };
            // After the first frame is painted: never in the way of the game's own start.
            requestAnimationFrame(function () { setTimeout(add, 60); });
        }
        chipWait.push(run);
    };

    /**
     * Round({ title, help, start }) draws the covers. start() runs on every new
     * round; call round.end(score) once when it is over.
     * round.end(score, { shown, text, heading }) changes the end cover: shown is
     * the score as written (a time such as "1:23"), text the line under it.
     * stats: see roundEnd() in g9k.js.
     * round.end() with no number ends the round without a score (a lost round
     * of a game where a lower time is better must not become a record).
     * round.end(undefined, { silent: true }) shows the end cover but tells Game9K
     * nothing: even a round without a score counts toward the daily challenge and
     * XP, which two people on one device must not collect. Play time still counts.
     */
    window.Round = function (game) {
        document.title = game.title;
        var cover = document.createElement('div');
        cover.className = 'cover';
        document.querySelector('.stage').appendChild(cover);
        var playing = false, reported = false; // reported: Game9K knows of a round that has not ended
        var chip = game.chip || null; // each game opts in (docs/nghiep-vu/43)
        var view = 0, rounds = 0;

        function show(heading, score, text, button) {
            view++;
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
            rounds++;
            if (!reported) { reported = true; G9K.roundStart(); }
            game.start();
            if (chip && chip.hint && rounds === 1) {
                var at = performance.now(), mine = view;
                Chip(function () { return mine === view && playing; }, 'hint', chip.hint, {
                    at: chip.hintAt, lift: chip.hintLift,
                    get ms() { return 10000 - (performance.now() - at); },
                });
            }
        }
        show(game.title, null, game.help, T('Bắt đầu', 'Start'));
        if (chip && chip.loading !== false) {
            var first = view;
            Chip(function () { return first === view; }, 'loading', cover);
        }
        return {
            playing: function () { return playing; },
            end: function (score, opts) {
                if (!playing) return;
                playing = false;
                var o = opts || {}, has = typeof score === 'number' && isFinite(score);
                show(o.heading || T('Hết lượt', 'Round over'), has ? (o.shown || num(score)) : null,
                    o.text || (has ? T('Điểm lượt này', 'Your score this round') : T('Lượt này không tính điểm.', 'No score this round.')), T('Chơi lại', 'Play again'));
                if (!o.silent) { reported = false; G9K.roundEnd(has ? score : undefined, o.stats && { stats: o.stats }); }
                if (chip) Chip('hide');
                if (chip && chip.result !== false && o.chip !== false) {
                    var mine = view;
                    Chip(function () { return mine === view; }, 'result', {
                        el: cover, score: has ? score : undefined, won: o.won, key: o.chipKey,
                        best: o.chipBest, isRecord: o.chipRecord, lower: chip.lower, format: chip.format,
                    });
                }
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
