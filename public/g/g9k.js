/**
 * Game9K SDK 3: tells the Game9K play page when a round starts and ends, so a
 * game gets personal bests, challenges between friends and a place on
 * "Play with friends"; and when the game is ready to play, so the soft launch
 * measures real load time and crash-free plays without anyone typing them.
 *
 * AUTOMATIC (nothing else to write when the game already carries the Poki or
 * CrazyGames SDK). Put this line FIRST in <head>:
 *
 *   <script src="https://game9k.com/g/g9k.js" data-auto></script>
 *
 *   On Game9K, calls to PokiSDK / CrazyGames.SDK are answered here: their
 *   gameplayStart and gameplayStop become rounds, and no ad is ever shown (a
 *   rewarded ad gives its reward at once). On every other site this line does
 *   nothing, so one build works everywhere.
 *   Optional: G9K.score(1250) whenever the score changes.
 *
 * BY HAND, two calls:
 *
 *   G9K.roundStart();
 *   G9K.roundEnd(1250);   // leave the number out if the game has no score
 *
 * LOADING (optional, recommended):
 *
 *   G9K.loading(40);      // 0–100 while assets load; the page may show it
 *   G9K.ready();          // the first screen a player can use is up
 *
 *   Automatic mode maps PokiSDK.gameLoadingFinished() and CrazyGames
 *   game.loadingStop() to G9K.ready(), so those games need nothing more.
 *
 * STUDY NOTEBOOK (optional, for a game that teaches something):
 *
 *   G9K.learn('vitamin-c'); // the player met this note; saying it again is harmless
 *
 *   The notes' words are in g9k-notes.json beside your index.html, in Vietnamese and
 *   English. Game9K reads that file when it reviews the game and shows its own approved
 *   copy in the player's study notebook (/me/notebook). Only the id travels; an id that
 *   is not in the approved file is ignored. Format and checker: /playground/test-game#study-notes
 *
 * ERRORS: once this file is on the page, an uncaught error or a rejected
 * promise is reported as { type: 'g9k:error', kind } where kind is only the
 * error's class name (TypeError, ScriptError...). No message, no stack, no
 * address, nothing about the player. At most 5 reports per page.
 *
 * Common mistakes are repaired or ignored, with the reason in the browser
 * console: two starts in a row, an end called on every frame, a score that is
 * text or has decimals. Nothing about the player is read or sent.
 */
(function () {
    'use strict';
    var script = document.currentScript;
    if (window.G9K && window.G9K.version) return; // loaded twice

    var MERGE_MS = 10000; // automatic mode: a stretch shorter than this belongs to the next one
    var MAX_ERRORS = 5;
    var framed = window.parent !== window;
    var playing = false;
    var lastScore; // set by G9K.score(), used when a round ends by itself
    var sceneOf = null; // set by G9K.scene(): the last round as data for a moment
    var isReady = false;
    var lastPct = -1;
    var errorsSent = 0;
    var kindsSent = {};

    function warn(text) {
        if (window.console) console.warn('[G9K] ' + text);
    }
    function post(message) {
        // Opened on its own (no Game9K page around it): nothing to tell.
        if (framed) window.parent.postMessage(message, '*');
    }
    /** A whole number, or undefined. */
    function whole(score) {
        if (score === undefined || score === null) return undefined;
        var n = typeof score === 'string' && score.trim() !== '' ? Number(score) : score;
        if (typeof n !== 'number' || !isFinite(n) || Math.abs(n) > 1e12) {
            warn('The score ' + String(score) + ' is not a number, so the round is sent without one.');
            return undefined;
        }
        if (n !== score || Math.round(n) !== n) warn('The score should be a whole number; ' + String(score) + ' is sent as ' + Math.round(n) + '.');
        return Math.round(n);
    }

    /** The class name of an error, and nothing else: "TypeError", never its message. */
    function kindOf(value, fallback) {
        var name = value && typeof value === 'object' ? value.name : undefined;
        if (typeof name !== 'string' && value && typeof value === 'object' && value.constructor) name = value.constructor.name;
        return typeof name === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(name) && name !== 'Object' ? name : fallback;
    }
    function reportError(kind) {
        if (errorsSent >= MAX_ERRORS || kindsSent[kind]) return;
        errorsSent++;
        kindsSent[kind] = true;
        post({ type: 'g9k:error', kind: kind });
    }

    var G9K = {
        version: 3,
        /** 0–100 while the game loads. Ignored after ready() or when it does not move forward. */
        loading: function (pct) {
            var n = typeof pct === 'number' && isFinite(pct) ? Math.max(0, Math.min(100, Math.round(pct))) : NaN;
            if (isReady || n !== n || n <= lastPct) return;
            lastPct = n;
            post({ type: 'g9k:loading', pct: n });
        },
        /** The game can be played now. Only the first call counts. */
        ready: function () {
            if (isReady) return;
            isReady = true;
            post({ type: 'g9k:ready' });
        },
        roundStart: function () {
            if (playing) return warn('roundStart() was called again before roundEnd(); the first start counts.');
            playing = true;
            lastScore = undefined;
            post({ type: 'g9k:round_start' });
        },
        roundEnd: function (score) {
            if (!playing) return warn('roundEnd() without roundStart(), or called twice; ignored.');
            playing = false;
            var n = whole(score === undefined ? lastScore : score);
            post(n === undefined ? { type: 'g9k:round_end' } : { type: 'g9k:round_end', score: n });
        },
        /** The player met a note of g9k-notes.json. Only its id travels, never text. */
        learn: function (id) {
            if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(id)) return warn('learn() needs the id of a note, such as "vitamin-c".');
            post({ type: 'g9k:learn', id: id });
        },
        /** The score so far; used by a round that ends without its own number. */
        score: function (score) {
            lastScore = score;
        },
        /**
         * Khoảnh khắc Game9K (doc 48): a game that can describe its last round as plain data
         * (never a picture) registers how here, e.g. G9K.scene(function () { return { g: grid }; }).
         * Game9K's play page reads it with G9K.moment() on the same origin, only when the player
         * opens "Gửi khoảnh khắc", and checks its shape on the server.
         */
        scene: function (fn) {
            sceneOf = typeof fn === 'function' ? fn : null;
        },
        moment: function () {
            try { return sceneOf ? sceneOf() : null; } catch (e) { return null; }
        },
    };
    window.G9K = G9K;

    // ─── Errors ──────────────────────────────────────────────────────────────
    // Capture phase: a <script> that fails to load fires on the element, not on window.
    if (typeof window.addEventListener === 'function') window.addEventListener('error', function (e) {
        var target = e && e.target;
        if (target && target !== window && target.tagName) {
            if (String(target.tagName).toUpperCase() === 'SCRIPT') reportError('ScriptLoadError');
            return; // a missing picture or sound does not stop the game
        }
        // Another origin's script hides its error behind "Script error.": only the kind is kept anyway.
        reportError(kindOf(e && e.error, 'ScriptError'));
    }, true);
    if (typeof window.addEventListener === 'function') window.addEventListener('unhandledrejection', function (e) {
        reportError(kindOf(e && e.reason, 'UnhandledRejection'));
    });

    // ─── Automatic mode ──────────────────────────────────────────────────────
    function origin(url) {
        try { return new URL(url).origin; } catch (e) { return ''; }
    }
    /** Game9K's own addresses: a game may load this file from any of them and be played on another. */
    var GAME9K = ['https://game9k.com', 'https://www.game9k.com', 'https://game9khub.vercel.app'];
    /** Inside a Game9K page, and not merely inside some page. */
    function onGame9K() {
        if (!framed || !script) return false;
        var host = location.ancestorOrigins && location.ancestorOrigins.length ? location.ancestorOrigins[0] : origin(document.referrer);
        return host !== '' && (host === origin(script.src) || GAME9K.indexOf(host) !== -1);
    }
    if (!script || !script.hasAttribute('data-auto') || !onGame9K()) return;

    var startedAt = 0;
    var active = false;
    // Portal SDKs also stop and start around a pause. A stop within the first
    // seconds is taken for one, so a quick pause does not make a round.
    function start() {
        if (active) return;
        active = true;
        if (!playing) {
            startedAt = Date.now();
            G9K.roundStart();
        }
    }
    function stop() {
        if (!active) return;
        active = false;
        if (playing && Date.now() - startedAt >= MERGE_MS) G9K.roundEnd();
    }
    /** Anything the game may ask for that Game9K does not have: do nothing, break nothing. */
    function quiet(known) {
        return typeof Proxy === 'undefined' ? known : new Proxy(known, {
            get: function (target, key) {
                if (key in target) return target[key];
                // Never look like a promise by accident.
                if (typeof key !== 'string' || key === 'then' || key === 'toJSON') return undefined;
                return function () { return Promise.resolve(); };
            },
        });
    }
    /** Keeps our answer when the portal's own script loads after this one. */
    function claim(name, value) {
        try {
            Object.defineProperty(window, name, { get: function () { return value; }, set: function () {}, configurable: false });
        } catch (e) { warn('Put g9k.js before the ' + name + ' script.'); }
    }
    function call(fn) {
        if (typeof fn === 'function') { try { fn(); } catch (e) { /* the game's own callback */ } }
    }

    claim('PokiSDK', quiet({
        init: function () { return Promise.resolve(); },
        gameLoadingStart: function () { G9K.loading(0); },
        gameLoadingProgress: function (p) { if (p && typeof p.percentageDone === 'number') G9K.loading(p.percentageDone); },
        gameLoadingFinished: function () { G9K.ready(); },
        gameplayStart: start,
        gameplayStop: stop,
        commercialBreak: function () { return Promise.resolve(); },
        rewardedBreak: function () { return Promise.resolve(true); },
        getURLParam: function () { return ''; },
        getLanguage: function () { return (navigator.language || 'en').slice(0, 2); },
    }));
    claim('CrazyGames', { SDK: quiet({
        environment: 'disabled',
        init: function () { return Promise.resolve(); },
        game: quiet({
            gameplayStart: start,
            gameplayStop: stop,
            loadingStart: function () { G9K.loading(0); },
            loadingStop: function () { G9K.ready(); },
            sdkGameLoadingStart: function () { G9K.loading(0); },
            sdkGameLoadingStop: function () { G9K.ready(); },
            happytime: function () {},
        }),
        ad: quiet({
            hasAdblock: function () { return Promise.resolve(false); },
            requestAd: function (type, callbacks) {
                var c = callbacks || {};
                call(c.adStarted);
                call(c.adFinished);
                return Promise.resolve();
            },
        }),
        get data() { try { return window.localStorage; } catch (e) { return undefined; } },
    }) });
})();
