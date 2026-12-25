/**
 * Phòng màu của Chip · màu, đề, điểm, mã thách, bản lưu (docs/nghiep-vu/133-phong-mau-cua-chip.md). Mã của Game9K. Chạy trong trang và trong Node.
 *
 * Một "công thức" là ba số 0..5. Phòng đèn: mức của đèn đỏ, lục, lam. Phòng mực: số giọt lơ, sen, vàng.
 * Màu bên trong là ánh sáng tuyến tính [r, g, b] 0..1. Sai khác đo bằng ΔEOK (W3C CSS Color 4): đường thẳng nối hai màu trong Oklab.
 */
(function (root) {
    'use strict';
    var MAX = 5, TRIES = 6, COUNT = 8, NEAR = 0.05, FAR = 0.5, SEEDS = 1 << 25, SEEN = 40, NOTES = ['three-cones', 'red-green-yellow', 'ink-takes-away', 'prism-spread', 'rainbow-continuous', 'color-distance'];
    var PARTS = ['light', 'ink'];
    /** Phần ánh sáng đỏ, lục, lam còn lại sau một giọt lơ, sen, vàng. Số do Game9K đặt, không phải số đo của mực thật. */
    var INK = [[0.42, 0.88, 0.95], [0.90, 0.45, 0.80], [0.98, 0.93, 0.36]];

    // ─── Màu ───
    function linear(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    function encode(c) { c = Math.max(0, Math.min(1, c)); return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
    function mix(part, v) {
        if (part === 'light') return v.map(function (n) { return linear(n / MAX); });
        return [0, 1, 2].map(function (ch) { return INK.reduce(function (t, k, i) { return t * Math.pow(k[ch], v[i]); }, 1); });
    }
    function rgb(part, v) { return mix(part, v).map(function (c) { return Math.round(255 * encode(c)); }); }
    function css(part, v) { return 'rgb(' + rgb(part, v).join(',') + ')'; }
    function oklab(c) {
        var l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]), m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]), s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
        return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
    }
    function apart(part, a, b) { var p = oklab(mix(part, a)), q = oklab(mix(part, b)); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
    /** 0..100, làm tròn xuống: chỉ khi thật sự đạt mới hiện từ 90 trở lên. */
    function match(d) { return Math.max(0, Math.floor(100 * (1 - d / FAR) + 1e-9)); }

    // ─── Đề ───
    function random(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    var POOL = {}; PARTS.forEach(function (part) {
        POOL[part] = []; for (var a = 0; a <= MAX; a++) for (var b = 0; b <= MAX; b++) for (var c = 0; c <= MAX; c++) {
            var v = [a, b, c], L = oklab(mix(part, v))[0]; if (L > 0.42 && a + b + c > 1 && apart(part, v, [0, 0, 0]) > 0.12) POOL[part].push(v);
        }
    });
    function used(v) { return v.filter(function (n) { return n > 0; }).length; }
    /** Bốn màu mỗi phòng, dễ trước: một thành phần, hai thành phần, rồi tự do. Không màu nào gần giống màu đã ra trong cùng phòng. */
    function targets(seed) {
        var r = random(seed), out = [];
        PARTS.forEach(function (part) {
            var mine = []; [1, 2, 0, 3].forEach(function (want) {
                var list = POOL[part].filter(function (v) { return (want ? used(v) === want : used(v) > 1) && mine.every(function (m) { return apart(part, m, v) > 0.15; }); }), v = list[Math.floor(r() * list.length)]; mine.push(v); out.push({ part: part, mix: v });
            });
        }); return out;
    }
    /** Ngày tính theo giờ Việt Nam để cả nhà gặp cùng đề. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }

    // ─── Điểm: cao hơn là tốt hơn, tối đa 100 mỗi màu ───
    function points(tries, first) { return (tries ? 60 - 10 * (tries - 1) : 0) + Math.round(40 * Math.max(0, 1 - first / FAR)); }

    // ─── Lượt chơi ───
    /** replay: đã gặp đề này rồi, nên lượt này không gửi điểm. */
    function create(mode, seed, rival, replay) { return { mode: mode, seed: seed, rival: rival || 0, replay: replay === true, list: targets(seed), i: 0, log: [], pours: [], marks: [], sum: 0, done: false }; }
    function valid(v) { return Array.isArray(v) && v.length === 3 && v.every(function (n) { return Number.isInteger(n) && n >= 0 && n <= MAX; }); }
    function target(g) { return g.list[g.i]; }
    /** Màu này đã xong (đúng, hoặc hết sáu lần) mà chưa sang màu kế. */
    function closed(g) { return g.marks.length > g.i; }
    function pour(g, v) {
        if (g.done || closed(g) || !valid(v)) return null;
        var t = target(g), d = apart(t.part, v, t.mix), one = { mix: v.slice(), off: d, match: match(d), right: d <= NEAR, side: v.map(function (n, i) { return Math.sign(n - t.mix[i]); }) };
        g.pours.push(one); if (one.right || g.pours.length >= TRIES) { var m = { tries: one.right ? g.pours.length : 0, pts: points(one.right ? g.pours.length : 0, g.pours[0].off), mix: v.slice() }; g.marks.push(m); g.sum += m.pts; one.mark = m; } return one;
    }
    function next(g) { if (g.done || !closed(g)) return false; g.log.push(g.pours.map(function (p) { return p.mix; })); g.pours = []; if (g.i + 1 >= COUNT) g.done = true; else g.i++; return true; }

    // ─── Mã thách: 5 ký tự đề, 2 ký tự điểm, 1 ký tự kiểm ───
    var ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    function sign(s) { var n = 7; for (var i = 0; i < s.length; i++) n = (n * 31 + ABC.indexOf(s[i]) + i) % 1021; return ABC[n % 32]; }
    function code(seed, score) { var s = '', i; for (i = 4; i >= 0; i--) s += ABC[seed >>> i * 5 & 31]; s += ABC[score >>> 5 & 31] + ABC[score & 31]; return s + sign(s); }
    function decode(text) {
        var s = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (s.length !== 8) return null;
        for (var i = 0, n = []; i < 8; i++) { n[i] = ABC.indexOf(s[i]); if (n[i] < 0) return null; }
        var score = n[5] * 32 + n[6]; return sign(s.slice(0, 7)) === s[7] && score <= COUNT * 100 ? { seed: ((((n[0] * 32 + n[1]) * 32 + n[2]) * 32 + n[3]) * 32) + n[4], score: score } : null;
    }

    // ─── Bản lưu ───
    function whole(n, max) { return typeof n === 'number' && n > 0 && isFinite(n) ? Math.min(max, Math.floor(n)) : 0; }
    function pack(g) { return { mode: g.mode, seed: g.seed, rival: g.rival, replay: g.replay, log: g.log, pours: g.pours.map(function (p) { return p.mix; }) }; }
    /** Dựng lại bằng cách pha lại từng lần, nên điểm trong bản lưu không sửa được bằng tay. */
    function resume(o, today) {
        if (!o || ['free', 'day', 'code'].indexOf(o.mode) < 0 || !Number.isInteger(o.seed) || o.seed < 0 || o.seed >= SEEDS || !Array.isArray(o.log) || o.log.length >= COUNT || !Array.isArray(o.pours)) return null;
        if (o.mode === 'day' && o.seed !== today) return null;
        var g = create(o.mode, o.seed, whole(o.rival, 800), o.replay === true); for (var k = 0; k <= o.log.length; k++) { var list = k < o.log.length ? o.log[k] : o.pours; if (!Array.isArray(list)) return null; for (var j = 0; j < list.length; j++) if (!pour(g, list[j])) return null; if (k < o.log.length && !next(g)) return null; } return g;
    }
    function clean(o, today) {
        o = o && typeof o === 'object' ? o : {}; var d = o.day || {}, k = { v: 1, best: whole(o.best, 800), plays: whole(o.plays, 1e9), words: o.words === true, met: [], seen: [], day: d.n === today ? { n: today, score: whole(d.score, 800), over: d.over === true } : { n: today, score: 0, over: false }, now: null, today: null };
        if (Array.isArray(o.met)) k.met = NOTES.filter(function (n) { return o.met.indexOf(n) >= 0; });
        if (Array.isArray(o.seen)) k.seen = o.seen.filter(function (n) { return Number.isInteger(n) && n >= 0; }).slice(-SEEN);
        var g = resume(o.now, today); if (g && g.mode !== 'day') k.now = pack(g); g = resume(o.today, today); if (g && g.mode === 'day') k.today = pack(g); return k;
    }
    function reached(o) { return o ? whole(o.plays, 1e9) * 10 + (Array.isArray(o.met) ? o.met.length : 0) : 0; }
    function label(o) { return o && o.now && Array.isArray(o.now.log) ? { level: o.now.log.length + 1, done: false } : { score: whole(o && o.best, 800) || undefined, done: true }; }

    var api = { MAX: MAX, TRIES: TRIES, COUNT: COUNT, NEAR: NEAR, FAR: FAR, SEEDS: SEEDS, SEEN: SEEN, NOTES: NOTES, PARTS: PARTS, INK: INK, POOL: POOL, linear: linear, encode: encode, mix: mix, rgb: rgb, css: css, oklab: oklab, apart: apart, match: match, random: random, targets: targets, dayOf: dayOf, points: points, create: create, target: target, closed: closed, pour: pour, next: next, code: code, decode: decode, pack: pack, resume: resume, clean: clean, reached: reached, label: label };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ColorCore = api;
})(this);
