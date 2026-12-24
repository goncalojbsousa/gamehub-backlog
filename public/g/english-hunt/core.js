/** Chip Tìm Đồ Bằng Tiếng Anh · rounds, points and what is kept (docs/nghiep-vu/111-chip-tim-do-tieng-anh.md). No page, no sound: tests run it in Node. Game9K's own code. */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, D = node ? require('./scenes.js') : root.HuntScenes;
    var TASKS = 8, DAILY = 10, STAGES = ['words', 'phrases', 'lines'];
    function random(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function mix(list, r) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), k = a[i]; a[i] = a[j]; a[j] = k; } return a; }

    /** Every thing in the picture that this word names. */
    function named(scene, word) {
        var ids = Object.keys(scene.at).map(function (s) { return scene.at[s]; }).filter(function (id) { return D.wordOf(scene.items[id][0]) === word; });
        Object.keys(scene.big).forEach(function (id) { if (D.wordOf(id) === word) ids.push(id); });
        return ids;
    }
    /** kind: 'words' | 'phrases' | 'lines'; n: place in that list, which is also its place in the sound file. */
    function task(scene, kind, n) {
        if (kind === 'words') { var w = scene.words[n]; return { kind: kind, n: n, text: D.WORDS[w][0], vi: D.WORDS[w][2], ok: named(scene, w), word: w }; }
        var p = scene[kind][n]; return { kind: kind, n: n, text: p[0], vi: p[1], ok: [p[2]], word: wordAt(scene, p[2]) };
    }
    function wordAt(scene, id) { return D.wordOf(scene.items[id] ? scene.items[id][0] : id); }
    /** Things of one pool change places. Sentences say where a thing is, so then nothing moves. */
    function arrange(scene, r) {
        var at = {}, pools = {};
        Object.keys(scene.at).forEach(function (s) { var k = typeof scene.slots[s][0] === 'string' ? scene.slots[s][3] : scene.slots[s][1]; at[s] = scene.at[s]; if (k) (pools[k] = pools[k] || []).push(s); });
        Object.keys(pools).forEach(function (k) { var to = mix(pools[k], r); pools[k].forEach(function (s, i) { at[to[i]] = scene.at[s]; }); });
        return at;
    }
    function pick(scene, kind, count, r, met) {
        var all = kind === 'words' ? scene.words : scene[kind], order = mix(all.map(function (_, i) { return i; }), r);
        // Words not found yet come first, so a few rounds meet them all.
        if (kind === 'words' && met) order.sort(function (a, b) { return (met[all[a]] ? 1 : 0) - (met[all[b]] ? 1 : 0); });
        return mix(order.slice(0, count), r).map(function (n) { return task(scene, kind, n); });
    }
    function round(id, stage, seed, met) { var s = D.scene(id), r = random(seed), kind = STAGES[stage]; return { scene: s, stage: stage, at: stage === 2 ? s.at : arrange(s, r), tasks: pick(s, kind, TASKS, r, met) }; }
    /** The same picture and the same ten things for everybody; a new one at midnight in Vietnam. */
    function daily(day) { var s = D.SCENES[day % D.SCENES.length], r = random(day * 7919 + 13); return { scene: s, stage: -1, day: day, at: s.at, tasks: pick(s, 'words', 4, r).concat(pick(s, 'phrases', 3, r), pick(s, 'lines', 3, r)) }; }
    function dayOf(ms) { return Math.floor((ms + 7 * 3600e3) / 864e5); }

    /** tries: taps it took (1 = at once). A hint, or a third try, is still worth something. */
    function points(o) {
        var base = o.hint ? 40 : o.tries === 1 ? 100 : o.tries === 2 ? 60 : 30;
        if (o.hint && o.tries > 2) base = 30;
        if (o.hint || o.tries > 1) return base;
        return base + Math.round(25 * Math.max(0, Math.min(1, 1 - (o.sec - 3) / 12))) + (o.ears ? 25 : 0);
    }
    function stars(first, n) { return first >= n - 1 ? 3 : first >= n * 0.6 ? 2 : 1; }

    /** One small object holds everything Game9K keeps for the player; whatever comes back is checked here. */
    function clean(raw) {
        var s = { v: 1, stars: {}, met: {}, tips: {}, ears: false, day: 0, dayBest: 0 }, o = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
        D.SCENES.forEach(function (c) { var a = o.stars && o.stars[c.id]; s.stars[c.id] = [0, 1, 2].map(function (i) { var n = Array.isArray(a) ? a[i] : 0; return n === 1 || n === 2 || n === 3 ? n : 0; }); });
        if (o.met && typeof o.met === 'object') Object.keys(o.met).forEach(function (w) { if (D.WORDS[w]) s.met[w] = 1; });
        if (o.tips && typeof o.tips === 'object') Object.keys(o.tips).forEach(function (t) { if (/^[a-z-]{1,40}$/.test(t)) s.tips[t] = 1; });
        s.ears = o.ears === true; if (o.day > 0 && isFinite(o.day)) { s.day = Math.floor(o.day); s.dayBest = o.dayBest > 0 && isFinite(o.dayBest) ? Math.floor(o.dayBest) : 0; }
        return s;
    }
    /** How far the player is, for Game9K's saves: all stars of all pictures. */
    function reached(raw) { var s = clean(raw); return D.SCENES.reduce(function (n, c) { return n + s.stars[c.id][0] + s.stars[c.id][1] + s.stars[c.id][2]; }, 0); }
    /** What "Unfinished games" says: the next stage and the stars. A round is never kept half way, so there is nothing to set aside. */
    function label(raw) { var s = clean(raw), all = D.SCENES.length * 3, won = D.SCENES.reduce(function (n, c) { return n + s.stars[c.id].filter(Boolean).length; }, 0); return { level: Math.min(all, won + 1), score: reached(s), done: !won || won === all }; }
    /** Starting over: the stars go, the word book, the tips and today's best stay. */
    function again(state) { var s = clean(state); D.SCENES.forEach(function (c) { s.stars[c.id] = [0, 0, 0]; }); return s; }
    function isOpen(state, id, stage) { return stage === 0 || state.stars[id][stage - 1] > 0; }
    /** Where the big button leads: the first stage without a star, picture by picture; all done, the one with fewest stars. */
    function next(state, id) {
        var best = null;
        D.SCENES.forEach(function (c) { if (id && c.id !== id) return; for (var i = 0; i < 3; i++) { var n = state.stars[c.id][i]; if (!best || (n === 0 && best.n > 0) || (n < best.n && best.n > 0)) best = { id: c.id, stage: i, n: n }; } });
        return { id: best.id, stage: best.stage };
    }
    /** Which half of a picture's words is complete: the pages 'words-kitchen-1', 'words-kitchen-2' of the study notebook. */
    function halves(scene) { var m = Math.ceil(scene.words.length / 2); return [scene.words.slice(0, m), scene.words.slice(m)]; }
    var api = { TASKS: TASKS, DAILY: DAILY, STAGES: STAGES, random: random, named: named, task: task, wordAt: wordAt, arrange: arrange, round: round, daily: daily, dayOf: dayOf, points: points, stars: stars, clean: clean, reached: reached, label: label, again: again, isOpen: isOpen, next: next, halves: halves };
    if (node) module.exports = api; else root.HuntCore = api;
})(this);
