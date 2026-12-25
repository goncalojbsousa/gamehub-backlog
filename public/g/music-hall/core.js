/** Chip Hoà Nhạc · rules: reading a tune, which string a note falls on, judging a tap, points (docs/nghiep-vu/107-chip-hoa-nhac.md). No page, no clock, no sound: tested in node. */
(function (root) {
    'use strict';
    var NAMES = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, BAR = 2;
    /** any: a tap anywhere counts. grid: the shortest step a player is asked for, in beats. full, near: seconds either side. cap: most points. */
    var LEVELS = [
        { id: 'easy', any: true, grid: 1, speed: 0.88, full: 0.13, near: 0.26, cap: 600, ahead: 2.3 },
        { id: 'normal', any: false, grid: 0.5, speed: 0.94, full: 0.085, near: 0.18, cap: 800, ahead: 2 },
        { id: 'hard', any: false, grid: 0.25, speed: 1.08, full: 0.055, near: 0.125, cap: 1000, ahead: 1.6, twins: true },
    ];
    var SUSTAIN = { flute: 1, gourd: 1 };

    function midi(name) { var m = /^([a-g])(\d)$/.exec(name); if (!m) throw new Error('note ' + name); return 12 * (+m[2] + 1) + NAMES[m[1]]; }
    /** "c5 (d5 e5:.25) r:1" → { notes: [{ b, d, seg: [[midi, beats]…] }], beats } */
    function parse(text) {
        var at = 0, notes = [], open = null;
        text.replace(/([()|])/g, ' $1 ').split(/\s+/).forEach(function (w) {
            if (!w || w === '|') return;
            if (w === '(') { open = { b: at, d: 0, seg: [] }; return; }
            if (w === ')') { notes.push(open); open = null; return; }
            var p = w.split(':'), d = p.length > 1 ? +p[1] : 0.5; if (!(d > 0)) throw new Error('length ' + w);
            if (p[0] !== 'r') { var s = [midi(p[0]), d]; if (open) { open.seg.push(s); open.d += d; } else notes.push({ b: at, d: d, seg: [s] }); }
            at += d;
        });
        if (open) throw new Error('slur left open');
        return { notes: notes, beats: at };
    }

    /**
     * Low notes left, high notes right, always the same string for the same pitch within a tune. Of every way to do that,
     * the one where neighbouring notes that differ share a string least often, then the evenest.
     */
    function strings(list, n) {
        var pitches = list.filter(function (p, i) { return list.indexOf(p) === i; }).sort(function (a, b) { return a - b; }), k = pitches.length, map = {}, best = null;
        if (k <= n) { pitches.forEach(function (p, i) { map[p] = k < 2 ? 0 : Math.round(i * (n - 1) / (k - 1)); }); return map; }
        function cost(cuts) {
            var lane = {}, use = [], c = 0, i, l = 0; for (i = 0; i < n; i++) use.push(0);
            for (i = 0; i < k; i++) { while (l < cuts.length && i >= cuts[l]) l++; lane[pitches[i]] = l; }
            list.forEach(function (p, j) { use[lane[p]]++; if (j && list[j - 1] !== p && lane[list[j - 1]] === lane[p]) c += 1; });
            var even = use.reduce(function (s, u) { return s + Math.abs(u / list.length - 1 / n); }, 0); return { c: c + even * list.length * 0.12, lane: lane };
        }
        (function pick(cuts, from) { if (cuts.length === n - 1) { var r = cost(cuts); if (!best || r.c < best.c - 1e-9) best = r; return; } for (var i = from; i <= k - (n - 1 - cuts.length); i++) pick(cuts.concat(i), i + 1); })([], 1);
        return best.lane;
    }

    /** One root for every bar, chosen so that the tune sits well over an open fifth. */
    function roots(notes, beats) {
        var bars = Math.ceil(beats / BAR), out = [], last = null, tail = notes[notes.length - 1], home = tail.seg[tail.seg.length - 1][0] % 12, set = [0, 5, 7, 9, 2].map(function (x) { return (home + x) % 12; });
        for (var i = 0; i < bars; i++) {
            var sum = {}; notes.forEach(function (n) { var b = n.b; n.seg.forEach(function (s) { var in_ = Math.min(b + s[1], (i + 1) * BAR) - Math.max(b, i * BAR); if (in_ > 0) sum[s[0] % 12] = (sum[s[0] % 12] || 0) + in_ * (b % 1 === 0 ? 1.3 : 1); b += s[1]; }); });
            var pick = last === null ? home : last, top = -1e9;
            if (Object.keys(sum).length) set.forEach(function (r, j) { var v = -0.12 * j; Object.keys(sum).forEach(function (p) { var k = (p - r + 12) % 12; v += sum[p] * (k === 0 ? 1 : k === 7 ? 0.9 : k === 4 || k === 3 ? 0.6 : k === 9 || k === 10 ? 0.1 : -0.5); }); if (i === bars - 1 && r === home) v += 3; if (v > top) { top = v; pick = r; } });
            out.push(pick); last = pick;
        }
        return out;
    }

    /** Everything one round needs: notes for the player, tune notes the band plays, and the bars. Times in seconds from the first beat. */
    function chart(stage, level, lanesWanted) {
        var L = LEVELS[level], spb = 60 / (stage.bpm * L.speed), key = stage.key || 0, at = 0, tune = [], lanes = stage.inst === 'drum' ? 2 : lanesWanted || stage.lanes, breaks = [];
        stage.parts.forEach(function (p) { var r = parse(p[1]); r.notes.forEach(function (n) { tune.push({ b: n.b + at, d: n.d, who: p[0], seg: n.seg.map(function (s) { return [s[0] + key, s[1]]; }) }); }); breaks.push({ b: at, who: p[0] }); at += r.beats; });
        var own = stage.id === 'band' ? function () { return true; } : function (n) { return n.who === stage.inst; }, notes = [], band = [];
        function put(n, lane, midi) { notes.push({ t: n.b * spb, d: n.d * spb, b: n.b, lane: lane, who: n.who, midi: midi === undefined ? n.seg[0][0] : midi, seg: n.seg.map(function (s) { return [s[0], s[1] * spb]; }), hold: !L.any && !!stage.hold && !!SUSTAIN[n.who] && n.d >= 1, glide: n.seg.length > 1 }); }
        if (stage.inst === 'drum') {
            for (var bar = 0; bar * BAR < at; bar++) stage.drums[bar % stage.drums.length].split('').forEach(function (c, i) {
                var b = bar * BAR + i / 4; if (c === '.' || b % L.grid) return; var n = { b: b, d: 0.5, who: 'drum', seg: [[0, 0.5]] };
                if (c === 'B' && !L.twins) c = 'H'; if (c !== 'H') put(n, 0, 0); if (c !== 'L') put(n, 1, 1);
            });
            band = tune;
        } else {
            var mine = tune.filter(own), map = strings(mine.map(function (n) { return n.seg[0][0]; }), lanes), quarter = -9;
            tune.forEach(function (n) {
                // Off the grid, or right on the heels of the note before: the band plays it.
                if (!own(n) || n.b % L.grid || L.grid < 0.5 && n.b - quarter < 0.25 - 1e-9) { band.push(n); return; }
                quarter = n.b; var lane = map[n.seg[0][0]]; put(n, lane);
                // Hard, struck bamboo: two sticks on the last beat of a phrase.
                if (L.twins && n.who === 'trung' && n.b % 4 === 0 && n.b >= at / 2) { var other = lane > 0 ? 0 : lanes - 1; put(n, other, other > lane ? n.seg[0][0] + 12 : n.seg[0][0] - 12); }
            });
        }
        // Another note on the string of a held one cannot be reached: let go in time.
        notes.forEach(function (n) { if (n.hold) notes.forEach(function (o) { if (o.lane === n.lane && o.t > n.t && o.t < n.t + n.d + 0.12) n.d = Math.max(0.2, o.t - n.t - 0.12); }); });
        notes.sort(function (a, b) { return a.t - b.t || a.lane - b.lane; }); notes.forEach(function (n, i) { n.i = i; });
        return { notes: notes, band: band.map(function (n) { return { t: n.b * spb, who: n.who, seg: n.seg.map(function (s) { return [s[0], s[1] * spb]; }) }; }), beats: at, spb: spb, lanes: lanes, end: at * spb + 0.6, roots: roots(tune, at), breaks: breaks.map(function (x) { return { t: x.b * spb, who: x.who }; }), ahead: L.ahead };
    }

    // ─── A round ───
    function create(chart, level) { return { ch: chart, L: LEVELS[level], level: level, st: chart.notes.map(function () { return 0; }), at: 0, sum: 0, run: 0, best: 0, full: 0, near: 0, miss: 0, early: 0, late: 0, wrong: 0, stray: 0, short: 0, held: {}, off: 0, hits: 0, side: [[0, 0], [0, 0]] }; }
    function side(g, n) { return n.lane < g.ch.lanes / 2 ? 0 : 1; }
    /** `by`: which finger or key. Only the one that holds a long note can let it go.
     *  A finger or key on string `lane` at `t`. → { note, grade: 'full'|'near', off } or { wrong: true } or null (nothing was near). */
    function press(g, lane, t, by) {
        var notes = g.ch.notes, pick = null, near = g.L.near, other = false;
        for (var i = g.at; i < notes.length; i++) {
            var n = notes[i]; if (n.t - t > near) break; if (g.st[i] || Math.abs(n.t - t) > near) continue;
            if (!g.L.any && n.lane !== lane) { other = true; continue; }
            if (!pick || Math.abs(n.t - t) < Math.abs(pick.t - t) - 0.04) pick = n;
        }
        if (!pick) { if (other) g.wrong++; g.stray++; return other ? { wrong: true } : null; }
        var off = t - pick.t, full = Math.abs(off) <= g.L.full, worth = full ? 1 : 0.6; g.st[pick.i] = pick.hold ? 2 : 1;
        if (pick.hold) { if (g.held[pick.lane]) g.st[g.held[pick.lane].n.i] = 1; g.held[pick.lane] = { n: pick, worth: worth, by: by }; } // the note before on this string is over
        g.sum += worth; g[full ? 'full' : 'near']++; if (!full) g[off < 0 ? 'early' : 'late']++; g.off += off; g.hits++; g.run++; g.best = Math.max(g.best, g.run); g.side[side(g, pick)][0]++; g.side[side(g, pick)][1]++;
        return { note: pick, grade: full ? 'full' : 'near', off: off };
    }
    /** The finger leaves the string. Letting go of a long note well before its end keeps most of its worth. */
    function release(g, lane, t, by) {
        var h = g.held[lane]; if (!h || h.by !== by) return null; delete g.held[lane]; g.st[h.n.i] = 1; var left = h.n.t + h.n.d - t;
        if (left > Math.max(0.2, h.n.d * 0.35)) { g.sum -= h.worth * 0.4; g.short++; return { note: h.n, early: true }; } return { note: h.n, early: false };
    }
    /** Moves on to `t`: → notes that went by and long notes that were held to the end. */
    function tick(g, t) {
        var out = { missed: [], done: [] };
        Object.keys(g.held).forEach(function (l) { var h = g.held[l]; if (t >= h.n.t + h.n.d) { delete g.held[l]; g.st[h.n.i] = 1; out.done.push(h.n); } });
        for (var i = g.at; i < g.ch.notes.length && g.ch.notes[i].t + g.L.near < t; i++) if (!g.st[i]) { g.st[i] = 3; g.miss++; g.run = 0; g.side[side(g, g.ch.notes[i])][1]++; out.missed.push(g.ch.notes[i]); }
        while (g.at < g.ch.notes.length && g.st[g.at] && g.st[g.at] !== 2) g.at++;
        return out;
    }
    /** 0 to 1. Drumming on every string at once does not pay: taps that hit nothing take a little back. */
    function accuracy(g) { var n = g.ch.notes.length; return n ? Math.max(0, Math.min(1, (g.sum - 0.3 * Math.max(0, g.stray - n * 0.05)) / n)) : 0; }
    function score(g) { return Math.round(g.L.cap * (0.88 * accuracy(g) + 0.12 * g.best / Math.max(1, g.ch.notes.length))); }
    function stars(g) { var a = accuracy(g); return a >= 0.86 ? 3 : a >= 0.62 ? 2 : a >= 0.3 ? 1 : 0; }
    /** What to think about next time: the slip that came up most, or '' when there is nothing much to say. */
    function advice(g) {
        var n = g.ch.notes.length, near = g.early + g.late, list = [['strings', g.wrong / n], ['hold', g.short * 2 / n], ['early', near > 5 && g.early > g.late * 2 ? g.early * 0.7 / n : 0], ['late', near > 5 && g.late > g.early * 2 ? g.late * 0.7 / n : 0], ['listen', g.miss * 0.6 / n]];
        list.sort(function (a, b) { return b[1] - a[1]; }); return list[0][1] >= 0.1 ? list[0][0] : '';
    }
    /** Seconds between a click leaving the game and the tap that answers it: the middle one of the taps, without the strays. null when they do not agree. */
    function lagOf(taps) {
        var s = taps.filter(function (x) { return x > -0.15 && x < 0.5; }).sort(function (a, b) { return a - b; }); if (s.length < 5) return null;
        var mid = s[s.length >> 1], ok = s.filter(function (x) { return Math.abs(x - mid) < 0.07; }); if (ok.length < 5) return null;
        return Math.max(0, Math.min(0.4, Math.round(ok[ok.length >> 1] * 100) / 100));
    }

    // ─── What is kept on this device, in one small object ───
    function fresh() { return { v: 1, best: {}, stars: {}, level: 1, plays: 0, met: [] }; }
    function load(raw, ids) {
        var k = fresh(); if (!raw || typeof raw !== 'object') return k;
        ids.forEach(function (id) { [0, 1, 2].forEach(function (l) { var key = id + l, b = raw.best && raw.best[key], s = raw.stars && raw.stars[key]; if (b > 0 && b <= LEVELS[l].cap) k.best[key] = Math.round(b); if (s >= 0 && s <= 3) k.stars[key] = s | 0; }); });
        if (raw.level === 0 || raw.level === 1 || raw.level === 2) k.level = raw.level; k.plays = Math.max(0, raw.plays | 0);
        if (Array.isArray(raw.met)) k.met = raw.met.filter(function (x) { return typeof x === 'string' && /^[a-z-]{1,40}$/.test(x); }).slice(0, 60); return k;
    }
    /** How far a player has come, for G9K.save: only ever grows. */
    function reached(raw) { var n = 0, best = raw && raw.best; if (best && typeof best === 'object') Object.keys(best).forEach(function (k) { if (best[k] > 0 && best[k] <= 1000) n += Math.floor(best[k]); }); return n + (raw && Array.isArray(raw.met) ? Math.min(60, raw.met.length) : 0); }
    /** What "Unfinished games" says: the next song and the stars. A song is never kept half way, so there is nothing to set aside. */
    function label(raw, ids) { var k = load(raw, ids), n = ids.filter(function (id) { return played(k, id); }).length; return { level: Math.min(ids.length, n + 1), score: ids.reduce(function (sum, id) { return sum + starsOf(k, id); }, 0), done: !n || n === ids.length }; }
    /** The delay of the sound belongs to a device and its headphones, so it is kept apart from the save. null when it makes no sense. */
    function lagFrom(x) { return typeof x === 'number' && x >= 0 && x <= 0.4 ? x : null; }
    function played(k, id) { return [0, 1, 2].some(function (l) { return k.stars[id + l] !== undefined; }); }
    function starsOf(k, id) { return Math.max(0, k.stars[id + 0] || 0, k.stars[id + 1] || 0, k.stars[id + 2] || 0); }

    var api = { LEVELS: LEVELS, BAR: BAR, SUSTAIN: SUSTAIN, midi: midi, parse: parse, strings: strings, roots: roots, chart: chart, create: create, press: press, release: release, tick: tick, accuracy: accuracy, score: score, stars: stars, advice: advice, lagOf: lagOf, fresh: fresh, load: load, reached: reached, label: label, lagFrom: lagFrom, played: played, starsOf: starsOf };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HallCore = api;
})(typeof self !== 'undefined' ? self : this);
