/**
 * Game9K SDK 3: tells the Game9K play page when a round starts and ends, so a game gets
 * personal bests, challenges and a place on "Play with friends"; and when it is ready to
 * play, so the soft launch measures real load time and crash-free plays.
 *
 * AUTOMATIC (the game already carries the Poki or CrazyGames SDK). Put this line FIRST in <head>:
 *
 *   <script src="https://game9k.com/g/g9k.js" data-auto></script>
 *
 *   On Game9K, calls to PokiSDK / CrazyGames.SDK are answered here: gameplayStart and gameplayStop
 *   become rounds, no ad is ever shown (a rewarded ad gives its reward at once). Elsewhere it does nothing.
 *   Optional: G9K.score(1250) whenever the score changes.
 *
 * BY HAND, two calls:
 *
 *   G9K.roundStart();
 *   G9K.roundEnd(1250);   // leave the number out if the game has no score
 *
 *   G9K.roundEnd(1250, { stats: { time: 83, moves: 41 } });   // optional: up to 3 numbers under the score (keys: STATS)
 *
 *   G9K.together(true);   // before roundStart(): two people on this device, no XP or record
 *
 * LOADING (optional, recommended):
 *
 *   G9K.loading(40);      // 0–100 while assets load; the page may show it
 *   G9K.ready();          // the first screen a player can use is up
 *
 *   Automatic mode takes PokiSDK.gameLoadingFinished() and CrazyGames game.loadingStop() for G9K.ready().
 *
 * STUDY NOTEBOOK (optional): G9K.learn('vitamin-c') when the player meets a note of g9k-notes.json.
 * Format and checker: /playground/test-game#study-notes
 *
 * ACHIEVEMENTS (Game9K's own games for now, docs/nghiep-vu/154): G9K.achieve('tile-512') when it happens; again does no harm.
 * The ids are in src/data/achievements/<game id>.json. Two people on this device (together) earn none.
 *
 * SAVES (optional): the player comes back, on any machine, to the level they were on.
 *
 *   G9K.load().then(function (state) { start(state || newGame()); });  // once, before the game starts
 *   G9K.save({ level: 4, coins: 120 }, { progress: 4 });  // a level done, a pause, the page hidden
 *   G9K.save(newGame(), { restart: true });  // "Start over": the old run is kept aside
 *   G9K.restore().then(function (state) { if (state) start(state); });  // back to the copy kept aside
 *   G9K.canRestore();  // is there one?
 *
 *   The state is yours: plain JSON up to 32 KB (32,768 bytes as UTF-8) that only your game gets back.
 *   Game9K never reads or shows it and never ranks by it: ranks come from roundEnd() alone. Put no
 *   names or other personal data in it. Check what load() gives you, as with any stored data.
 *   `progress` is a whole number that grows as the player gets further. When two machines were
 *   played apart, the further copy stays; without it, the newer one. The other is kept aside.
 *   Optional in load(): round: ['board'], the keys of the unfinished round (a challenge or the daily card
 *   starts a new one and keeps it), and show: fn(state) returning { level: 4, score: 1200, done: false }.
 *   Your game kept its own save in localStorage before? G9K.load({ old: 'my-key', progress: fn }) takes that
 *   JSON in, once; fn(state) says how far it is. `old` may be a function that returns the state, or null.
 *   Outside Game9K the same calls keep the state in localStorage (under `old` when given).
 *
 * ERRORS: an uncaught error or a rejected promise is reported as { type: 'g9k:error', kind }, kind being
 * only its class name (TypeError...). No message, stack or address, nothing about the player; 5 per page at most.
 *
 * Common mistakes (two starts in a row, an end on every frame) are repaired; the console says why.
 */
(function () {
    'use strict';
    var script = document.currentScript;
    if (window.G9K && window.G9K.version) return; // loaded twice

    var MERGE_MS = 10000; // automatic mode: a stretch shorter than this belongs to the next one
    var MAX_ERRORS = 5;
    var framed = window.parent !== window;
    var playing = false;
    var together = false;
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
    /** The id of a note or an achievement. */
    function goodId(id) { return typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,39}$/.test(id); }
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

    /** time in seconds, distance in metres; shown once and kept nowhere, the words are Game9K's. */
    var STATS = 'time steps moves cells distance level combo collected placed cleared'.split(' ');
    function extras(stats) {
        return Object.keys(Object(stats)).filter(function (key) {
            var n = stats[key], ok = STATS.indexOf(key) >= 0 && typeof n === 'number' && n >= 0 && n < 1e7;
            if (!ok) warn('stats: ' + key + ' is left out: unknown, or not a number from 0 up.');
            return ok;
        }).slice(0, 3).map(function (key) { return { key: key, value: Math.round(stats[key]) }; });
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
        roundEnd: function (score, more) {
            if (!playing) return warn('roundEnd() without roundStart(), or called twice; ignored.');
            playing = false;
            if (together) return; // no XP, no record; play time still counts
            var n = whole(score === undefined ? lastScore : score);
            var message = { type: 'g9k:round_end' }, stats = extras(more && more.stats);
            if (n !== undefined) message.score = n;
            if (stats.length) message.stats = stats;
            post(message);
        },
        /** The coming rounds end unreported. */
        together: function (on) { together = on === true; },
        learn: function (id) {
            if (!goodId(id)) return warn('learn() needs the id of a note, such as "vitamin-c".');
            post({ type: 'g9k:learn', id: id });
        },
        achieve: function (id) {
            if (together) return;
            if (!goodId(id)) return warn('achieve() needs the id of an achievement, such as "tile-512".');
            post({ type: 'g9k:achieve', id: id });
        },
        /** The player's saved state, or null. Never fails; the game waits for it before it starts. */
        load: function (options) { return saves.load(options || {}); },
        /** Keeps the state. False when it was refused (too big, not JSON, or before load()). */
        save: function (state, options) { return saves.save(state, options || {}); },
        /** Swaps the state with the copy kept aside and gives it back; null when there is none. */
        restore: function () { return saves.restore(); },
        canRestore: function () { return saves.previous; },
        /** The score so far; used by a round that ends without its own number. */
        score: function (score) {
            lastScore = score;
        },
        /**
         * Khoảnh khắc Game9K (doc 48): how to describe the last round as plain data, e.g. G9K.scene(function () { return { g: grid }; }).
         * The play page reads it with G9K.moment(), same origin, only when the player opens "Gửi khoảnh khắc"; the server checks it.
         */
        scene: function (fn) {
            sceneOf = typeof fn === 'function' ? fn : null;
        },
        moment: function () {
            try { return sceneOf ? sceneOf() : null; } catch (e) { return null; }
        },
    };
    // ─── Saves ───────────────────────────────────────────────────────────────
    var saves = (function () {
        var MAX_BYTES = 32768, FIRST_WORD_MS = 2500, ANSWER_MS = 6000, GAP_MS = 1000;
        var key = '', here = false, opened = null, ready = false, answer = null, waiting = null, sentAt = 0, timer = 0, far = null, tell = null, roundKeys = [], held = null, leaving = false;
        function get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
        function put(k, v) { try { if (v === null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v); } catch (e) { /* storage refused: the game plays on */ } }
        function parse(text) { if (!text) return null; try { return JSON.parse(text); } catch (e) { return null; } }
        function bytes(text) { return typeof TextEncoder === 'undefined' ? unescape(encodeURIComponent(text)).length : new TextEncoder().encode(text).length; }
        function reach(state) { try { var n = far ? far(state) : NaN; return typeof n === 'number' && n >= 0 && isFinite(n) ? Math.floor(n) : undefined; } catch (e) { return undefined; } }
        function write(state) {
            var text = JSON.stringify(state), said = null;
            if (text === undefined || !tell || text.charAt(0) !== '{') return text;
            try { said = tell(state); } catch (e) { }
            return said ? '{"g9k":' + JSON.stringify({ level: said.level, score: said.score, done: said.done === true }) + (text === '{}' ? '}' : ',' + text.slice(1)) : text;
        }
        function open(text) { var state = parse(text); if (state && typeof state === 'object') delete state.g9k; return state; }
        /** A new round: the old one goes back into every save. */
        function setAside(state) {
            var found = false, over = false;
            if (!state || typeof state !== 'object') return state;
            try { over = !!tell && tell(state).done === true; } catch (e) { /* not said */ }
            roundKeys.forEach(function (k) { if (state[k] !== undefined && state[k] !== null) { found = true; (held = held || {})[k] = state[k]; delete state[k]; } });
            if (over) held = null; else if (found) post({ type: 'g9k:round_kept' });
            return state;
        }
        function withHeld(state) {
            if (!held || !state || typeof state !== 'object') return state;
            var both = Object.assign({}, state);
            roundKeys.forEach(function (k) { delete both[k]; });
            return Object.assign(both, held);
        }
        /** What the game kept by itself: the text under its own key, or what its function gives. */
        function former(options) {
            if (typeof options.old !== 'function') return get(key);
            try { var state = options.old(), text = state === null || state === undefined ? null : JSON.stringify(state); return text && bytes(text) <= MAX_BYTES ? text : null; } catch (e) { return null; }
        }
        /** A page of some other site is not asked; when the browser does not say whose page it is, it is. */
        function elsewhere() {
            var host = window.location && location.ancestorOrigins && location.ancestorOrigins.length ? location.ancestorOrigins[0] : typeof document.referrer === 'string' && document.referrer ? origin(document.referrer) : '';
            return host !== '' && host !== 'null' && host !== location.origin && GAME9K.indexOf(host) === -1 && !(script && host === origin(script.src)) && !/^https?:\/\/(localhost|127\.0\.0\.1)(:|$)|\.vercel\.app$/.test(host);
        }
        function send() {
            if (timer) clearTimeout(timer);
            timer = 0;
            if (!waiting) return;
            sentAt = Date.now();
            post(waiting);
            waiting = null;
        }
        /** Waits for g9k:loaded: a first word soon, then the copy. `done(null)` when no Game9K page answers. */
        function ask(message, done) {
            var clock = setTimeout(function () { answer = null; done(null); }, FIRST_WORD_MS);
            answer = function (reply) {
                clearTimeout(clock);
                if (reply.wait) { clock = setTimeout(function () { answer = null; done(null); }, ANSWER_MS); return; }
                answer = null;
                done(reply);
            };
            post(message);
        }
        if (framed && typeof window.addEventListener === 'function') {
            window.addEventListener('message', function (e) {
                // WebKit (every iPhone browser) can name this frame itself as the sender when the page answers after a
                // download. Any other window is still refused.
                var fromPage = e.source === window.parent || e.source === window;
                if (answer && fromPage && e.data && e.data.type === 'g9k:loaded') answer(e.data);
            });
            // The game's own handler may come after this one: from here on every save goes at once.
            window.addEventListener('pagehide', function () { leaving = true; send(); });
            window.addEventListener('pageshow', function () { leaving = false; });
            if (document.addEventListener) document.addEventListener('visibilitychange', function () { if (document.hidden) send(); });
        }
        var api = {
            previous: false,
            load: function (options) {
                if (opened) return opened;
                key = typeof options.old === 'string' && options.old ? options.old : 'g9k_save:' + (window.location ? location.pathname : '');
                far = typeof options.progress === 'function' ? options.progress : null;
                tell = typeof options.show === 'function' ? options.show : null;
                roundKeys = Array.isArray(options.round) ? options.round : [];
                opened = new Promise(function (resolve) {
                    function local() {
                        here = true; ready = true;
                        api.previous = get(key + ':before') !== null;
                        resolve(open(get(key) === null ? former(options) : get(key)));
                    }
                    if (!framed || elsewhere()) return local();
                    var text = get(key + ':moved') ? null : former(options), old = parse(text);
                    ask({ type: 'g9k:load', old: old === null ? null : { state: write(old), progress: reach(old), at: old.at } }, function (reply) {
                        if (!reply || !reply.kept) return local();
                        // Taken in: from now on the player's own copy counts, and this one stays as it was.
                        if (old !== null) put(key + ':moved', '1');
                        ready = true;
                        api.previous = !!reply.previous;
                        var state = open(reply.state);
                        resolve(reply.fresh ? setAside(state) : state);
                    });
                });
                return opened;
            },
            save: function (state, options) {
                if (!ready) { warn('save() before load() has answered; ignored, so an older save is not lost.'); return false; }
                var text;
                if (options.restart === true) held = null;
                state = withHeld(state);
                try { text = write(state); } catch (e) { text = undefined; }
                if (text === undefined || state === null) { warn('save() needs plain JSON data.'); return false; }
                if (bytes(text) > MAX_BYTES) { warn('This save is over 32 KB, so it was not kept.'); return false; }
                var restart = options.restart === true;
                if (here) {
                    if (restart && get(key) !== null) { put(key + ':before', get(key)); api.previous = true; }
                    put(key, text);
                    put(key + ':moved', null);
                    return true;
                }
                var n = typeof options.progress === 'number' ? options.progress : reach(state);
                if (restart) { send(); api.previous = true; }
                waiting = { type: 'g9k:save', state: text, progress: n, restart: restart };
                if (restart || leaving || document.hidden || Date.now() - sentAt >= GAP_MS) send();
                else if (!timer) timer = setTimeout(send, GAP_MS - (Date.now() - sentAt)); // what is left of the second, not a new one
                return true;
            },
            restore: function () {
                if (!ready || !api.previous) return Promise.resolve(null);
                if (here) {
                    var back = get(key + ':before'), now = get(key);
                    if (parse(back) === null) return Promise.resolve(null);
                    put(key, back);
                    put(key + ':before', now);
                    return Promise.resolve(open(back));
                }
                send();
                return new Promise(function (resolve) {
                    ask({ type: 'g9k:restore' }, function (reply) { held = null; resolve(reply && reply.kept ? open(reply.state) : null); });
                });
            },
        };
        return api;
    })();
    window.G9K = G9K;

    // ─── Errors ──────────────────────────────────────────────────────────────
    // Capture phase: a <script> that fails to load fires on the element, not on window.
    if (typeof window.addEventListener === 'function') window.addEventListener('error', function (e) {
        var target = e && e.target;
        if (target && target !== window && target.tagName) {
            if (String(target.tagName).toUpperCase() === 'SCRIPT') reportError('ScriptLoadError');
            return; // a missing picture or sound does not stop the game
        }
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
    // Portal SDKs also stop around a pause: a stop in the first seconds is taken for one.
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
