#!/usr/bin/env node
/**
 * Sinh 40 màn cho Chip Taxi Xếp Xe (public/g/chip-taxi-puzzle.html) và ghi vào khối LEVELS
 * của public/g/chip-taxi-puzzle-core.js. Game9K tự viết; không lấy màn nào từ game khác.
 *
 * Cách làm: đặt ngẫu nhiên (có hạt giống cố định) taxi và các xe lên bãi 6x6, duyệt hết
 * mọi trạng thái nối với bãi đó, BFS ngược từ các trạng thái taxi đã ra cổng, rồi lấy
 * trạng thái xa cổng nhất. Số nước tối thiểu `n` vì vậy là đúng (BFS), và mọi màn đều giải được.
 * Màn được xếp theo số nước tối thiểu tăng dần.
 *
 *   node tools/games/chip-taxi-levels.mjs                       # tìm màn rồi viết lại khối LEVELS
 *   node tools/games/chip-taxi-levels.mjs --stats               # chỉ in phân bố, không ghi
 *   SEED=7 node tools/games/chip-taxi-levels.mjs --pool a.json  # chỉ tìm, lưu kho màn (chạy song song nhiều hạt giống)
 *   node tools/games/chip-taxi-levels.mjs --merge a.json b.json # gộp các kho, chọn 40 màn, viết LEVELS
 *
 * Bản đang dùng: 4 hạt giống (1-4) x 8 phút, rồi --merge.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CORE = path.join(ROOT, 'public/g/chip-taxi-puzzle-core.js');
const T = createRequire(import.meta.url)(CORE);
const S = T.SIZE;

/** mulberry32: cùng hạt giống thì cùng màn. */
function rng(seed) {
    return () => {
        seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function randomBoard(rand, nCars, nWalls) {
    const g = Array(S * S).fill('.');
    const taxiCol = Math.floor(rand() * 3);
    g[T.EXIT_ROW * S + taxiCol] = g[T.EXIT_ROW * S + taxiCol + 1] = 'A';
    let letter = 1, tries = 0;
    while (letter <= nCars && tries++ < 400) {
        const len = rand() < 0.28 ? 3 : 2;
        const h = rand() < 0.5;
        const r = Math.floor(rand() * (h ? S : S - len + 1));
        const c = Math.floor(rand() * (h ? S - len + 1 : S));
        if (h && r === T.EXIT_ROW) continue; // xe ngang trên hàng taxi chặn cổng mãi mãi
        const cells = [];
        for (let k = 0; k < len; k++) cells.push(h ? r * S + c + k : (r + k) * S + c);
        if (cells.some((x) => g[x] !== '.')) continue;
        const id = String.fromCharCode(65 + letter++);
        cells.forEach((x) => (g[x] = id));
    }
    for (let w = 0; w < nWalls; w++) {
        const x = Math.floor(rand() * S * S);
        if (g[x] === '.' && Math.floor(x / S) !== T.EXIT_ROW) g[x] = 'x';
    }
    return g.join('');
}

function boardOf(cars, pos, walls) {
    const g = Array(S * S).fill('.');
    walls.forEach((w) => (g[w] = 'x'));
    cars.forEach((car, i) => T.cellsOf(car, pos[i]).forEach((x) => (g[x] = car.id)));
    return g.join('');
}

/** Trạng thái xa cổng nhất trong cụm của bãi này: { board, n } hoặc null. Khoá số để chạy nhanh. */
function hardest(board, cap = 150000) {
    const { cars, pos, walls } = T.parse(board);
    const N = cars.length, W = cars.map((_, i) => 8 ** i);
    const g = new Int8Array(S * S), p = new Array(N);
    const enc = (q) => q.reduce((s, v, i) => s + v * W[i], 0);
    const decode = (k) => { for (let i = 0; i < N; i++) { p[i] = Math.floor(k / W[i]) % 8; } };
    /** Gọi f(khoá kề) cho mọi nước đi từ khoá k. */
    function each(k, f) {
        decode(k);
        g.fill(0); walls.forEach((w) => (g[w] = -1));
        for (let i = 0; i < N; i++) { const c = cars[i]; for (let t = 0; t < c.len; t++) g[c.h ? c.lane * S + p[i] + t : (p[i] + t) * S + c.lane] = i + 1; }
        for (let i = 0; i < N; i++) {
            const c = cars[i], at = c.h ? (q) => c.lane * S + q : (q) => q * S + c.lane;
            for (let q = p[i] - 1; q >= 0 && g[at(q)] === 0; q--) f(k + (q - p[i]) * W[i]);
            for (let q = p[i] + 1; q + c.len - 1 < S && g[at(q + c.len - 1)] === 0; q++) f(k + (q - p[i]) * W[i]);
        }
    }
    const k0 = enc(pos), seen = new Set([k0]), all = [k0];
    for (let h = 0; h < all.length; h++) {
        each(all[h], (nk) => { if (!seen.has(nk)) { seen.add(nk); all.push(nk); } });
        if (seen.size > cap) return null;
    }
    const goal = (k) => k % 8 === T.GOAL;
    let frontier = all.filter(goal);
    if (!frontier.length) return null;
    const dist = new Set(frontier);
    let d = 0, last = frontier;
    while (frontier.length) {
        last = frontier; d++;
        const next = [];
        for (const k of frontier) each(k, (nk) => { if (!dist.has(nk)) { dist.add(nk); next.push(nk); } });
        frontier = next;
    }
    // Không bày taxi sát cổng: trong các trạng thái xa nhất, chọn cái có taxi lùi nhất.
    last.sort((a, b) => (a % 8) - (b % 8));
    decode(last[0]);
    return { board: relabel(boardOf(cars, p.slice(), walls).split('')), n: d - 1, cars: N - 1, size: seen.size };
}

/** Số nước tối thiểu mong muốn cho 40 màn: dễ dần lên khó, bốn chặng 10 màn. */
const WANT = [
    2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
    22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    32, 33, 34, 35, 36, 38, 40, 42, 45, 48,
];

const rand = rng(Number(process.env.SEED ?? 20261220));
const pool = new Map(); // n → [{ board, cars }]
const t0 = Date.now();
const BUDGET_MS = Number(process.env.BUDGET_MS ?? 240000);
function keep(h) {
    if (!h || h.n < 2) return;
    const list = pool.get(h.n) ?? [];
    if (list.length < 30 && !list.some((x) => x.board === h.board)) list.push(h);
    pool.set(h.n, list);
}
const merging = process.argv.includes('--merge');
if (merging) {
    for (const f of process.argv.slice(process.argv.indexOf('--merge') + 1)) for (const h of JSON.parse(readFileSync(f, 'utf8'))) keep(h);
}
// Pha 1 (một phần ba thời gian): bãi ngẫu nhiên, cho màn dễ và vừa.
while (!merging && Date.now() - t0 < BUDGET_MS / 3) {
    const nCars = 3 + Math.floor(rand() * 11);
    const nWalls = rand() < 0.15 ? 1 + Math.floor(rand() * 2) : 0;
    keep(hardest(randomBoard(rand, nCars, nWalls)));
}
/** Đổi nhẹ một bãi: bỏ một xe, thêm một xe, hoặc dời một xe sang chỗ trống. */
function mutate(board) {
    const g = board.split('');
    const ids = [...new Set(g.filter((c) => /[B-Z]/.test(c)))];
    const kind = rand();
    if (kind < 0.67 && ids.length) {
        const id = ids[Math.floor(rand() * ids.length)];
        g.forEach((c, i) => { if (c === id) g[i] = '.'; });
        if (kind < 0.25) return relabel(g);
    }
    for (let tries = 0; tries < 60; tries++) {
        const len = rand() < 0.28 ? 3 : 2, h = rand() < 0.5;
        const r = Math.floor(rand() * (h ? S : S - len + 1)), c = Math.floor(rand() * (h ? S - len + 1 : S));
        if (h && r === T.EXIT_ROW) continue;
        const cells = [];
        for (let k = 0; k < len; k++) cells.push(h ? r * S + c + k : (r + k) * S + c);
        if (cells.some((x) => g[x] !== '.')) continue;
        cells.forEach((x) => (g[x] = 'z'));
        return relabel(g);
    }
    return relabel(g);
}
/** Đặt lại chữ của xe theo thứ tự đọc: A là taxi, rồi B, C… */
function relabel(g) {
    const map = { A: 'A', x: 'x', '.': '.' };
    let next = 1;
    return g.map((c) => (map[c] ??= String.fromCharCode(65 + next++))).join('');
}
// Pha 2: leo đồi từ những bãi khó nhất, cho màn khó.
let cur = merging ? null : [...pool.values()].flat().sort((a, b) => b.n - a.n)[0];
let stale = 0, lastLog = t0;
while (!merging && Date.now() - t0 < BUDGET_MS) {
    if (Date.now() - lastLog > 20000) { lastLog = Date.now(); console.log(`climb n=${cur.n}`, [...pool.keys()].sort((a, b) => a - b).join(',')); }
    const h = hardest(mutate(cur.board));
    keep(h);
    if (h && h.n >= cur.n) { if (h.n > cur.n) stale = 0; cur = h; } else if (++stale > 400) {
        // Kẹt: bắt đầu lại từ một bãi khó ngẫu nhiên trong kho.
        const top = [...pool.values()].flat().sort((a, b) => b.n - a.n).slice(0, 5);
        cur = top[Math.floor(rand() * top.length)]; stale = 0;
    }
}
const ns = [...pool.keys()].sort((a, b) => a - b);
console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s; found:`, ns.map((n) => `${n}:${pool.get(n).length}`).join(' '));

if (process.argv.includes('--pool')) {
    const out = process.argv[process.argv.indexOf('--pool') + 1];
    writeFileSync(out, JSON.stringify([...pool.values()].flat()));
    console.log(`pool written to ${out}`);
    process.exit(0);
}
/**
 * Chọn 40 màn: với mỗi số nước mong muốn lấy số nước gần nhất còn trong kho, không nhỏ hơn màn trước.
 * Số xe tăng dần theo màn: màn 1 khoảng 3 xe, màn 40 khoảng 13 xe, để bãi dễ đọc lúc đầu.
 */
let floor = 0;
const levels = WANT.map((n, k) => {
    const have = [...pool.keys()].filter((x) => x >= floor && pool.get(x).length).sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || b - a);
    if (!have.length) throw new Error(`no puzzle with ${floor}+ moves left`);
    const list = pool.get(have[0]);
    const want = 3 + (10 * k) / (WANT.length - 1);
    list.sort((a, b) => Math.abs(a.cars - want) - Math.abs(b.cars - want));
    floor = have[0];
    return list.shift();
});
// Lần cuối: giải lại bằng solve() của trình duyệt để chắc n là số nước tối thiểu.
for (const lv of levels) {
    const { cars, pos, walls } = T.parse(lv.board);
    const path = T.solve(cars, pos, walls);
    if (!path || path.length !== lv.n) throw new Error(`solver disagrees on ${lv.board}`);
}
levels.sort((a, b) => a.n - b.n);
console.log(levels.map((l, i) => `${i + 1}:${l.n}/${l.cars}`).join(' '));

if (!process.argv.includes('--stats')) {
    const src = readFileSync(CORE, 'utf8');
    const body = levels.map((l) => `        { b: '${l.board}', n: ${l.n} },`).join('\n');
    const block = `/* LEVELS:BEGIN · viết bởi tools/games/chip-taxi-levels.mjs, đừng sửa tay */\n    var LEVELS = [\n${body}\n    ];\n    /* LEVELS:END */`;
    const out = src.replace(/\/\* LEVELS:BEGIN[\s\S]*?LEVELS:END \*\//, block);
    writeFileSync(CORE, out);
    console.log(`wrote ${levels.length} levels to ${path.relative(ROOT, CORE)}`);
}
