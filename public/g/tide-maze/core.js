/**
 * Chip Và Con Nước · the rules, without a screen (docs/nghiep-vu/130-g-chip-me-cung.md).
 * Everything comes from one seed: no chance while playing, so the same map is the same for everybody.
 * The map is 9 × 13. Cells with both numbers even are clearings, the ones between two clearings are paths
 * or creeks, the rest are mangrove trees. A cell has a height 1..4 and is under water while the tide is at
 * its height or above; 4 is a mound that never floods.
 */
(function (root) {
    'use strict';
    var W = 9, H = 13, N = W * H, TIDE = 50, TIDES = 3, RISE = 30, LOW = 0.4, PEAK = [1.6, 2.6, 3.6];
    var SPEED = 3, BASKET = 6, TRASH = 12, SEEDS = 2, AWAY = 5, STEP = 1 / 60, SAFE = 200, PLANT = 150, EACH = 100, MORE = 20;
    var DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], COMMON = 90210;

    function at(x, y) { return y * W + x; }
    function rnd(seed) { var t = seed >>> 0; return function () { t = t + 0x6D2B79F5 >>> 0; var r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
    function ease(p) { return p * p * (3 - 2 * p); }
    /** The water `t` seconds into the round. Only + - * /, so every machine gets the same number. */
    function level(t) {
        if (t >= TIDE * TIDES) return LOW; var n = Math.floor(t / TIDE), s = t - n * TIDE, top = PEAK[n] - LOW;
        return LOW + top * (s < RISE ? ease(s / RISE) : 1 - ease((s - RISE) / (TIDE - RISE)));
    }
    function wet(h, t) { return h < 4 && level(t) >= h; }
    function around(map, c) {
        var x = c % W, y = (c - x) / W, out = []; for (var d = 0; d < 4; d++) { var a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a >= 0 && a < W && b >= 0 && b < H && map.h[at(a, b)] > 0) out.push(at(a, b)); } return out;
    }
    /** Steps from `c` to every cell when nothing is flooded. */
    function far(map, c) { var d = [], q = [c], i; for (i = 0; i < N; i++) d.push(-1); d[c] = 0; for (i = 0; i < q.length; i++) around(map, q[i]).forEach(function (n) { if (d[n] < 0) { d[n] = d[q[i]] + 1; q.push(n); } }); return d; }

    function draw(seed) {
        var r = rnd(seed), h = [], kind = [], i, x, y; for (i = 0; i < N; i++) { h.push(0); kind.push('creek'); }
        // clearings: a slow wave of heights, higher towards the huts, plus a few mounds
        var a = r() * 5, b = r() * 5, huts = [at(2 * Math.floor(r() * 3) + 2, 0), at(2 * Math.floor(r() * 3) + 2, 12)], mounds = huts.slice();
        [[0, 4], [8, 4], [0, 8], [8, 8], [4, 6]].forEach(function (m) { if (r() < 0.62 || m[0] === 4) mounds.push(at(m[0], m[1])); });
        for (y = 0; y < H; y += 2) for (x = 0; x < W; x += 2) { var v = (((x * 3 + a * 7) % 7) / 7 + ((y * 5 + b * 7) % 9) / 9 + r() * 1.3) / 3.3; h[at(x, y)] = v < 0.36 ? 1 : v < 0.7 ? 2 : 3; kind[at(x, y)] = 'mud'; }
        mounds.forEach(function (m) { h[m] = 4; kind[m] = 'mound'; }); huts.forEach(function (m) { kind[m] = 'hut'; });
        // paths: a tree that reaches every clearing, then a third of the rest so there is more than one way
        var edges = [], join = []; for (i = 0; i < N; i++) join.push(i); function top(c) { while (join[c] !== c) c = join[c]; return c; }
        for (y = 0; y < H; y += 2) for (x = 0; x < W; x += 2) { if (x + 2 < W) edges.push([at(x, y), at(x + 2, y), at(x + 1, y)]); if (y + 2 < H) edges.push([at(x, y), at(x, y + 2), at(x, y + 1)]); }
        for (i = edges.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), k = edges[i]; edges[i] = edges[j]; edges[j] = k; }
        edges.forEach(function (e) { var p = top(e[0]), q = top(e[1]); if (p !== q || r() < 0.34) { join[p] = q; h[e[2]] = Math.min(3, Math.min(h[e[0]], h[e[1]]) + (r() < 0.25 ? 1 : 0)); kind[e[2]] = 'mud'; } else if (r() < 0.45) kind[e[2]] = 'tree'; });
        for (y = 1; y < H; y += 2) for (x = 1; x < W; x += 2) kind[at(x, y)] = 'tree';
        var map = { seed: seed, h: h, kind: kind, huts: huts, mounds: mounds, items: [], spots: [] };
        var d0 = far(map, huts[0]), d1 = far(map, huts[1]), used = {}; map.spots = [];
        function free(c) { return h[c] > 0 && h[c] < 4 && !used[c]; }
        function pick(test) { var list = []; for (var c = 0; c < N; c++) if (free(c) && test(c)) list.push(c); if (!list.length) return -1; var c2 = list[Math.floor(r() * list.length)]; used[c2] = 1; return c2; }
        var clearing = function (c) { return c % W % 2 === 0 && Math.floor(c / W) % 2 === 0; };
        for (i = 0; i < SEEDS * TIDES; i++) map.spots.push(pick(function (c) { return clearing(c) && h[c] >= 2; }));
        for (var n = 0; n < TIDES; n++) {
            used = {}; map.spots.forEach(function (c) { used[c] = 1; });
            for (i = 0; i < TRASH + SEEDS; i++) {
                var home = pick(function (c) { return Math.min(d0[c], d1[c]) > 1 + (i % 3) && (i % 4 || h[c] < 3); });
                map.items.push({ kind: i < TRASH ? 'trash' : 'seed', look: Math.floor(r() * 4), tide: n, cell: home, to: home });
            }
            // where the water carries a piece that is still lying there: one to four steps on, to another free place
            map.items.forEach(function (it) { if (it.tide !== n) return; var d = far(map, it.cell), c = pick(function (q) { return d[q] > 0 && d[q] < 5; }); it.to = c < 0 ? it.cell : c; });
        }
        return map;
    }

    function start(seed) { return play(map(seed)); }
    function play(m) {
        return { map: m, t: 0, score: 0, over: false, cell: m.huts[1], next: -1, p: 0, dir: -1, want: -1, path: [], bag: [], raft: 0, from: -1, home: -1, caught: 0, safe: [], best: 0, trash: 0, plants: 0, spots: m.spots.map(function () { return false; }), items: m.items.map(function (it) { return { kind: it.kind, look: it.look, cell: it.cell, to: it.to, tide: it.tide, state: 'wait', p: 0 }; }), news: [] };
    }
    function step(s) {
        if (s.over) return s; s.news = []; var was = s.t, h = s.map.h; s.t += STEP; var n = Math.floor(s.t / TIDE), w = Math.floor(was / TIDE);
        if (was < w * TIDE + RISE && s.t >= w * TIDE + RISE) { var up = !s.raft && s.next < 0 && h[s.cell] === 4; s.safe.push(up); if (up) { s.score += SAFE; s.news.push({ k: 'safe', n: SAFE, cell: s.cell }); } }
        if (n !== w && n < TIDES) s.news.push({ k: 'tide', n: n });
        if (s.t >= TIDE * TIDES) { s.over = true; s.news.push({ k: 'over' }); return s; }
        s.items.forEach(function (it) {
            if (it.state === 'wait' && it.tide <= n) { it.state = 'lie'; s.news.push({ k: 'wash', cell: it.cell }); }
            if (it.state === 'lie' && it.to !== it.cell && wet(h[it.cell], s.t)) { it.state = 'float'; it.from = it.cell; it.p = 0; }
            if (it.state === 'float') { it.p = Math.min(1, it.p + STEP / 6); if (it.p >= 1 && !wet(h[it.to], s.t)) { it.cell = it.to; it.state = 'lie'; } }
        });
        if (s.raft) { s.raft = Math.max(0, s.raft - STEP); if (!s.raft) { s.cell = s.home; s.news.push({ k: 'ashore', cell: s.cell }); land(s); } return s; }
        if (wet(h[s.cell], s.t) && (s.next < 0 || s.p < 0.5) || s.next >= 0 && s.p >= 0.5 && wet(h[s.next], s.t)) return caught(s);
        if (s.next < 0) turn(s);
        if (s.next >= 0) {
            if (s.want >= 0 && s.want === (s.dir + 2) % 4 && !s.path.length) { var c = s.cell; s.cell = s.next; s.next = c; s.p = 1 - s.p; s.dir = s.want; }
            s.p += SPEED * STEP; if (s.p >= 1) { s.p -= 1; s.cell = s.next; s.next = -1; land(s); turn(s, true); if (s.next < 0) { s.p = 0; s.dir = -1; } }
        }
        return s;
    }
    function turn(s, rolling) {
        var to = -1, d = -1, i;
        if (s.path.length) { to = s.path[0]; for (i = 0; i < 4; i++) if (to === s.cell + DIRS[i][0] + DIRS[i][1] * W) d = i; if (d < 0 || wet(s.map.h[to], s.t)) { s.path = []; return; } s.path.shift(); }
        else if (s.want >= 0) { d = s.want; to = beside(s, d); if (to < 0 && rolling && s.dir >= 0) { d = s.dir; to = beside(s, d); } } // keeps going until the turn that was asked for
        if (to < 0) return; s.next = to; s.dir = d; s.p = s.p < 1 ? s.p : 0;
    }
    /** The dry cell next to Chip in direction d, or -1. */
    function beside(s, d) { var x = s.cell % W + DIRS[d][0], y = Math.floor(s.cell / W) + DIRS[d][1]; if (x < 0 || x >= W || y < 0 || y >= H) return -1; var c = at(x, y); return s.map.h[c] > 0 && !wet(s.map.h[c], s.t) ? c : -1; }
    function land(s) {
        var c = s.cell;
        s.items.forEach(function (it, i) { if (it.state === 'lie' && it.cell === c) { if (s.bag.length >= BASKET) { s.news.push({ k: 'full', cell: c }); return; } it.state = 'bag'; s.bag.push(i); s.news.push({ k: 'pick', kind: it.kind, cell: c }); } });
        var spot = s.map.spots.indexOf(c); if (spot >= 0 && !s.spots[spot]) for (var i = 0; i < s.bag.length; i++) if (s.items[s.bag[i]].kind === 'seed') { s.items[s.bag[i]].state = 'done'; s.bag.splice(i, 1); s.spots[spot] = true; s.plants++; s.score += PLANT; s.news.push({ k: 'plant', n: PLANT, cell: c }); break; }
        if (s.map.huts.indexOf(c) >= 0) {
            var left = [], n = 0, sum = 0; s.bag.forEach(function (i) { if (s.items[i].kind === 'trash') { s.items[i].state = 'done'; sum += EACH + MORE * n; n++; } else left.push(i); });
            if (n) { s.bag = left; s.trash += n; s.score += sum; s.best = Math.max(s.best, n); s.news.push({ k: 'drop', n: sum, count: n, cell: c }); }
        }
    }
    /** The water has caught up: Chip sits on a float and drifts to the nearest mound, the basket goes back to the mud. */
    function caught(s) {
        var x = s.cell % W, y = Math.floor(s.cell / W), best = 1e9, d = far(s.map, s.cell), free = [];
        s.map.mounds.forEach(function (m) { var dx = m % W - x, dy = Math.floor(m / W) - y, q = dx * dx + dy * dy; if (q < best) { best = q; s.home = m; } });
        for (var c = 0; c < N; c++) if (d[c] >= 0 && s.map.h[c] < 4 && s.map.h[c] > 0 && !s.items.some(function (it) { return it.state === 'lie' && it.cell === c || it.state === 'float' && it.to === c; })) free.push(c);
        free.sort(function (a, b) { return d[a] - d[b] || a - b; });
        s.bag.forEach(function (i, k) { var it = s.items[i]; it.state = 'float'; it.from = s.cell; it.to = free[k * 2 % free.length]; it.p = 0; });
        s.from = s.cell; s.fromNext = s.next; s.fromP = s.p; s.bag = []; s.path = []; s.next = -1; s.p = 0; s.dir = -1; s.want = -1; s.raft = AWAY; s.caught++; s.news.push({ k: 'caught', cell: s.cell }); return s;
    }

    /**
     * The quickest way over cells that are dry when Chip gets there and until it has left. Returns { steps, time } or null.
     * `soon` seconds are kept in hand.
     */
    function route(s, goal, from, t0, soon) {
        var m = s.map, a = from === undefined ? (s.next >= 0 ? s.next : s.cell) : from, t = t0 === undefined ? s.t + (s.next >= 0 ? (1 - s.p) / SPEED : 0) : t0, seen = {}, q = [[a, -1, 0]], i; seen[a] = 1; soon = soon || 0;
        for (i = 0; i < q.length; i++) {
            var c = q[i][0]; if (goal(c, q[i][2])) { var out = [], k = i; while (k > 0) { out.unshift(q[k][0]); k = q[k][1]; } return { steps: out, end: c, time: t + q[i][2] / SPEED }; }
            around(m, c).forEach(function (n) { var there = t + (q[i][2] + 1) / SPEED; if (!seen[n] && !wet(m.h[n], there + soon) && !wet(m.h[n], there - 0.5 / SPEED) && !wet(m.h[c], t + (q[i][2] + 0.5) / SPEED)) { seen[n] = 1; q.push([n, i, q[i][2] + 1]); } });
        }
        return null;
    }
    function go(s, cell) { var r = route(s, function (c) { return c === cell; }); if (!r) return false; s.path = r.steps; s.want = -1; return true; }

    /** A player made of rules, to test a map: `care` seconds in hand, `eye` seconds between two decisions. */
    function bot(m, care, eye) {
        var s = play(m), think = 0; care = care === undefined ? 0.6 : care; eye = eye === undefined ? 0.35 : eye;
        while (!s.over) {
            step(s); think -= STEP; if (s.raft || s.next >= 0 || s.path.length || think > 0) continue; think = eye;
            var hut = function (c) { return m.huts.indexOf(c) >= 0; }, mound = function (c) { return m.h[c] === 4; }, best = null, seeds = s.bag.some(function (i) { return s.items[i].kind === 'seed'; }), junk = s.bag.length - s.bag.filter(function (i) { return s.items[i].kind === 'seed'; }).length;
            var goals = {}; if (s.bag.length < BASKET) s.items.forEach(function (it) { if (it.state === 'lie') goals[it.cell] = 1; }); if (seeds) m.spots.forEach(function (c, i) { if (!s.spots[i]) goals[c] = 1.4; });
            Object.keys(goals).forEach(function (g) {
                var c = +g, r = route(s, function (q) { return q === c; }, undefined, undefined, care); if (!r || !r.steps.length) return; var back = route(s, mound, c, r.time, care); if (!back) return;
                var v = goals[g] / (r.steps.length + 0.35 * back.steps.length); if (!best || v > best.v) best = { v: v, steps: r.steps };
            });
            var home = junk ? route(s, hut, undefined, undefined, care) : null;
            if (home && home.steps.length && (!best || s.bag.length >= BASKET || junk >= 4 && home.steps.length <= 3 || s.t > TIDE * TIDES - 14)) best = home;
            if (!best && m.h[s.cell] < 4) best = route(s, mound, undefined, undefined, 0);
            if (best) s.path = best.steps.slice();
        }
        return s;
    }

    // ── Which map ──
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    /** A map is used when a careful player and a slow one both get close to the usual score, so a day is as hard as another. */
    var LIKE = { low: 5200, high: 5900, slowLow: 4800, slowHigh: 5700 };
    function fair(m) { if (m.items.some(function (i) { return i.cell < 0; }) || m.spots.indexOf(-1) >= 0) return false; var a = bot(m).score, b = bot(m, 1.5, 1.2).score; return a >= LIKE.low && a <= LIKE.high && b >= LIKE.slowLow && b <= LIKE.slowHigh; }
    var kept = {};
    function map(seed) { if (!kept[seed]) { var m = null; for (var k = 0; k < 40; k++) { m = draw((Math.imul(seed, 7919) + k * 104729) >>> 0); if (fair(m)) break; } m.seed = seed; m.tries = k; kept = {}; kept[seed] = m; } return kept[seed]; }
    function daySeed(day) { return 1000000 + day; }

    // ── A map as seven letters: 30 bits of seed and 5 to catch a slip of the finger ──
    var ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', MAX = 1073741824;
    function sum(n) { return (n % 31 + Math.floor(n / 961) % 31 * 3 + 7) % 32; }
    function code(seed) { var n = seed % MAX, out = ABC[sum(n)]; for (var i = 0; i < 6; i++) { out = ABC[n % 32] + out; n = Math.floor(n / 32); } return out; }
    function decode(text) { var t = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, ''), n = 0; if (t.length !== 7) return -1; for (var i = 0; i < 6; i++) { var k = ABC.indexOf(t[i]); if (k < 0) return -1; n = n * 32 + k; } return ABC[sum(n)] === t[6] ? n : -1; }

    var api = { W: W, H: H, N: N, TIDE: TIDE, TIDES: TIDES, RISE: RISE, LOW: LOW, PEAK: PEAK, SPEED: SPEED, BASKET: BASKET, STEP: STEP, AWAY: AWAY, DIRS: DIRS, COMMON: COMMON, LIKE: LIKE, MAX: MAX, at: at, rnd: rnd, level: level, wet: wet, around: around, far: far, draw: draw, map: map, play: play, start: start, step: step, beside: beside, route: route, go: go, bot: bot, fair: fair, dayOf: dayOf, daySeed: daySeed, code: code, decode: decode };
    root.Tide = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? this : window);
