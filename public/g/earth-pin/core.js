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

    // ─── What is kept: one small JSON object (ready for G9K.save) ───
    function clean(o) {
        var s = { v: 1, plays: 0, best: {}, seen: {}, day: { n: 0, first: 0, best: 0, marks: [] } }, n = function (x, top) { return typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(top, Math.round(x))) : 0; };
        if (!o || typeof o !== 'object' || o.v !== 1) return s;
        s.plays = n(o.plays, 1e6);
        D.JOURNEYS.forEach(function (j) { var b = n(o.best && o.best[j.id], ROUND * FULL); if (b) s.best[j.id] = b; });
        D.IDS.forEach(function (id) { if (o.seen && typeof o.seen[id] === 'number') s.seen[id] = n(o.seen[id], FULL); });
        if (o.day && typeof o.day === 'object') s.day = { n: n(o.day.n, 1e6), first: n(o.day.first, ROUND * FULL), best: n(o.day.best, ROUND * FULL), marks: Array.isArray(o.day.marks) ? o.day.marks.slice(0, ROUND).map(function (m) { return n(m, 3); }) : [] };
        return s;
    }
    /** After a whole round. The first score of the day stays: that is the one friends compare. */
    function keep(s, kind, id, total, marks, day) {
        s.plays++;
        if (kind === 'journey') s.best[id] = Math.max(s.best[id] || 0, total);
        if (kind === 'day') { if (s.day.n !== day) s.day = { n: day, first: total, best: total, marks: marks.slice() }; else s.day.best = Math.max(s.day.best, total); }
        return s;
    }
    function saw(s, id, pts) { s.seen[id] = Math.max(s.seen[id] || 0, pts); }
    /** The first journey without a star yet, then the one with the lowest score. */
    function nextJourney(s) { var open = D.JOURNEYS.filter(function (j) { return !stars(s.best[j.id] || 0); }); return open[0] || D.JOURNEYS.slice().sort(function (a, b) { return s.best[a.id] - s.best[b.id]; })[0]; }

    var api = { ROUND: ROUND, FULL: FULL, FAR: FAR, CLUES: CLUES, km: km, way: way, off: off, points: points, grade: grade, stars: stars, dayOf: dayOf, daily: daily, free: free, journey: journey, clean: clean, keep: keep, saw: saw, nextJourney: nextJourney };
    if (node) module.exports = api; else root.EarthCore = api;
})(typeof window !== 'undefined' ? window : this);
