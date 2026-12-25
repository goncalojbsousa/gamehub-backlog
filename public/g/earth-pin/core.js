/** Chip Thả Ghim Trái Đất · rules: distance on the globe, points, the shared deck of the day, what is kept (docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md). */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, D = node ? require('./places.js') : root.EarthPlaces;
    var ROUND = 5, FULL = 1000, FAR = 2200, CLUES = [1, 0.9, 0.75], EARTH = 6371, RAD = Math.PI / 180;

    /** Kilometres along the surface of the globe, the shortest way. Points are [latitude, longitude]. */
    function km(a, b) {
        var u = Math.sin((b[0] - a[0]) * RAD / 2), v = Math.sin((b[1] - a[1]) * RAD / 2);
        return 2 * EARTH * Math.asin(Math.min(1, Math.sqrt(u * u + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * v * v)));
    }
    /** The same shortest way as points, for the line on the map. Longitudes run on past 180, so the line never jumps. */
    function way(a, b, n) {
        var d = km(a, b) / EARTH, out = [], last = a[1], i;
        if (d < 1e-6) return [a, b];
        function v(p) { return [Math.cos(p[0] * RAD) * Math.cos(p[1] * RAD), Math.cos(p[0] * RAD) * Math.sin(p[1] * RAD), Math.sin(p[0] * RAD)]; }
        var A = v(a), B = v(b), s = Math.sin(d) || 1e-9;
        for (i = 0; i <= n; i++) {
            var k = Math.sin((1 - i / n) * d) / s, m = Math.sin(i / n * d) / s, x = k * A[0] + m * B[0], y = k * A[1] + m * B[1], z = k * A[2] + m * B[2], lon = Math.atan2(y, x) / RAD;
            while (lon - last > 180) lon -= 360; while (lon - last < -180) lon += 360;
            last = lon; out.push([Math.atan2(z, Math.sqrt(x * x + y * y)) / RAD, lon]);
        }
        return out;
    }
    /** How far off the pin is: a desert is wide, so anywhere near its middle is right. */
    function off(id, pin) { var p = D.PLACES[id]; return Math.max(0, km(p.at, pin) - p.r); }
    function points(away, clues, far) { return Math.round(FULL * Math.exp(-away / (far || FAR)) * CLUES[Math.max(0, Math.min(2, clues - 1))]); }
    /** Words for the distance: 0 right there, 1 near, 2 the right part of the world, 3 far. */
    function grade(away, far) { var k = away / (far || FAR); return away === 0 ? 0 : k < 0.25 ? 1 : k < 1 ? 2 : 3; }
    function stars(total) { return total >= 4000 ? 3 : total >= 2800 ? 2 : total >= 1500 ? 1 : 0; }

    // ─── Decks ───
    function rnd(seed) { var t = seed >>> 0; return function () { t = t + 0x6D2B79F5 >>> 0; var r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
    function mix(list, next) { var a = list.slice(), i, j, k; for (i = a.length - 1; i > 0; i--) { j = Math.floor(next() * (i + 1)); k = a[i]; a[i] = a[j]; a[j] = k; } return a; }
    /** The day in Vietnam, counted from 1970: everybody in the world gets the same deck at the same moment. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    /** Five places from five different journeys. In every ten days each of the fifty places comes exactly once. */
    function daily(day) {
        var turn = Math.floor(day / 10), k = day - turn * 10, next = rnd(turn * 7919 + 17), js = mix(D.JOURNEYS, next), lists = js.map(function (j) { return mix(j.list, next); });
        var half = k % 2 ? [5, 6, 7, 8, 9] : [0, 1, 2, 3, 4];
        return mix(half.map(function (i) { return lists[i][k >> 1]; }), rnd(day * 104729 + 3));
    }
    function free(seed) { var next = rnd(seed); return mix(D.JOURNEYS, next).slice(0, ROUND).map(function (j) { return j.list[Math.floor(next() * j.list.length)]; }); }
    function journey(id) { return D.JOURNEYS.filter(function (j) { return j.id === id; })[0] || null; }

    // ─── What is kept: one small JSON object, through G9K.save (docs/nghiep-vu/100-ban-luu-toan-cuc.md) ───
    /** A round half played: the pins are kept, the points are counted again from them. null when anything is not right. */
    function resume(o, today) {
        if (!o || typeof o !== 'object' || !Array.isArray(o.pins) || o.pins.length > ROUND || ['journey', 'day', 'free'].indexOf(o.kind) < 0) return null;
        var j = o.kind === 'journey' ? journey(o.id) : null, deck = j ? j.list.slice() : o.kind === 'day' && o.day === today ? daily(today) : o.kind === 'free' && typeof o.seed === 'number' ? free(o.seed) : null, far = (j && j.far) || FAR, whole = function (v) { return v === 1 || v === 2 || v === 3; };
        if (!deck || !whole(o.clues)) return null; var r = { kind: o.kind, id: j ? j.id : undefined, seed: o.seed, day: o.kind === 'day' ? today : 0, deck: deck, far: far, total: 0, marks: [], log: [], clues: o.clues, seen: o.seen === true };
        for (var i = 0; i < o.pins.length; i++) {
            var p = o.pins[i]; if (!Array.isArray(p) || typeof p[0] !== 'number' || typeof p[1] !== 'number' || !(Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180) || !whole(p[2])) return null;
            var x = judge(deck[i], [p[0], p[1]], p[2], far); r.log.push({ id: deck[i], clues: p[2], res: [x] }); r.total += x.pts; r.marks.push(x.grade);
        }
        if (r.seen ? !r.log.length : r.log.length === ROUND) return null; r.i = r.log.length - (r.seen ? 1 : 0); return r;
    }
    function pack(s) { return { kind: s.kind, id: s.id, seed: s.seed, day: s.day, clues: s.clues, seen: s.phase === 'seen', pins: s.log.map(function (l) { return [Math.round(l.res[0].pin[0] * 1000) / 1000, Math.round(l.res[0].pin[1] * 1000) / 1000, l.clues]; }) }; }
    /** One pin judged: how far, how many points. */
    function judge(id, pin, clues, far) { var away = off(id, pin); return { pin: pin, away: away, km: km(D.PLACES[id].at, pin), pts: points(away, clues, far), grade: grade(away, far) }; }
    /** How far the player has come, a number that only grows: stars of the journeys, then places met. */
    function reached(s) { var o = clean(s), n = 0; D.JOURNEYS.forEach(function (j) { n += o.stars[j.id] || 0; }); return n * 100 + Object.keys(o.seen).length; }
    /** What "Unfinished games" says: the next journey and the stars. Nothing for a player without a journey, or with all of them. */
    function label(o) { var s = clean(o), all = D.JOURNEYS.length, gone = Object.keys(s.stars).length; return { level: Math.min(all, gone + 1), score: D.JOURNEYS.reduce(function (n, j) { return n + (s.stars[j.id] || 0); }, 0), done: !resume(s.now, dayOf(Date.now())) && (!gone || gone === all) }; }
    /** Start over: the stars go; the best scores, the notebook and today's score stay. */
    function again(s) { var f = clean(s); f.stars = {}; f.now = null; return f; }
    function clean(o) {
        var s = { v: 1, plays: 0, best: {}, stars: {}, now: null, seen: {}, day: { n: 0, first: 0, best: 0, marks: [] } }, n = function (x, top) { return typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(top, Math.round(x))) : 0; };
        if (!o || typeof o !== 'object' || o.v !== 1) return s;
        s.plays = n(o.plays, 1e6);
        D.JOURNEYS.forEach(function (j) { var b = n(o.best && o.best[j.id], ROUND * FULL); if (b) s.best[j.id] = b; var k = o.stars && typeof o.stars === 'object' ? n(o.stars[j.id], 3) : stars(b); if (k) s.stars[j.id] = k; });
        if (o.now && typeof o.now === 'object') s.now = o.now;
        D.IDS.forEach(function (id) { if (o.seen && typeof o.seen[id] === 'number') s.seen[id] = n(o.seen[id], FULL); });
        if (o.day && typeof o.day === 'object') s.day = { n: n(o.day.n, 1e6), first: n(o.day.first, ROUND * FULL), best: n(o.day.best, ROUND * FULL), marks: Array.isArray(o.day.marks) ? o.day.marks.slice(0, ROUND).map(function (m) { return n(m, 3); }) : [] };
        return s;
    }
    /** After a whole round. The first score of the day stays: that is the one friends compare. */
    function keep(s, kind, id, total, marks, day) {
        s.plays++;
        if (kind === 'journey') { s.best[id] = Math.max(s.best[id] || 0, total); s.stars[id] = Math.max(s.stars[id] || 0, stars(total)); }
        if (kind === 'day') { if (s.day.n !== day) s.day = { n: day, first: total, best: total, marks: marks.slice() }; else s.day.best = Math.max(s.day.best, total); }
        return s;
    }
    function saw(s, id, pts) { s.seen[id] = Math.max(s.seen[id] || 0, pts); }
    /** The first journey without a star yet, then the one with the lowest score. */
    function nextJourney(s) { var open = D.JOURNEYS.filter(function (j) { return !s.stars[j.id]; }); return open[0] || D.JOURNEYS.slice().sort(function (a, b) { return (s.best[a.id] || 0) - (s.best[b.id] || 0); })[0]; }

    var api = { ROUND: ROUND, FULL: FULL, FAR: FAR, CLUES: CLUES, km: km, way: way, off: off, points: points, grade: grade, stars: stars, dayOf: dayOf, daily: daily, free: free, journey: journey, clean: clean, keep: keep, saw: saw, judge: judge, pack: pack, resume: resume, reached: reached, label: label, again: again, nextJourney: nextJourney };
    if (node) module.exports = api; else root.EarthCore = api;
})(typeof window !== 'undefined' ? window : this);
