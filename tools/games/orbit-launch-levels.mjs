// Tìm màn cho Chip Phóng Tàu (docs/nghiep-vu/108-chip-phong-tau.md): xê dịch hành tinh trong từng khuôn, cho máy bay thử mọi hướng và mọi mức nhiên liệu,
// giữ bố cục mà mượn lực thật sự rẻ hơn bay thẳng, đủ chỗ cho tay người, và đường bay nằm trong màn hình.
//   node tools/games/orbit-launch-levels.mjs            ghi public/g/orbit-launch/levels.js (khoảng 5 phút, chạy trên mọi nhân máy)
//   node tools/games/orbit-launch-levels.mjs 8 12       chỉ thử lại các chuyến 8 và 12 rồi in ra
//   node tools/games/orbit-launch-levels.mjs daily      ghi public/g/orbit-launch/daily.js
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
const C = createRequire(import.meta.url)('../../public/g/orbit-launch/core.js');

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r1 = (v) => Math.round(v * 10) / 10;
const still = (b, x, y) => ({ b, x: r1(x), y: r1(y) });
/** A body that is at (x, y) after `at` seconds and runs round the Sun, anticlockwise like every real planet, at `v` units a second. */
function run(b, x, y, v, at) {
    const dx = x - C.SUN.x, dy = y - C.SUN.y, R = Math.hypot(dx, dy), w = v / R * 180 / Math.PI, a = Math.atan2(dy, dx) * 180 / Math.PI;
    return { b, cx: C.SUN.x, cy: C.SUN.y, R: r1(R), a: Math.round((a - w * at) * 100) / 100, w: Math.round(w * 100) / 100 };
}
const S = (id, make, want = {}) => ({ id, make, want });
/** The 24 missions in the order they are flown. u(lo, hi) draws a number. want: what the layout must offer (see judge()). */
export const MISSIONS = [
    // 1 · Bẻ lái: planets stand still, gravity only turns the ship
    S('moon', (u) => ({ bodies: [still('earth', 50, 26), still('moon', u(44, 62), u(104, 116))], from: 0, goal: 1 }), { easy: 1, cells: 700, T: 7 }),
    S('mars', (u) => ({ bodies: [still('earth', 50, 22), still('mars', u(22, 34), u(122, 132)), still('moon', u(44, 52), u(60, 74))], from: 0, goal: 1 }), { easy: 1, cells: 380, T: 8 }),
    S('behind', (u) => ({ bodies: [still('earth', 50, 18), still('station', u(46, 54), u(126, 134)), still('venus', u(46, 54), u(72, 84))], from: 0, goal: 1 }), { save: 0, cells: 240 }),
    S('home', (u) => ({ bodies: [still('earth', u(46, 54), 24), still('moon', u(36, 64), u(56, 84))], from: 0, goal: 0, via: [1] }), { save: 0, cells: 160, T: 13, hits: 4 }),
    S('mercury', (u) => ({ bodies: [still('earth', u(24, 40), 20), still('mercury', u(20, 50), u(104, 130)), still('venus', u(50, 74), u(58, 88))], from: 0, goal: 1, via: [2] }), { save: 0, cells: 160, hits: 14 }),
    S('bends', (u) => ({ bodies: [still('earth', 50, 14), still('station', u(40, 60), u(134, 140)), still('neptune', u(34, 48), u(52, 64)), still('uranus', u(52, 68), u(92, 104))], from: 0, goal: 1 }), { save: 0, cells: 140 }),
    // 2 · Mượn lực: from here on the Sun pulls back, and planets run round it; a pass behind one of them gives speed
    S('juno', (u) => chain(u, { from: ['station', [20, 80], [10, 16]], aim: [50, 130], power: [32, 48], stops: [['earth', [1.6, 3], [5, 9], [7, 11]]], goal: ['jupiter', [4, 5.8], 3] }), { save: 4, cells: 140, chain: 1, T: 6.6 }),
    S('pluto', (u) => chain(u, { from: ['earth', [20, 80], [10, 15]], aim: [40, 140], power: [48, 60], stops: [['jupiter', [2.2, 4], [15, 21], [6, 10]]], goal: ['pluto', [4.6, 7.6], 1.5] }), { save: 3, cells: 120, chain: 1, T: 9, gain: 0 }),
    S('voyager1', (u) => chain(u, { from: ['earth', [20, 80], [10, 15]], aim: [40, 140], power: [48, 60], stops: [['jupiter', [2, 3.4], [15, 21], [6, 10]]], goal: ['saturn', [4.6, 7.4], 3] }), { save: 4, cells: 120, chain: 1, T: 8.4, gain: 0 }),
    S('messenger', (u) => chain(u, { from: ['earth', [20, 80], [10, 15]], aim: [40, 140], power: [50, 62], stops: [['venus', [2, 3.4], [5, 9], [7, 11], 1]], goal: ['mercury', [4.4, 6.4], 5] }), { save: 0, cells: 110, chain: 1 }),
    S('galileo', (u) => chain(u, { from: ['station', [20, 80], [9, 14]], aim: [40, 140], power: [34, 50], stops: [['venus', [1.3, 2.3], [5, 9], [6, 10]], ['earth', [3.2, 4.8], [5, 9], [4, 7]]], goal: ['jupiter', [5, 7.4], 3] }), { save: 4, cells: 80, chain: 1, T: 8 }),
    S('cassini', (u) => chain(u, { from: ['earth', [20, 80], [9, 14]], aim: [40, 140], power: [48, 66], stops: [['venus', [1.4, 2.6], [5, 9], [6, 10]], ['jupiter', [3.4, 5], [15, 21], [3.5, 6]]], goal: ['saturn', [5.2, 7.6], 3] }), { save: 4, cells: 80, chain: 1, T: 8.4, gain: 0 }),
    // 3 · Đốt đúng lúc: the launch pad is weak (max), so the engine has to do the rest on the way
    S('burn', (u) => chain(u, { from: ['earth', [30, 70], [14, 18]], aim: [60, 120], max: 44, burn: [0.4, 0.4, 0.8], stops: [['moon', [2, 3], [7, 10], 0]], goal: ['mars', [4.2, 6], 0] }), { burn: 4, chain: 1, T: 8 }),
    S('deep', (u) => chain(u, { from: ['station', [20, 80], [10, 16]], aim: [40, 140], max: 34, burn: [-1, 0.3, 0.8], stops: [['jupiter', [2.2, 4], [14, 18], 0]], goal: ['pluto', [4.8, 7], 0] }), { burn: 4, chain: 1, T: 9 }),
    S('juice', (u) => chain(u, { from: ['station', [20, 80], [9, 14]], aim: [40, 140], max: 36, burn: [-2, 0.3, 0.8], stops: [['moon', [1.3, 2.2], [5, 8], [6, 9], 1], ['earth', [2.8, 4], [5, 9], [6, 9], 1]], goal: ['venus', [5, 7.4], 4] }), { burn: 4, chain: 1, T: 9 }),
    S('rosetta', (u) => chain(u, { from: ['earth', [20, 80], [10, 14]], aim: [40, 140], max: 50, burn: [-1, 0.3, 0.8], stops: [['mars', [1.8, 3], [5, 9], [7, 11], 1]], goal: ['comet', [4.6, 7], 6] }), { burn: 4, chain: 1, T: 9 }),
    S('uranus', (u) => chain(u, { from: ['earth', [20, 80], [10, 14]], aim: [40, 140], max: 49, burn: [-1, 0.3, 0.8], stops: [['saturn', [2, 3.8], [15, 20], [5, 8], 1]], goal: ['uranus', [4.8, 7.4], 2] }), { burn: 4, chain: 1, T: 9 }),
    S('neptune', (u) => chain(u, { from: ['earth', [20, 80], [10, 14]], aim: [40, 140], max: 50, burn: [-2, 0.3, 0.8], stops: [['moon', [1.2, 1.9], [6, 9], 0], ['uranus', [2.8, 4.4], [12, 16], [5, 8], 1]], goal: ['neptune', [5.6, 8], 2] }), { burn: 4, chain: 1, T: 10 }),
    // 4 · Chuyến đi lớn: photos of several worlds on the way, the engine is there to help
    S('photos', (u) => chain(u, { from: ['earth', [20, 80], [12, 16]], aim: [40, 140], power: [50, 64], stops: [['moon', [1.4, 2.2], [6, 9], 0, 1], ['mars', [3, 4.6], [7, 10], 0, 1]], goal: ['station', [5, 7.4], 0] }), { burn: 0, chain: 1, T: 10 }),
    S('inner', (u) => chain(u, { from: ['station', [20, 80], [9, 14]], aim: [40, 140], power: [34, 50], stops: [['venus', [1.4, 2.4], [6, 10], [7, 10], 1], ['mercury', [3, 4.4], [6, 9], [7, 10], 1]], goal: ['mars', [5, 7.4], 4] }), { burn: 0, chain: 1, T: 10 }),
    S('there', (u) => chain(u, { from: ['earth', [30, 70], [16, 22]], aim: [40, 140], power: [50, 62], stops: [['moon', [1.2, 2.4], [6, 9], 0, 1], ['mars', [2.4, 4.4], [6, 10], 0, 1]], goal: 'back' }), { burn: 0, chain: 1, T: 13 }),
    S('giants', (u) => chain(u, { from: ['earth', [16, 84], [8, 12]], aim: [30, 150], power: [50, 66], stops: [['jupiter', [1.7, 2.8], [15, 20], [5, 8], 1], ['saturn', [3.8, 5.4], [15, 20], [2, 4], 1]], goal: ['uranus', [6.2, 8.8], 2] }), { burn: 0, chain: 1, T: 12 }),
    S('vvej', (u) => chain(u, { from: ['earth', [16, 84], [8, 12]], aim: [30, 150], power: [48, 66], stops: [['venus', [1.2, 2.2], [6, 10], [7, 10], 1], ['jupiter', [3.6, 5.2], [15, 20], [3, 5], 1]], goal: ['saturn', [6, 8.6], 2] }), { burn: 0, chain: 1, T: 12 }),
    S('grand', (u) => chain(u, { from: ['earth', [12, 88], [7, 10]], aim: [20, 160], power: [52, 74], stops: [['jupiter', [1.3, 2.2], [15, 19], [4, 7], 1], ['saturn', [2.9, 4.2], [15, 19], [2, 4], 1], ['uranus', [4.6, 6.4], [11, 15], [1.5, 3], 1]], goal: ['neptune', [6.4, 8.8], 1.5] }), { burn: 0, chain: 1, T: 14, near: 55 }),
];

const wideOf = (b) => (b === 'saturn' ? 15 : C.size[b]); // the rings
/** Layouts that look wrong are dropped before anybody flies: bodies too close, or shown outside the map at the start. */
function tidy(l) {
    for (let t = 0; t <= 5; t += 0.5) {
        const p = l.bodies.map((q) => C.pos(q, t));
        for (let i = 0; i < p.length; i++) {
            const m = C.size[l.bodies[i].b] + (l.bodies[i].b === 'saturn' ? 6 : 1);
            if (t === 0 && (p[i].x < m || p[i].x > C.W - m || p[i].y < m || p[i].y > C.H - m)) return false;
            for (let j = 0; j < i; j++) if (Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y) < wideOf(l.bodies[i].b) + wideOf(l.bodies[j].b) + 6) return false;
        }
    }
    return true;
}
const inside = (l, deg, power, burns) => { let ok = true, n = 0; const s = C.fly(l, deg, power, burns, (q) => { n++; if (q.x < 2 || q.x > C.W - 2 || q.y < 2 || q.y > C.H - 2) ok = false; }); return ok ? s : null; };
const via4 = (c) => !c.burn && c.stops.length > 1 && c.stops.every((q) => q[4]);
/** Builds a map round a flight: fly, put each world beside the path at its moment, fly again, a few times over until the path keeps still. The last aim is a known way. */
function chain(u, c) {
    const v = (x) => (Array.isArray(x) ? u(...x) : x), l = { bodies: [still(c.from[0], v(c.from[1]), v(c.from[2])), null], from: 0, goal: 1 }, deg = Math.round(u(...c.aim) * 2) / 2, power = c.max || Math.round(v(c.power)), via = []; l.sun = 1; if (c.max) l.max = c.max;
    if (c.burn || c.T4 || c.goal === 'back' || via4(c)) l.burn = 1;
    const stops = c.stops.map(([b, t, miss, speed, photo], i) => { if (photo) via.push(i + 2); return { b, t: v(t), close: C.size[b] + (b === 'jupiter' || b === 'saturn' ? u(3, 8.5) : u(2.2, 7.5)), speed: v(speed), side: u(0, 1) < (speed && !c.slow ? 0.2 : 0.5) ? -1 : 1 }; }), end = c.goal === 'back' ? null : { b: c.goal[0], t: v(c.goal[1]), speed: c.goal[2] };
    const mid = c.burn ? (c.burn[0] < 0 ? stops[-c.burn[0] - 1].t : c.burn[0]) : 0, long = c.burn ? u(c.burn[1], c.burn[2]) : 0, burns = c.burn ? [[mid - long / 2, mid + long / 2]] : null, park = { b: 'station', x: -400, y: -400 }; if (via.length) l.via = via;
    const at = (map, t) => { const s = C.launch(map, deg, power); while (!s.end && s.t < t && s.x > 1 && s.x < 99 && s.y > 1 && s.y < 149) C.step(map, s, burns ? s.t >= burns[0][0] && s.t < burns[0][1] : false); return s; };
    const set = (q, x, y) => (q.speed ? run(q.b, x, y, q.speed, q.t) : still(q.b, x, y));
    // Several worlds in a row: each is tried in a few places until the flight goes on, upwards and inside the map.
    const seat = (i, round) => {
        const q = stops[i], others = { ...l, via: undefined, bodies: [l.bodies[0], park, ...stops.map((_, j) => (j === i || (round === 0 && j > i) ? park : l.bodies[j + 2]))] }, s = at(others, q.t), sp = C.speed(s); if (s.t < q.t) return null;
        // Beside the path, so far out that the pull brings the ship to `close` at the nearest (a hyperbola's own rule).
        const rel = q.speed ? Math.max(6, sp * 0.8) : sp, miss = q.close * Math.sqrt(1 + 2 * C.pull[q.b] / (q.close * rel * rel));
        l.bodies[i + 2] = set(q, s.x - s.vy / sp * q.side * miss, s.y + s.vx / sp * q.side * miss); return true;
    };
    for (let i = 0; i < stops.length; i++) {
        let ok = false;
        for (let k = 0; k < (stops.length > 2 ? 30 : 1) && !ok; k++) {
            if (k) { const c2 = c.stops[i]; Object.assign(stops[i], { t: v(c2[1]), close: C.size[c2[0]] + u(2.6, 8.5), side: u(0, 1) < 0.5 ? -1 : 1 }); }
            if (!seat(i, 0)) continue; if (stops.length < 3) { ok = true; break; }
            const next = i + 1 < stops.length ? c.stops[i + 1][1][0] : end.t, probe = at({ ...l, via: undefined, bodies: [l.bodies[0], park, ...stops.map((_, j) => (j > i ? park : l.bodies[j + 2]))] }, next), p0 = l.bodies.slice(2, i + 3).map((b) => C.pos(b, 0));
            ok = probe.t >= next && probe.vy > 2 && p0.every((a) => a.x > 9 && a.x < 91 && a.y > 9 && a.y < 141) && p0.every((a, x) => p0.every((b, y) => x === y || Math.hypot(a.x - b.x, a.y - b.y) > 26));
        }
        if (!ok) return null;
    }
    for (let round = 1; round < 5; round++) for (let i = 0; i < stops.length; i++) if (!seat(i, round)) return null;
    if (!end) { l.bodies.splice(1, 1); l.goal = 0; l.via = via.map((i) => i - 1); l.known = { deg, power, burns: [] }; return l; }
    const s = at({ ...l, via: undefined, bodies: [l.bodies[0], park, ...l.bodies.slice(2)] }, end.t); if (s.t < end.t) return null; const sp = C.speed(s), d = C.size[end.b] + 1; l.bodies[1] = set(end, s.x + s.vx / sp * d, s.y + s.vy / sp * d);
    l.known = { deg, power, burns: burns || [] }; return l;
}
/** Everything the hand can choose, without the engine: { par, sol, cells } or null. par is the least fuel that still works half a degree and one per cent either side. */
export function sweep(l, dA = C.STEP_DEG, dP = 1, guess = null) {
    const a0 = 0, nA = Math.round(360 / dA), wins = new Map(), p0 = guess ? Math.max(C.MIN_P, guess.par - 8) : C.MIN_P, p1 = Math.min(l.max ?? C.MAX_P, guess ? guess.par + 9 : C.MAX_P);
    // With a rough answer in hand only the directions near one of its hits are flown again, finely.
    const near = guess ? Array.from({ length: nA }, (_, i) => guess.hits.some(([d, p]) => p <= guess.par + 12 && Math.abs(((i * dA - d + 540) % 360) - 180) <= 4)) : null;
    for (let p = p0; p <= p1; p += dP) for (let i = 0; i < nA; i++) { if (near && !near[i]) continue; const s = C.fly(l, a0 + i * dA, p); if (s.end === 'home') wins.set(p * 1000 + i, 1); }
    if (!wins.size) return null;
    let par = 0, at = 0;
    for (let p = p0; p <= p1 && !par; p += dP) for (let i = 0; i < nA; i++) { const has = (q, j) => wins.has(q * 1000 + ((j % nA) + nA) % nA); if (has(p, i) && (!guess || (l.goal === l.from ? has(p, i - 1) || has(p, i + 1) : has(p, i - 1) && has(p, i + 1) && has(p + dP, i))) && inside(l, a0 + i * dA, p)) { par = p; at = a0 + i * dA; break; } }
    if (!par) return null;
    let cells = 0, lowest = 999; for (const key of wins.keys()) { const p = Math.floor(key / 1000); if (p <= par + 6) cells++; lowest = Math.min(lowest, p); }
    return { par, sol: [at, par], cells, lowest, hits: guess ? [] : [...wins.keys()].map((k) => [(k % 1000) * dA, Math.floor(k / 1000)]) };
}
/** With the engine: a random search that keeps getting closer. */
function engine(l, u, tries, known) {
    let best = null;
    const note = (d, p, b) => { const s = C.fly(l, d, p, b); if (s.end !== 'home' || (best && s.used >= best.used)) return; if (inside(l, d, p, b)) best = { used: s.used, d, p, b }; };
    if (known) note(known.deg, known.power, known.burns.length ? known.burns : [[1, 1]]);
    for (let i = 0; i < (best ? tries / 4 : tries); i++) { const t0 = u(0.2, 6), n = u(0.15, 1.5); note(u(0, 360), Math.round(u(C.MIN_P, l.max ?? 95)), [[t0, t0 + n]]); }
    for (let i = 0; best && i < tries * 0.7; i++) { const k = i % 3 ? 1 : 4, [t0, t1] = best.b[0], a = Math.max(0.05, t0 + u(-0.3, 0.3) * k), n = Math.max(0, t1 - t0 + u(-0.2, 0.2) * k); note(best.d + u(-3, 3) * k, Math.max(C.MIN_P, Math.min(l.max ?? 98, Math.round(best.p + u(-4, 3) * k))), [[a, a + n]]); }
    return best;
}
/** Round trips: a fine search towards the first photo for any way that comes home. */
function find(l) {
    const a = C.pos(l.bodies[l.from], 0), b = C.pos(l.bodies[l.via[0]], 0), mid = Math.round(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI);
    for (let p = 30; p <= 64; p += 1) for (let d = mid - 32; d <= mid + 32; d += 0.5) if (C.fly(l, d, p).end === 'home' && inside(l, d, p)) return { deg: (d + 360) % 360, power: p, burns: [] };
    return null;
}
/** How well a layout does what its mission is about; 0 = not at all. */
const why = {}, no = (k) => { why[k] = (why[k] || 0) + 1; return null; };
function judge(l, want, u) {
    if (!l) return no('r1'); let known = l.known; delete l.known; if (l.goal === l.from) { if (!tidy(l)) return no('r2'); known = find(l); if (!known) return no('no way home'); } if (!tidy(l)) return no('r2');
    if (known && inside(l, known.deg, known.power, known.burns)?.end !== 'home') { // the goal's own pull moved the path a little: look close by
        let ok = null; for (let r = 1; r <= 5 && !ok; r++) for (let dp = -r; dp <= r && !ok; dp++) for (let dd = -r; dd <= r; dd++) { if (Math.max(Math.abs(dp), Math.abs(dd)) !== r) continue; const d = known.deg + dd / 2, q = known.power + dp; if (q <= (l.max ?? 100) && inside(l, d, q, known.burns)?.end === 'home') { ok = { ...known, deg: (d + 360) % 360, power: q }; break; } }
        if (!ok) return no('r3'); known = ok;
    }
    if (known && want.save > 0 && Math.max(0, ...C.fly(l, known.deg, known.power).news.map((n) => n.gain || 0)) < 12) return no('no lift');
    let rough = sweep(want.burn > 0 ? { ...l, T: 14 } : l, 2, want.burn > 0 ? 2 : 4); if (known && !known.burns.length) { const hit = [known.deg, known.power]; rough = rough ? { ...rough, par: Math.min(rough.par, known.power), hits: [...rough.hits, hit] } : { par: known.power, hits: [hit] }; }
    if (want.burn === undefined && (!rough)) return no('r4');
    if (want.hits && rough.hits.length < want.hits) return no('too hard');
    // The same map with every planet on the way made weightless: how much dearer is the trip without borrowing?
    let plain = null; if (want.save > 0) { plain = sweep({ ...l, light: l.bodies.map((q, i) => i).filter((i) => i !== l.from && i !== l.goal) }, 3, 4); if (plain && rough && plain.par < rough.par + want.save) return no('r5'); }
    if (want.burn === undefined) {
        const full = sweep(l, C.STEP_DEG, 1, rough); if (!full || full.par > 78) return no('r6');
        if (plain && plain.par < full.par + want.save) return no('r7');
        const s = C.fly(l, ...full.sol); if (s.t < 2.2 || s.t > 12) return no('r8');
        const passes = s.news.filter((n) => n.kind === 'pass'), gain = Math.max(0, ...passes.map((n) => n.gain));
        if (want.save > 0 && gain < (want.gain ?? 10)) return no('r9');
        return { par: full.par, sol: full.sol, cells: full.cells, plain: plain?.par ?? 0, gain, t: s.t, worth: 100 - Math.abs(Math.log(full.cells / want.cells)) * 30 + Math.min(40, gain) + (plain ? Math.min(25, plain.par - full.par) : 10) + (want.hits ? Math.min(60, rough.hits.length) : 0) };
    }
    const quick = engine(l, u, 1500, known); if (!quick || (rough && rough.par < quick.used + want.burn - 2)) return no('r10');
    const best = engine(l, u, 7000, known); if (!best || best.used > 82) return no('r11');
    if (want.burn > 0) for (let q = l.max - 9; q <= l.max; q += 3) for (let a = 0; a < 720; a++) if (C.fly({ ...l, T: 14 }, a / 2, q).end === 'home') return no('no need to burn');
    if (rough && want.burn && rough.par < best.used + want.burn) return no('burn');
    let near = 0; for (let i = 0; i < 900; i++) { const [t0, t1] = best.b[0], j = u(-0.12, 0.12); if (C.fly(l, best.d + u(-1.5, 1.5), Math.min(l.max ?? 100, Math.round(best.p + u(-1, 3))), [[t0 + j, t1 + j + u(-0.05, 0.12)]]).end === 'home') near++; }
    const s = C.fly(l, best.d, best.p, best.b); if (s.t < 2.6 || near < (want.near ?? (l.via && l.via.length > 1 ? 110 : 180))) return no('r12');
    return { par: Math.ceil(best.used), sol: [Math.round(best.d * 100) / 100, best.p, ...best.b[0].map((v) => Math.round(v * 1000) / 1000)], cells: near, plain: rough?.par ?? 0, gain: 0, t: s.t, worth: near / 9 + Math.max(0, 80 - best.used) / 2 + (rough ? Math.min(20, rough.par - best.used) : 14) };
}
function search(m, seed, ms) {
    const next = rng(seed), u = (lo, hi) => lo + (hi - lo) * next(), end = Date.now() + ms; let best = null, seen = 0;
    while (Date.now() < end) { const l = m.make(u); seen++; if (l) l.T = m.want.T ?? 9; const j = judge(l, m.want, u); if (j && (!best || j.worth > best.j.worth)) best = { l, j }; }
    if (process.env.WHY) console.error(seen, JSON.stringify(why)); return { best, seen };
}
/** Flights of the day: small templates of the first two chapters, one good layout each. */
const DAILY = [
    (u) => ({ bodies: [still('earth', u(20, 80), 16), still(['station', 'mars', 'mercury'][Math.floor(u(0, 3))], u(16, 84), u(118, 136)), still(['venus', 'neptune', 'uranus'][Math.floor(u(0, 3))], u(24, 76), u(54, 96))], from: 0, goal: 1, via: u(0, 1) < 0.4 ? [2] : undefined }),
    (u) => ({ bodies: [still('earth', u(20, 80), 14), still(['pluto', 'station', 'comet'][Math.floor(u(0, 3))], u(16, 84), u(126, 138)), run(['jupiter', 'saturn', 'uranus', 'venus'][Math.floor(u(0, 4))], u(28, 72), u(56, 90), u(5, 9), u(2.2, 4))], sun: 1, from: 0, goal: 1, via: u(0, 1) < 0.5 ? [2] : undefined }),
    (u) => ({ bodies: [still('station', u(20, 80), 12), still(['mars', 'mercury', 'station'][Math.floor(u(0, 3))], u(16, 84), u(126, 138)), run(['earth', 'venus', 'neptune'][Math.floor(u(0, 3))], u(24, 76), u(44, 62), u(5, 10), u(1.6, 3)), still('moon', u(20, 80), u(84, 104))], sun: 1, from: 0, goal: 1 }),
];
if (!isMainThread) {
    const { kind, i, seed, ms } = workerData;
    if (kind === 'level') parentPort.postMessage({ i, ...search(MISSIONS[i], seed, ms) });
    else { const m = { make: DAILY[i % DAILY.length], want: { save: 0, cells: 170 } }; parentPort.postMessage({ i, ...search(m, seed, ms) }); }
} else if (process.argv[1]?.endsWith('orbit-launch-levels.mjs')) {
    const arg = process.argv.slice(2), daily = arg[0] === 'daily', ms = Number(process.env.MS || (daily ? 2500 : 12000));
    const jobs = daily ? Array.from({ length: 120 }, (_, i) => i) : arg.length ? arg.map((n) => Number(n) - 1) : MISSIONS.map((_, i) => i), found = new Map();
    const each = daily ? 1 : availableParallelism(), queue = jobs.flatMap((i) => Array.from({ length: each }, (_, k) => ({ kind: daily ? 'daily' : 'level', i, seed: 7919 * (i + 1) + k * 104729 + Number(process.env.SEED || 0), ms })));
    await Promise.all(Array.from({ length: availableParallelism() }, async () => { for (let job = queue.shift(); job; job = queue.shift()) await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: job }).on('message', (m) => { const old = found.get(m.i); if (m.best && (!old || m.best.j.worth > old.j.worth)) found.set(m.i, m.best); ok(); }).on('error', no)); }));
    const line = (id, f, n) => { const l = { ...(id ? { id } : {}), ...f.l }; if (!l.via) delete l.via; return { ...l, ...(n ? { n } : {}), par: f.j.par, sol: f.j.sol }; };
    for (const i of jobs) { const f = found.get(i); if (!daily) console.log(i + 1, MISSIONS[i].id, f ? JSON.stringify(f.j) : 'NONE'); }
    if (daily) { const list = jobs.map((i) => found.get(i)).filter(Boolean).map((f) => line('', f)); writeFileSync('public/g/orbit-launch/daily.js', `/** Flights of the day, found by tools/games/orbit-launch-levels.mjs. Do not edit by hand. */\nvar OrbitDaily = ${JSON.stringify(list)};\nif (typeof module !== 'undefined' && module.exports) module.exports = OrbitDaily;\n`); console.log(list.length, 'daily flights'); } else {
        const file = 'public/g/orbit-launch/levels.js', old = existsSync(file) ? JSON.parse(/= (\[[\s\S]*\]);/.exec(readFileSync(file, 'utf8'))[1]) : [], list = MISSIONS.map((m, i) => old[i] ?? null);
        for (const i of jobs) if (found.get(i)) list[i] = line(MISSIONS[i].id, found.get(i), i + 1);
        writeFileSync(file, `/** The 24 missions, found by tools/games/orbit-launch-levels.mjs. Do not edit by hand. par: least fuel found. sol: angle, launch fuel, engine on, engine off. */\nvar OrbitLevels = ${JSON.stringify(list).replace(/\},\{"id"/g, '},\n{"id"')};\nif (typeof module !== 'undefined' && module.exports) module.exports = OrbitLevels;\n`);
    }
}
