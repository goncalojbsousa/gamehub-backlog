/**
 * Chip Chia Phần · foods as shapes, cutting them with straight lines, measuring, tasks, scoring
 * (docs/nghiep-vu/98-chia-phan-va-doan-con-gi.md). Game9K's own code. Runs in the page and in Node.
 *
 * A food is a closed outline around (0, 0), about 2 units across. A cut is a whole straight line
 * { x, y, a }: a point on it and its direction. Areas are exact for the outline (shoelace formula).
 */
(function (root) {
    'use strict';
    var CRUMB = 0.025, CUTS = 10;

    // ─── Outlines ───
    function ring(n, f) { var p = []; for (var i = 0; i < n; i++) p.push(f(i / n * Math.PI * 2)); return p; }
    function polar(n, r) { return ring(n, function (t) { var k = r(t); return [Math.cos(t) * k, Math.sin(t) * k]; }); }
    /** A polygon with its corners rounded by r. */
    function soft(pts, r) {
        var out = []; pts.forEach(function (b, i) {
            var a = pts[(i + pts.length - 1) % pts.length], c = pts[(i + 1) % pts.length];
            function to(q) { var dx = q[0] - b[0], dy = q[1] - b[1], l = Math.hypot(dx, dy), k = Math.min(r, l / 2) / l; return [b[0] + dx * k, b[1] + dy * k]; }
            var s = to(a), e = to(c); for (var k = 0; k <= 6; k++) { var t = k / 6, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); }
        }); return out;
    }
    function box(w, h, r) { return soft([[-w, -h], [w, -h], [w, h], [-w, h]], r); }
    /** convex: may be shared with several cuts. turn: how far it may be turned (radians either way). */
    var FOODS = {
        pizza: { convex: true, turn: 3.14, pts: polar(96, function () { return 1; }) },
        chung: { convex: true, turn: 0.35, pts: box(0.9, 0.9, 0.12) },
        choco: { convex: true, turn: 0.25, pts: box(1.08, 0.6, 0.06) },
        loaf: { convex: true, turn: 0.45, pts: ring(96, function (t) { var c = Math.cos(t), s = Math.sin(t); return [1.15 * Math.sign(c) * Math.pow(Math.abs(c), 0.72), 0.5 * Math.sign(s) * Math.pow(Math.abs(s), 0.86)]; }) },
        cake: { convex: true, turn: 0.6, pts: ring(96, function (t) { return [1.1 * Math.cos(t), 0.74 * Math.sin(t)]; }) },
        hexa: { convex: true, turn: 3.14, pts: soft([0, 1, 2, 3, 4, 5].map(function (i) { return [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)]; }), 0.14) },
        cheese: { convex: true, turn: 3.14, pts: soft([[-1, 0.72], [0.98, 0.72], [-0.1, -1]], 0.14) },
        melon: { convex: true, turn: 0.5, pts: soft(ring(48, function (t) { return [1.12 * Math.cos(t / 2), 1.12 * Math.sin(t / 2) - 0.5]; }).concat([[-1.12, -0.5]]), 0.02) },
        heart: { turn: 0.3, pts: ring(96, function (t) { return [Math.pow(Math.sin(t), 3) * 1.02, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - 0.1]; }) },
        star: { turn: 3.14, pts: soft([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var r = i % 2 ? 0.56 : 1.12, t = i * Math.PI / 5 - Math.PI / 2; return [Math.cos(t) * r, Math.sin(t) * r]; }), 0.16) },
        ell: { turn: 3.14, pts: soft([[-0.9, -0.95], [0.02, -0.95], [0.02, 0.1], [0.95, 0.1], [0.95, 0.9], [-0.9, 0.9]], 0.12) },
        egg: { turn: 3.14, pts: polar(96, function (t) { return 0.88 + 0.13 * Math.sin(2 * t + 0.6) + 0.1 * Math.cos(3 * t) + 0.04 * Math.sin(5 * t + 1); }) },
    };
    function area(p) { var s = 0; for (var i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s) / 2; }
    function side(p, c) { return (p[0] - c.x) * Math.sin(c.a) - (p[1] - c.y) * Math.cos(c.a); }
    /** The part of an outline on one side of a line (Sutherland and Hodgman). Right in area for a dented outline too. */
    function half(poly, c, sign) {
        var out = []; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            var a = side(poly[j], c) * sign, b = side(poly[i], c) * sign;
            if (a >= 0 !== b >= 0) { var t = a / (a - b); out.push([poly[j][0] + (poly[i][0] - poly[j][0]) * t, poly[j][1] + (poly[i][1] - poly[j][1]) * t]); }
            if (b >= 0) out.push(poly[i]);
        } return out;
    }
    /** Every piece after some cuts: { pts, part } with part = share of the whole food, biggest first. */
    function pieces(food, cuts) {
        var whole = area(FOODS[food].pts), list = [FOODS[food].pts];
        cuts.forEach(function (c) { var next = []; list.forEach(function (p) { [1, -1].forEach(function (s) { var h = half(p, c, s); if (h.length > 2 && area(h) / whole > 1e-6) next.push(h); }); }); list = next; });
        return list.map(function (p) { return { pts: p, part: area(p) / whole }; }).sort(function (a, b) { return b.part - a.part; });
    }
    /** Pieces worth a plate: crumbs smaller than 2.5% are left on the board. */
    function plates(list) { return list.filter(function (p) { return p.part >= CRUMB; }); }

    // ─── Tasks ───
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    function random(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    /** Ten tasks, easy to hard: [foods, fractions, how it is written] or [foods, people, cuts]. */
    var RAMP = [
        { f: ['pizza', 'chung'], q: ['1/2'] },
        { f: ['choco', 'chung', 'pizza'], q: ['1/4', '1/3'] },
        { f: ['loaf', 'cake'], q: ['1/3', '1/4', '2/5'] },
        { f: ['pizza', 'chung', 'cake'], n: 4, cuts: 2 },
        { f: ['cheese', 'melon', 'hexa'], q: ['1/2', '1/3', '1/4'] },
        { f: ['choco', 'loaf', 'chung'], n: 3, cuts: 2 },
        { f: ['pizza', 'cake', 'hexa'], q: ['1/5', '3/10', '2/5', '1/4'], as: 'percent' },
        { f: ['heart', 'ell'], q: ['1/2', '1/3', '2/5', '1/4'] },
        { f: ['pizza', 'hexa', 'choco'], n: 6, cuts: 3 },
        { f: ['star', 'egg'], q: ['1/3', '3/8', '2/7', '2/5'] },
    ];
    /** Ten tasks from one number: the same number always gives the same ten, no food twice in a row. */
    function round(seed) {
        var r = random(seed), last = ''; return RAMP.map(function (t) {
            var f = t.f.filter(function (x) { return x !== last; }), food = last = f[Math.floor(r() * f.length)], turn = (r() * 2 - 1) * FOODS[food].turn, out = { food: food, turn: turn };
            if (t.n) { out.n = t.n; out.cuts = t.cuts; } else { var q = t.q[Math.floor(r() * t.q.length)].split('/'); out.num = +q[0]; out.den = +q[1]; out.cuts = 1; out.as = t.as || 'fraction'; } return out;
        });
    }
    /** Days are counted in Vietnam time, so everybody has the same ten on the same day. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    function target(t) { return t.n ? 1 / t.n : t.num / t.den; }

    /** Does this line really cross the food? */
    function crosses(food, c) { var p = pieces(food, [c]); return p.length > 1 && p[1].part >= CRUMB; }
    /**
     * What some cuts are worth. off = how many percentage points the piece asked for is away; for a shared
     * food, how far the worst plate is. Answers wrong: true when a shared food gave another number of plates.
     */
    function judge(t, cuts) {
        var list = pieces(t.food, cuts), want = target(t);
        if (!t.n) { var i = Math.abs(list[0].part - want) <= Math.abs((list[1] || list[0]).part - want) ? 0 : 1, one = list[i] || list[0]; return { list: list, pick: i, off: Math.abs(one.part - want) * 100, part: one.part }; }
        var good = plates(list); if (good.length !== t.n) return { list: list, wrong: true, count: good.length };
        return { list: good, off: Math.max.apply(null, good.map(function (p) { return Math.abs(p.part - want); })) * 100 };
    }
    /** 100 for a cut less than half a point off, 9 fewer for every point after that. */
    function points(off) { return Math.max(0, Math.min(100, Math.round(100 - Math.max(0, off - 0.5) * 9))); }
    function grade(off) { return off < 1 ? 'exact' : off < 3 ? 'great' : off < 6 ? 'near' : 'far'; }

    var api = { CRUMB: CRUMB, CUTS: CUTS, FOODS: FOODS, RAMP: RAMP, area: area, side: side, half: half, pieces: pieces, plates: plates, gcd: gcd, random: random, round: round, dayOf: dayOf, target: target, crosses: crosses, judge: judge, points: points, grade: grade };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SliceCore = api;
})(this);
