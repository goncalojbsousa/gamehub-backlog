/**
 * Chip Tô Màu Giữ Bóng · shapes, sunlight, tones, score (docs/nghiep-vu/137-g-chip-to-mau-giu-bong.md).
 * Game9K's own code; only the idea "change the colour, keep the light and dark" comes from the owner's Prism Hair app.
 * Runs in the page and in Node: no network, no clock.
 *
 * World: x to the right, y away along the ground, z up. A plate is a flat piece { at: [[x, y, z]], n: outward normal }.
 * A plate keeps its TONE (0 dark … 4 bright), never a colour, so another colour can be picked at any time.
 */
(function (root) {
    'use strict';
    var TONES = 5, NEAR = 0.65, FAR = 1.65, RIM = 0.9, LONG = 1.22, HIGH = 0.98;

    function unit(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    /** Newell's normal: also right for a piece that is not perfectly flat. */
    function normal(at) {
        var n = [0, 0, 0];
        at.forEach(function (p, i) { var q = at[(i + 1) % at.length]; n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]); });
        return unit(n);
    }
    function plate(at, away) { var n = normal(at); return { at: at, n: dot(n, away) < 0 ? [-n[0], -n[1], -n[2]] : n }; }

    // ─── The sea turtle's shell: 5 plates along the back, 4 on each side ───
    function dome(p) { return [p[0], p[1] * LONG, HIGH * Math.sqrt(Math.max(0, 1 - p[0] * p[0] - p[1] * p[1])) - 0.25]; }
    function rim(deg) { var a = deg * Math.PI / 180; return [RIM * Math.cos(a), RIM * Math.sin(a)]; }
    function mirror(p) { return [-p[0], p[1]]; }
    function turtle() {
        var seam = [60, 28, -2, -31, -60], y = [0.52, 0.18, -0.2, -0.54], w = 0.19, mid = [rim(60), [0.34, 0.35], [0.36, -0.01], [0.33, -0.37], rim(-60)], plates = [], i;
        function back(ring) { return ring.concat(ring.map(mirror).reverse()); }
        plates.push(back([rim(90), rim(75), mid[0], [w, y[0]]]).filter(function (p, k, all) { return k !== all.length - 1; }));
        for (i = 1; i < 4; i++) plates.push(back([[w, y[i - 1]], mid[i], [w, y[i]]]));
        plates.push(back([[w, y[3]], mid[4], rim(-75), rim(-90)]).filter(function (p, k) { return k !== 4; }));
        [1, -1].forEach(function (side) {
            for (i = 0; i < 4; i++) {
                var out = rim((seam[i] + seam[i + 1]) / 2), ring = [mid[i], [w, y[i]], mid[i + 1]];
                if (i < 3) ring.push(rim(seam[i + 1]));
                ring.push(out);
                if (i > 0) ring.push(rim(seam[i]));
                plates.push(side > 0 ? ring : ring.map(mirror));
            }
        });
        return plates.map(function (ring) { return plate(ring.map(dome), [0, 0, 1]); });
    }
    /** The practice crate: the three sides one can see. */
    function crate() {
        var s = 0.72, h = 1.25;
        return [
            plate([[-s, -s, h], [s, -s, h], [s, s, h], [-s, s, h]], [0, 0, 1]),
            plate([[-s, -s, 0], [s, -s, 0], [s, -s, h], [-s, -s, h]], [0, -1, 0]),
            plate([[s, -s, 0], [s, s, 0], [s, s, h], [s, -s, h]], [1, 0, 0]),
        ];
    }
    var SHAPES = { turtle: turtle(), crate: crate() };

    // ─── Light ───
    /** Towards the sun. turn: 0 = to the right, 90 = straight away from the player. */
    function sunAt(turn, up) { var a = turn * Math.PI / 180, e = up * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; }
    /** Lambert's cosine law, spread over the tones: 0 … 4, not rounded. A side turned away gets 0. */
    function light(n, sun) { return Math.max(0, dot(n, sun)) * (TONES - 1); }
    function lights(shape, sun) { return SHAPES[shape].map(function (p) { return light(p.n, sun); }); }
    /** The suns a round may have: in the upper half of the picture, every tone on the shell at least once. */
    var SUNS = (function () {
        var out = [];
        for (var turn = 0; turn <= 180; turn += 12) for (var up = 30; up <= 42; up += 6) {
            var seen = {}; lights('turtle', sunAt(turn, up)).forEach(function (c) { seen[Math.round(c)] = 1; });
            if (Object.keys(seen).length === TONES) out.push([turn, up]);
        }
        return out;
    })();
    /** r in [0, 1) picks the sun; `last` is not picked twice in a row. It chooses the puzzle, never a reward. */
    function pickSun(r, last) { var list = SUNS.filter(function (s) { return !last || s[0] !== last[0]; }); return list[Math.floor(r * list.length)]; }

    // ─── Score ───
    var EDGES = {};
    Object.keys(SHAPES).forEach(function (k) {
        var list = SHAPES[k], out = [];
        for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
            var same = list[i].at.filter(function (p) { return list[j].at.some(function (q) { return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-6; }); }).length;
            if (same >= 2) out.push([i, j]);
        }
        EDGES[k] = out;
    });
    /** 0: right. 1 or -1: should be brighter or darker. On the border of two tones both are right. */
    function verdict(tone, c) { return Math.abs(tone - c) <= NEAR ? 0 : c > tone ? 1 : -1; }
    /**
     * Out of 1000, higher is better. 750 for the plates (right 10 parts, one tone off 4), 250 for neighbours:
     * the share of pairs whose light clearly differs and where the brighter one was painted brighter.
     */
    function score(shape, sun, tones) {
        var c = lights(shape, sun), parts = 0, right = 0, pairs = 0, kept = 0;
        c.forEach(function (x, i) { var d = Math.abs(tones[i] - x); if (d <= NEAR) { right++; parts += 10; } else if (d <= FAR) parts += 4; });
        EDGES[shape].forEach(function (e) { var d = c[e[0]] - c[e[1]]; if (Math.abs(d) <= 1) return; pairs++; if ((tones[e[0]] - tones[e[1]]) * d > 0) kept++; });
        return { score: Math.round(750 * parts / (10 * c.length) + (pairs ? 250 * kept / pairs : 250)), right: right, of: c.length };
    }

    // ─── Colour: five steps of lightness (OKLab), the hue stays ───
    /** hue in degrees, chroma at most; a tone that a screen cannot show loses chroma, not lightness. */
    var HUES = [[28, 0.17], [58, 0.15], [92, 0.14], [150, 0.14], [205, 0.11], [262, 0.15], [350, 0.15]], STEPS = [0.34, 0.49, 0.64, 0.79, 0.93];
    function linear(L, C, h) {
        var a = C * Math.cos(h), b = C * Math.sin(h), l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
        return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    }
    function rgb(L, C, deg) {
        var h = deg * Math.PI / 180, v = linear(L, C, h);
        while (C > 0 && (Math.min.apply(0, v) < -0.0005 || Math.max.apply(0, v) > 1.0005)) { C = Math.max(0, C - 0.004); v = linear(L, C, h); }
        return v.map(function (x) { x = Math.min(1, Math.max(0, x)); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); });
    }
    function tone(hue, t) { return rgb(STEPS[t], HUES[hue][1], HUES[hue][0]); }

    /** What a save may bring in: anything odd becomes the start value. */
    function tidy(s) {
        s = s && typeof s === 'object' ? s : {};
        function whole(x, max) { return typeof x === 'number' && x >= 0 && x <= max && Math.floor(x) === x ? x : 0; }
        return { v: 1, hue: s.hue === undefined ? 3 : Math.min(HUES.length - 1, whole(s.hue, 99)), best: whole(s.best, 1000), plays: whole(s.plays, 1e6), taught: s.taught === true };
    }

    root.GlossCore = { TONES: TONES, SHAPES: SHAPES, EDGES: EDGES, SUNS: SUNS, HUES: HUES, STEPS: STEPS, unit: unit, dot: dot, sunAt: sunAt, light: light, lights: lights, pickSun: pickSun, verdict: verdict, score: score, rgb: rgb, tone: tone, tidy: tidy };
    if (typeof module !== 'undefined') module.exports = root.GlossCore;
})(typeof window === 'undefined' ? {} : window);
