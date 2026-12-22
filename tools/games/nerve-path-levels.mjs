// Sinh 30 màn của Chip Nối Đường Thần Kinh và tự giải để có số ô ít nhất (docs/nghiep-vu/88-nerve-path.md).
//   node tools/games/nerve-path-levels.mjs        ghi public/g/nerve-path/levels.js
// Cùng một hạt giống thì ra cùng một bộ màn. Test gọi solve() để kiểm tra lại từng màn.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
const N = createRequire(import.meta.url)('../../public/g/nerve-path/core.js');
const { W, H } = N, SIZE = W * H;
const AROUND = Array.from({ length: SIZE }, (_, c) => { const [x, y] = N.xy(c), o = []; if (x) o.push(c - 1); if (x < W - 1) o.push(c + 1); if (y) o.push(c - W); if (y < H - 1) o.push(c + W); return o; });

function far(goal, full) {
    const d = new Int16Array(SIZE).fill(-1), q = [goal]; d[goal] = 0;
    for (let i = 0; i < q.length; i++) for (const n of AROUND[q[i]]) if (d[n] < 0) { d[n] = d[q[i]] + 1; if (!full[n]) q.push(n); }
    return d;
}
/** Fewest pieces that join every leg without crossing. { total, paths, count } or null. */
export function solve(at, legs, block, { max = 46, cap = 40, budget = 60_000 } = {}) {
    const full = new Uint8Array(SIZE); block.forEach((c) => { full[c] = 1; }); Object.values(at).forEach((c) => { full[c] = 1; });
    const ends = legs.map((l) => [at[l.from], at[l.to]]);
    const least = (from) => { let n = 0; for (let i = from; i < ends.length; i++) { const d = far(ends[i][1], full)[ends[i][0]]; if (d < 0) return Infinity; n += d - 1; } return n; };
    const low = least(0); let work = 0;
    for (let total = low; total <= max; total++) {
        const paths = []; let best = null, count = 0;
        const leg = (i, left) => {
            if (i === ends.length) { count++; best ??= paths.map((p) => p.slice()); return; }
            const [a, z] = ends[i], rest = least(i + 1); if (rest > left) return;
            const path = []; paths.push(path);
            const go = (c, spare) => {
                if (count >= cap || ++work > budget) return;
                const d = far(z, full);
                for (const n of AROUND[c]) {
                    if (n === z) { if (path.length) leg(i + 1, spare); continue; }
                    if (full[n] || d[n] < 0 || d[n] > spare - rest) continue;
                    full[n] = 1; path.push(n); go(n, spare - 1); path.pop(); full[n] = 0;
                }
            };
            go(a, left); paths.pop();
        };
        leg(0, total);
        if (work > budget) return null;
        if (best) return { total, paths: best, count, low };
    }
    return null;
}

const box = (x0, x1, y0, y1) => { const o = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.push(y * W + x); return o; };
/* The board keeps the order of the body: brain on top, spinal cord down the middle, senses on one side, muscles on the other. */
const PLACE = {
    see: box(1, 5, 0, 1), hear: box(1, 5, 0, 1), feel: box(1, 5, 0, 1), move: box(1, 5, 0, 1), stem: box(2, 4, 2, 3), cord: box(2, 4, 4, 6),
    eye: box(0, 1, 1, 3), cornea: box(0, 1, 1, 4), ear: box(0, 1, 1, 4), balance: box(0, 1, 1, 4), hand: box(0, 1, 4, 6), foot: box(0, 2, 7, 7), stretch: box(0, 1, 5, 7),
    iris: box(5, 6, 1, 4), lid: box(5, 6, 1, 4), gazer: box(5, 6, 1, 4), neck: box(5, 6, 2, 4), arm: box(5, 6, 4, 6), thigh: box(5, 6, 5, 7), leg: box(4, 6, 6, 7), leg2: box(5, 6, 5, 7),
};

function timeOf(b, wrapped) { return b.routes.map((r) => r.legs.reduce((n, i) => n + b.paths[i].reduce((m, c) => m + (wrapped.has(c) ? N.WRAPPED : N.BARE), 0), r.syn)); }

/** One board: the best of the random ones tried within a fixed amount of work. */
function make(d, k) {
    let seed = 88_000 + d * 1000 + k * 37; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
    const pick = (l) => l[Math.floor(rnd() * l.length)];
    const cases = N.DAYS[d].list[k];
    {
        const legs = N.legsOf(cases), routes = N.routesOf(cases).map((r) => ({ ...r, legs: r.via.slice(1).map((v, i) => legs.findIndex((l) => l.key === r.via[i] + '>' + v)) }));
        const ids = [...new Set(legs.flatMap((l) => [l.from, l.to]))], hard = d * 10 + k;
        const blocks = d === 0 && k === 0 ? 2 : Math.min(13, 5 + Math.floor(hard / 3)), wantBend = hard < 2 ? 0 : hard < 6 ? 1 : 2;
        let best = null;
        for (let tries = 0; tries < 700; tries++) {
            const at = {}, taken = [];
            let ok = true;
            for (const id of ids) {
                const free = PLACE[id].filter((c) => taken.every((t) => { const [x, y] = N.xy(c), [u, v] = N.xy(t); return Math.abs(x - u) + Math.abs(y - v) >= 2; }));
                if (!free.length) { ok = false; break; } at[id] = pick(free); taken.push(at[id]);
            }
            if (!ok) continue;
            const block = new Set(); while (block.size < blocks) { const c = Math.floor(rnd() * SIZE); if (!taken.includes(c)) block.add(c); }
            const r = solve(at, legs, [...block], { budget: 2500, cap: 24 }); if (!r || r.total < 4 + legs.length) continue;
            const free = legs.reduce((n, l) => { const [x, y] = N.xy(at[l.from]), [u, v] = N.xy(at[l.to]); return n + Math.abs(x - u) + Math.abs(y - v) - 1; }, 0);
            const bend = r.low - free, clash = r.total - r.low; // bend: around bones; clash: because lines may not cross
            const value = Math.min(bend, 6) + 2.2 * Math.min(clash, 4) - (r.count > 12 ? 4 : r.count / 6) + (hard < 3 ? -r.total / 3 : Math.min(r.total, 22) / 8);
            if (bend + clash < wantBend) continue;
            if (!best || value > best.value) best = { value, at, block: [...block].sort((a, b) => a - b), r, bend, clash };
        }
        const { at, block, r } = best, cells = r.paths.flat(), b = { routes, paths: r.paths };
        // Sheaths: none at first, then fewer than there are pieces, so the player chooses the line that must be quick.
        const share = hard === 0 ? 0 : routes.length > 1 ? 0.5 : hard < 4 ? 1 : 0.7, sheaths = Math.round(cells.length * share);
        const wrap = new Set(); // the quick route first (a withdrawal before the feeling), the shared part before all
        const weight = r.paths.map((_, i) => routes.reduce((n, q, j) => n + (q.legs.includes(i) ? 2 + (j === 0 ? 1 : 0) : 0), 0));
        [...r.paths.keys()].sort((x, y) => weight[y] - weight[x]).forEach((i) => r.paths[i].forEach((c) => { if (wrap.size < sheaths) wrap.add(c); }));
        const slack = hard < 6 ? 2 : 1, limit = timeOf(b, wrap).map((t) => t + (hard === 0 ? 3 : slack));
        return { at, block, sheaths, limit, par: r.total, answer: r.paths, wrap: [...wrap], info: `${cases} total ${r.total} ways ${r.count} bend ${best.bend} clash ${best.clash} sheaths ${sheaths} limit ${limit}` };
    }
}

if (!isMainThread && workerData?.jobs) for (const [d, k] of workerData.jobs) parentPort.postMessage([d, k, make(d, k)]);
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const days = N.DAYS.map(() => []), jobs = N.DAYS.flatMap((day, d) => day.list.map((_, k) => [d, k])), n = Math.min(jobs.length, availableParallelism());
    Promise.all(Array.from({ length: n }, (_, w) => new Promise((done, fail) => {
        new Worker(fileURLToPath(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % n === w) } }).on('message', ([d, k, l]) => { days[d][k] = l; }).on('error', fail).on('exit', done);
    }))).then(() => {
    days.flat().forEach((l, i) => { console.log(i + 1, l.info); delete l.info; });
    const body = days.map((d) => '[\n' + d.map((l) => JSON.stringify(l)).join(',\n') + '\n]').join(',');
    writeFileSync('public/g/nerve-path/levels.js', `/* Made by tools/games/nerve-path-levels.mjs, which also solves every board. Do not edit by hand. Cells: y * 7 + x. */\n(function (root, days) { if (typeof module === 'object' && module.exports) module.exports = days; else root.NerveLevels = days; })(typeof self !== 'undefined' ? self : this, [${body}]);\n`);
    });
}
