/**
 * Luật của Chip tìm hiểu Thoát Vị (docs/nghiep-vu/120-chip-tim-hieu-thoat-vi.md). Chạy được trong Node.
 * MPA: áp lực đo trong đĩa L4–L5 của MỘT người tình nguyện (Wilke và cộng sự, Spine 1999; 24: 755–762).
 * Mọi số khác (nước, giờ, điểm) là số của trò chơi, không phải số đo.
 */
(function (root) {
    'use strict';
    var MPA = { lie: 0.10, lean: 0.30, sit: 0.46, stand: 0.50, walk: 0.59, hunch: 0.83, bend: 1.10, near: 1.10, far: 1.80, knees: 1.70, round: 2.30 };
    /** So với đứng thoải mái = 100. */
    function rel(pose) { return Math.round(MPA[pose] / MPA.stand * 100); }

    // Tình huống: who (nhân vật), at (nơi), h (giờ của trò chơi), kind: pose | lift | rest.
    var CASES = {
        bus: { who: 'na', at: 'street', h: 0.5, kind: 'pose', opts: ['stand', 'hunch', 'bend'] },
        write: { who: 'na', at: 'class', h: 2, kind: 'pose', opts: ['sit', 'hunch', 'bend'] },
        story: { who: 'na', at: 'class', h: 1, kind: 'pose', opts: ['lean', 'sit', 'hunch'] },
        lessons: { who: 'na', at: 'class', h: 3, kind: 'rest', cells: 8, breaks: 2 },
        recess: { who: 'na', at: 'street', h: 0.5, kind: 'pose', opts: ['walk', 'hunch', 'bend'] },
        comic: { who: 'na', at: 'night', h: 8, kind: 'pose', opts: ['lie', 'sit', 'hunch'], night: true },
        type: { who: 'minh', at: 'office', h: 2, kind: 'pose', opts: ['sit', 'hunch', 'bend'] },
        call: { who: 'minh', at: 'office', h: 1, kind: 'pose', opts: ['lean', 'sit', 'hunch'] },
        report: { who: 'minh', at: 'office', h: 4, kind: 'rest', cells: 11, breaks: 3 },
        water: { who: 'minh', at: 'office', h: 0.2, kind: 'lift' },
        film: { who: 'minh', at: 'home', h: 2, kind: 'pose', opts: ['lean', 'sit', 'hunch'] },
        late: { who: 'minh', at: 'night', h: 8, kind: 'pose', opts: ['lie', 'sit', 'hunch'], night: true },
        fruit: { who: 'tu', at: 'market', h: 0.2, kind: 'lift' },
        shop: { who: 'tu', at: 'market', h: 1.5, kind: 'pose', opts: ['sit', 'stand', 'bend'] },
        greens: { who: 'tu', at: 'market', h: 1.5, kind: 'pose', opts: ['sit', 'hunch', 'bend'] },
        nap: { who: 'tu', at: 'home', h: 1, kind: 'pose', opts: ['lie', 'lean', 'hunch'] },
        drive: { who: 'tu', at: 'street', h: 3, kind: 'rest', cells: 8, breaks: 2 },
        rice: { who: 'tu', at: 'market', h: 0.2, kind: 'lift' },
        tired: { who: 'tu', at: 'night', h: 8, kind: 'pose', opts: ['lie', 'lean', 'hunch'], night: true },
        books: { who: 'lan', at: 'home', h: 0.2, kind: 'lift' },
        pack: { who: 'lan', at: 'home', h: 2, kind: 'pose', opts: ['stand', 'hunch', 'bend'] },
        pots: { who: 'lan', at: 'street', h: 0.2, kind: 'lift' },
        pause: { who: 'lan', at: 'home', h: 1, kind: 'pose', opts: ['lie', 'stand', 'hunch'] },
        plug: { who: 'lan', at: 'home', h: 0.5, kind: 'pose', opts: ['sit', 'hunch', 'bend'] },
        dinner: { who: 'lan', at: 'home', h: 1, kind: 'pose', opts: ['lean', 'sit', 'hunch'] },
        moved: { who: 'lan', at: 'night', h: 8, kind: 'pose', opts: ['lie', 'lean', 'hunch'], night: true },
    };
    var DAYS = [
        ['bus', 'write', 'story', 'lessons', 'recess', 'comic'],
        ['type', 'call', 'water', 'report', 'film', 'late'],
        ['fruit', 'shop', 'greens', 'nap', 'rice', 'drive', 'tired'],
        ['books', 'pack', 'pots', 'pause', 'plug', 'dinner', 'moved'],
    ];
    var LONG = 4; // ngày thứ năm: mười việc, cả nước cùng một ngày
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    function longDay(n) {
        var pool = Object.keys(CASES).filter(function (k) { return !CASES[k].night; }), nights = Object.keys(CASES).filter(function (k) { return CASES[k].night; }), x = (n * 2654435761) >>> 0 || 1, out = [];
        function next(m) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % m; }
        while (out.length < 9) out.push(pool.splice(next(pool.length), 1)[0]);
        return out.concat(nights[next(nights.length)]);
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function create(day, seed) { return { day: day, seed: seed || 0, list: day === LONG ? longDay(seed || 0) : DAYS[day].slice(), i: 0, water: 100, score: 0, log: [] }; }
    function now(s) { return s.i < s.list.length ? CASES[s.list[s.i]] : null; }
    /** Mức nước đĩa đệm tiến dần tới khi giữ một áp lực: nằm thì đầy lại, càng nặng càng vơi. */
    function settle(mpa) { return mpa <= 0.12 ? 100 : clamp(130 - 75 * Math.sqrt(mpa / MPA.stand), 0, 100); }
    function soak(water, mpa, hours) { return water + (settle(mpa) - water) * (1 - Math.exp(-0.25 * hours)); }
    /** Đoạn ngồi liền dài nhất khi đứng dậy ở các ô `at`. */
    function longest(cells, at) { var run = 0, top = 0; for (var i = 0; i < cells; i++) { run = at.indexOf(i) >= 0 ? 0 : run + 1; top = Math.max(top, run); } return top; }
    function ideal(c) { return Math.ceil((c.cells - c.breaks) / (c.breaks + 1)); }

    /**
     * Chọn xong một việc. input: tên tư thế | { knees: 0..1, near: 0..1 } | [các ô đứng dậy].
     * Trả { ease 0..100, wet 0..50, pts, mpa, water, worst } hoặc null khi input sai.
     */
    function weigh(c, water, input) {
        var ease, mpa, after;
        if (c.kind === 'pose') {
            if (c.opts.indexOf(input) < 0) return null;
            var all = c.opts.map(function (o) { return MPA[o]; }), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
            mpa = MPA[input]; ease = (hi - mpa) / (hi - lo); after = soak(water, mpa, c.h);
        } else if (c.kind === 'lift') {
            if (!input || !(input.knees >= 0 && input.knees <= 1 && input.near >= 0 && input.near <= 1)) return null;
            var up = MPA.round + (MPA.knees - MPA.round) * input.knees, carry = MPA.far + (MPA.near - MPA.far) * input.near;
            mpa = Math.max(up, carry); ease = (input.knees + input.near) / 2; after = soak(water, (up + carry) / 2, c.h);
        } else {
            if (!Array.isArray(input) || input.length > c.breaks || input.some(function (v, i) { return !(v >= 0 && v < c.cells && v % 1 === 0) || input.indexOf(v) !== i; })) return null;
            var run = longest(c.cells, input), best = ideal(c); mpa = MPA.sit; ease = 1 - (run - best) / (c.cells - best); after = soak(water, mpa, c.h * (0.4 + 0.6 * run / c.cells));
        }
        ease = Math.round(clamp(ease, 0, 1) * 100);
        var wet = Math.round(clamp(after, 0, 100) / 2);
        return { ease: ease, wet: wet, pts: ease + wet, mpa: mpa, water: after, worst: ease < 35 };
    }
    function play(s, input) {
        var c = now(s), r = c && weigh(c, s.water, input); if (!r) return null;
        s.water = r.water; s.score += r.pts; s.log.push(r.ease); s.i++; return r;
    }
    function bestInput(c) {
        if (c.kind === 'pose') return c.opts.slice().sort(function (a, b) { return MPA[a] - MPA[b]; })[0];
        if (c.kind === 'lift') return { knees: 1, near: 1 };
        var at = [], step = ideal(c) + 1; for (var i = 0; i < c.breaks; i++) at.push(Math.min(c.cells - 1, step * (i + 1) - 1)); return at;
    }
    /** Điểm cao nhất có thể của một ngày: ít áp lực hơn luôn giữ nhiều nước hơn nên chọn tốt nhất từng việc là tốt nhất cả ngày. */
    function top(day, seed) { var s = create(day, seed); while (now(s)) play(s, bestInput(now(s))); return s.score; }
    function stars(score, max) { var k = score / max; return k >= 0.88 ? 3 : k >= 0.68 ? 2 : k >= 0.45 ? 1 : 0; }

    // ─── Bản lưu ─────────────────────────────────────────────────────────────
    function whole(v, max) { return typeof v === 'number' && v >= 0 && v <= max && v % 1 === 0 ? v : 0; }
    function read(o) {
        var k = { v: 1, stars: [0, 0, 0, 0, 0], best: [0, 0, 0, 0, 0], done: [0, 0, 0, 0, 0], met: {}, plays: 0 }; if (!o || typeof o !== 'object') return k;
        for (var i = 0; i < 5; i++) { k.stars[i] = whole((o.stars || [])[i], 3); k.best[i] = whole((o.best || [])[i], 5000); k.done[i] = whole((o.done || [])[i], 1); }
        if (o.met && typeof o.met === 'object') Object.keys(o.met).slice(0, 60).forEach(function (id) { if (/^[a-z0-9-]{1,40}$/.test(id)) k.met[id] = 1; });
        k.plays = whole(o.plays, 1e9); return k;
    }
    /** Ngày nên chơi tiếp: ngày đầu tiên chưa xong. */
    function next(k) { for (var i = 0; i < 5; i++) if (!k.done[i]) return i; return LONG; }
    function open(k, day) { return day === 0 || !!k.done[day - 1]; }
    function reached(o) { var k = read(o); return k.done.reduce(function (a, b) { return a + b; }, 0) * 100 + k.stars.reduce(function (a, b) { return a + b; }, 0) + Object.keys(k.met).length; }
    /** Dòng "Đang chơi dở": chưa xong ngày nào, hoặc xong cả năm ngày, thì không có gì để chơi tiếp. */
    function label(o) { var k = read(o), n = k.done.reduce(function (a, b) { return a + b; }, 0); return { level: next(k) + 1, score: k.best.reduce(function (a, b) { return Math.max(a, b); }, 0), done: n === 0 || n === 5 }; }
    /** Chơi lại từ đầu: giữ kỷ lục. */
    function again(o) { var k = read(null), was = read(o); k.best = was.best; return k; }

    var api = { MPA: MPA, rel: rel, CASES: CASES, DAYS: DAYS, LONG: LONG, dayOf: dayOf, longDay: longDay, create: create, now: now, settle: settle, soak: soak, longest: longest, ideal: ideal, weigh: weigh, play: play, bestInput: bestInput, top: top, stars: stars, read: read, next: next, open: open, reached: reached, label: label, again: again };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SpineCore = api;
})(this);
