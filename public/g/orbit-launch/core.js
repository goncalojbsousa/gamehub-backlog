/**
 * Chip Phóng Tàu · the flight: Newton's gravity from real planets, squeezed to fit a screen (docs/nghiep-vu/108-chip-phong-tau.md).
 * No DOM and no random number: the page, the level finder (tools/games/orbit-launch-levels.mjs) and the tests run this very code.
 *
 * The map is 100 wide and 150 long. x goes right, y goes from the launch towards the far end; a wide screen turns the map a quarter.
 * Pull: a = GM / d², exactly. Squeezed: masses and radii (powers below), distances, times. The order light to heavy and small to big is the real one.
 */
(function (root) {
    'use strict';
    var W = 100, H = 150, DT = 1 / 120, FAR = 38;
    var V = 0.55;          // speed given by 1% of the tank
    var PUSH = 26;         // engine: speed gained in one second of burning
    var STEP_DEG = 0.5;    // the aim moves by half a degree and by 1% of the tank
    var MIN_P = 10, MAX_P = 100;
    var GM_EARTH = 1500, R_EARTH = 4.4, MASS_POW = 0.3, SIZE_POW = 0.4;

    // Real mass (10^24 kg, NASA NSSDCA planetary fact sheet) and mean radius (km, the same as Game9K's journey, src/lib/journey/ephemeris.ts).
    var REAL = {
        moon: [0.073, 1737.4], mercury: [0.330, 2439.7], mars: [0.642, 3389.5], venus: [4.87, 6051.8], earth: [5.97, 6371],
        uranus: [86.8, 25362], neptune: [102, 24622], saturn: [568, 58232], jupiter: [1898, 69911],
    };
    // Too small to pull a ship on this map: places to reach only. Radius on the map.
    var SMALL = { pluto: 2.5, comet: 2.6, station: 3 };
    // The Sun, below the map: levels with sun: 1 must climb away from it, and their planets run round it.
    var SUN = { x: 50, y: -70, g: 30000 };
    var pull = {}, size = {}, k;
    for (k in REAL) { pull[k] = GM_EARTH * Math.pow(REAL[k][0] / REAL.earth[0], MASS_POW); size[k] = R_EARTH * Math.pow(REAL[k][1] / REAL.earth[1], SIZE_POW); }
    for (k in SMALL) { pull[k] = 0; size[k] = SMALL[k]; }

    /** A body stands still { b, x, y } or runs on a circle { b, cx, cy, R, a, w } (degrees, degrees a second). */
    function pos(q, t) {
        if (q.w === undefined) return { x: q.x, y: q.y, vx: 0, vy: 0 };
        var r = Math.PI / 180, a = (q.a + q.w * t) * r, c = Math.cos(a), s = Math.sin(a), v = q.R * q.w * r;
        return { x: q.cx + q.R * c, y: q.cy + q.R * s, vx: -v * s, vy: v * c };
    }
    function reach(b) { return size[b] * 1.7 + 9; }                       // where a pass by the body starts and ends
    function ring(b) { return size[b] + 4.2; }                             // arriving: this near the middle of the place
    function home(b) { return size[b] + 9.5; }                               // coming home: the wide air of the launch planet
    function photo(b) { return size[b] + 10; }                             // near enough for a photo on the way

    /** Numbers of a level worked out once: [pull, size, reach, ring, photo, standing still?, x or cx, y or cy, R, a, w] of every body. */
    var ready = typeof WeakMap === 'function' ? new WeakMap() : null, RAD = Math.PI / 180;
    function prep(level) {
        var k = ready && ready.get(level); if (k) return k;
        k = level.bodies.map(function (q, i) { var still = q.w === undefined, g = level.light && level.light.indexOf(i) >= 0 ? 0 : pull[q.b]; return { g: g, r: size[q.b], reach: reach(q.b), ring: i === level.from ? home(q.b) : ring(q.b), photo: photo(q.b), still: still, cx: still ? q.x : q.cx, cy: still ? q.y : q.cy, R: q.R || 0, a: (q.a || 0) * RAD, w: (q.w || 0) * RAD, x: 0, y: 0, d: 0 }; });
        if (ready) ready.set(level, k); return k;
    }
    /** Where every body is at time t, how far the ship is from each, and the pull of all of them on the ship. */
    function feel(k, s, sun) {
        var ax = 0, ay = 0;
        if (sun) { var ux = SUN.x - s.x, uy = SUN.y - s.y, u2 = ux * ux + uy * uy, u = SUN.g / (u2 * Math.sqrt(u2)); ax = ux * u; ay = uy * u; }
        for (var i = 0; i < k.length; i++) {
            var q = k[i]; if (q.still) { q.x = q.cx; q.y = q.cy; } else { var a = q.a + q.w * s.t; q.x = q.cx + q.R * Math.cos(a); q.y = q.cy + q.R * Math.sin(a); }
            var dx = q.x - s.x, dy = q.y - s.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2), f = q.g / (d2 * d); q.d = d; ax += dx * f; ay += dy * f;
        }
        s.ax = ax; s.ay = ay;
    }
    function launch(level, deg, power) {
        var q = level.bodies[level.from], p = pos(q, 0), a = deg * RAD, c = Math.cos(a), n = Math.sin(a), d = size[q.b] + 2, v = power * V;
        var s = { x: p.x + c * d, y: p.y + n * d, vx: c * v + p.vx, vy: n * v + p.vy, ax: 0, ay: 0, t: 0, used: power, burned: 0, via: (level.via || []).map(function () { return false; }), end: '', hit: -1, near: {}, news: [], left: false };
        feel(prep(level), s, level.sun); return s;
    }
    function speed(s) { return Math.sqrt(s.vx * s.vx + s.vy * s.vy); }
    /** One tick (kick, drift, kick). burn: the engine pushes forwards while there is fuel. Returns s.end: '' | 'home' | 'crash' | 'lost' | 'late'. */
    function step(level, s, burn) {
        if (s.end) return s.end;
        var i, q, k = prep(level), all = true, from = level.from;
        if (burn && level.burn && s.used < MAX_P) {
            var dv = Math.min(PUSH * DT, (MAX_P - s.used) * V), v = speed(s) || 1;
            s.vx += s.vx / v * dv; s.vy += s.vy / v * dv; s.used += dv / V; s.burned += dv / V;
        }
        s.vx += s.ax * DT / 2; s.vy += s.ay * DT / 2; s.x += s.vx * DT; s.y += s.vy * DT; s.t += DT;
        feel(k, s, level.sun); s.vx += s.ax * DT / 2; s.vy += s.ay * DT / 2;
        for (i = 0; i < s.via.length; i++) { if (s.via[i]) continue; var w = level.via[i]; if (k[w].d < k[w].photo) { s.via[i] = true; s.news.push({ kind: 'photo', i: w }); } else all = false; }
        for (i = 0; i < k.length; i++) {
            q = k[i]; if (i === from && q.d > q.r + 15) s.left = true;
            if (i === level.goal && all && q.d < q.ring && (i !== from || s.left)) { s.end = 'home'; s.hit = i; return s.end; }
            if (q.d < q.r + 0.5) { s.end = 'crash'; s.hit = i; return s.end; }
            if (!q.g || (i === from && !s.left)) continue;
            if (q.d < q.reach) {
                if (!s.near[i]) s.near[i] = { v: speed(s), a: Math.atan2(s.vy, s.vx), d: q.d, sun: level.sun ? 2 * SUN.g / Math.hypot(s.x - SUN.x, s.y - SUN.y) : 0 }; else if (q.d < s.near[i].d) s.near[i].d = q.d;
            } else if (s.near[i]) {
                var n = s.near[i], turn = (Math.atan2(s.vy, s.vx) - n.a) / RAD; turn = Math.abs(((turn + 540) % 360) - 180);
                // What the planet gave: the speed now, with the part the Sun took on the way put back.
                var out = Math.sqrt(Math.max(0, s.vx * s.vx + s.vy * s.vy + n.sun - (level.sun ? 2 * SUN.g / Math.hypot(s.x - SUN.x, s.y - SUN.y) : 0)));
                s.news.push({ kind: 'pass', i: i, gain: Math.round((out / n.v - 1) * 100), turn: Math.round(turn) }); s.near[i] = null;
            }
        }
        if (s.x < -FAR || s.x > W + FAR || s.y < -FAR || s.y > H + FAR) s.end = 'lost';
        else if (s.t > (level.T || 14)) s.end = 'late';
        return s.end;
    }
    /** A whole flight. burns: [[from, to], ...] in seconds. trace(s) sees every tick. */
    function fly(level, deg, power, burns, trace) {
        var s = launch(level, deg, power);
        while (!s.end) { var on = false; if (burns) for (var i = 0; i < burns.length; i++) if (s.t >= burns[i][0] && s.t < burns[i][1]) on = true; step(level, s, on); if (trace) trace(s); }
        return s;
    }

    /** par: the least fuel Chip's own search found (tools/games/orbit-launch-levels.mjs), with a little room around it. */
    function stars(level, used, helped) { var n = used <= level.par + 6 ? 3 : used <= level.par + 18 ? 2 : 1; return helped ? Math.min(n, 2) : n; }
    /** Points sent to Game9K, higher is better: later missions are worth more, less fuel is worth more, every new try costs a little. */
    function points(level, used, tries, helped) {
        var worth = 600 + 40 * (level.n || 0), save = Math.min(1, level.par / used), again = 1 - 0.03 * Math.min(10, Math.max(0, tries - 1));
        return Math.max(10, Math.round(worth * save * again * (helped ? 0.6 : 1)));
    }
    function snap(deg, power, level) { return { deg: ((Math.round(deg / STEP_DEG) * STEP_DEG) % 360 + 360) % 360, power: Math.max(MIN_P, Math.min((level && level.max) || MAX_P, Math.round(power))) }; } // level.max: a weak launch pad
    /** Days since 1970 in Vietnam: the flight of the day changes at midnight there. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }

    /** Saves (doc 100): how far the player ever got, and a save that is safe to use whatever was in it. */
    function reached(k) { var n = 0, b = (k && k.best) || {}; Object.keys(b).forEach(function (id) { n += b[id] && b[id].stars > 0 ? Math.min(3, b[id].stars | 0) : 0; }); return Math.max(n, Math.min(72, Math.max(0, (k && k.record) | 0))); }
    function check(k) {
        var o = { v: 1, best: {}, record: 0, plays: 0, day: null, now: null, pages: [] }, fine = function (q) { return q && q.used >= 1 && q.used <= 100 && q.stars >= 1 && q.stars <= 3; }; if (!k || typeof k !== 'object') return o;
        Object.keys(k.best || {}).slice(0, 40).forEach(function (id) { if (/^[a-z0-9]{1,20}$/.test(id) && fine(k.best[id])) o.best[id] = { used: Math.round(k.best[id].used), stars: k.best[id].stars | 0 }; });
        (Array.isArray(k.pages) ? k.pages : []).concat(Object.keys(o.best)).slice(0, 80).forEach(function (id) { if (typeof id === 'string' && /^[a-z0-9]{1,20}$/.test(id) && o.pages.indexOf(id) < 0) o.pages.push(id); }); // the logbook outlives a restart
        if (k.day && k.day.n > 0 && fine(k.day)) o.day = { n: k.day.n | 0, used: Math.round(k.day.used), stars: k.day.stars | 0 };
        if (k.now && k.now.n >= 0 && k.now.n < 24 && isFinite(k.now.deg) && isFinite(k.now.power)) o.now = { n: k.now.n | 0, deg: +k.now.deg, power: +k.now.power };
        o.plays = Math.max(0, k.plays | 0); o.record = reached({ best: o.best, record: k.record }); return o;
    }

    /** What "Unfinished games" says: the next mission and the stars in hand. Nothing before the first aim, or once all 24 are flown. */
    function label(k) { var o = check(k), ids = Object.keys(o.best), n = ids.length; return { level: Math.min(24, n + 1), score: ids.reduce(function (sum, id) { return sum + o.best[id].stars; }, 0), done: !o.now && (!n || n >= 24) }; }

    var api = { reached: reached, label: label, check: check, W: W, H: H, DT: DT, V: V, PUSH: PUSH, STEP_DEG: STEP_DEG, MIN_P: MIN_P, MAX_P: MAX_P, MASS_POW: MASS_POW, SIZE_POW: SIZE_POW, SUN: SUN, REAL: REAL, pull: pull, size: size, pos: pos, ring: ring, home: home, photo: photo, reach: reach, launch: launch, step: step, fly: fly, speed: speed, stars: stars, points: points, snap: snap, dayOf: dayOf };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OrbitCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
