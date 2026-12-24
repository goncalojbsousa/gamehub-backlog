// Chip Ra Lệnh: finds the fewest blocks that solve each level, to check "par" (docs/nghiep-vu/109-chip-ra-lenh.md).
//   node tools/games/command-car-solve.mjs [chapter] [level] [--max=<most blocks tried>]
// Not a search over programs one by one: two pieces of program that move the car the same way from every place
// are one piece, so every program up to a size is covered. Written apart from the game's own runner on purpose.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const C = createRequire(import.meta.url)('../../public/g/command-car/core.js');
const FAIL = 65535;

function world(lv) {
    const n = lv.samples.length, all = (1 << n) - 1, states = [], index = new Map(), key = (s) => s.x + ',' + s.y + ',' + s.d + ',' + s.g;
    const add = (s) => { const k = key(s); if (!index.has(k)) { index.set(k, states.length); states.push(s); } return index.get(k); };
    add({ ...lv.start, g: 0 });
    const F = [], Lt = [], Rt = [];
    for (let i = 0; i < states.length; i++) {
        const s = states[i], x = s.x + C.DX[s.d], y = s.y + C.DY[s.d], at = C.sampleAt?.(lv, x, y) ?? lv.samples.findIndex((p) => p.x === x && p.y === y);
        F[i] = C.open(lv, x, y) ? add({ x, y, d: s.d, g: at >= 0 ? s.g | 1 << at : s.g }) : FAIL;
        Lt[i] = add({ ...s, d: (s.d + 3) % 4 }); Rt[i] = add({ ...s, d: (s.d + 1) % 4 });
    }
    const goal = states.map((s) => s.x === lv.goal.x && s.y === lv.goal.y);
    const cond = Object.fromEntries([...lv.conds].map((c) => [c, states.map((s) => C.test(lv, s, c))]));
    return { size: states.length, F: Uint16Array.from(F), L: Uint16Array.from(Lt), R: Uint16Array.from(Rt), goal, win: states.map((s, i) => goal[i] && s.g === all), cond };
}
const then = (a, b) => { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] === FAIL ? FAIL : b[a[i]]; return o; };
const text = (v) => String.fromCharCode.apply(null, v);
function until(w, v) {
    const o = new Uint16Array(w.size);
    for (let i = 0; i < w.size; i++) { let s = i, k = 0; while (s !== FAIL && !w.goal[s] && k++ <= w.size) s = v[s]; o[i] = s !== FAIL && w.goal[s] ? s : FAIL; }
    return o;
}
/** items[k]: single blocks of size k with what is inside them; seqs[k]: lists of blocks of size k. Each as [vector, text]. */
function pieces(w, pal, conds, most, call) {
    const seen = new Set(), items = [[]], seqs = [[[Uint16Array.from({ length: w.size }, (_, i) => i), '']]];
    seen.add(text(seqs[0][0][0]));
    for (let k = 1; k <= most; k++) {
        const it = [], known = new Set(), put = (v, t) => { const q = text(v); if (!known.has(q) && v.some((x) => x !== FAIL)) { known.add(q); it.push([v, t]); } };
        if (k === 1) { for (const m of 'FLR') if (pal.includes(m)) put(w[m], m); if (call) put(call, 'A'); }
        for (const [v, t] of k > 1 ? seqs[k - 1] : []) {
            if (pal.includes('n')) { let p = v; for (let n = 2; n <= C.LOOP_MAX; n++) { p = then(p, v); put(p, `${n}(${t})`); } }
            if (pal.includes('u')) put(until(w, v), `u(${t})`);
            if (pal.includes('i')) for (const c of conds) put(v.map((x, i) => w.cond[c][i] ? x : i), `i.${c}(${t})`);
        }
        if (pal.includes('e')) for (let a = 1; a < k - 1; a++) for (const [v, t] of seqs[a]) for (const [z, u] of seqs[k - 1 - a]) for (const c of conds) put(v.map((x, i) => w.cond[c][i] ? x : z[i]), `e.${c}(${t}:${u})`);
        items[k] = it;
        const list = [];
        for (let a = 1; a <= k; a++) for (const [v, t] of seqs[k - a]) for (const [x, u] of items[a]) { const o = then(v, x), q = text(o); if (!seen.has(q)) { seen.add(q); list.push([o, t + u]); } }
        seqs[k] = list;
    }
    return { items, seqs };
}
/** Fewest blocks from the start to a win, putting pieces one after another. */
function shortest(w, items, most) {
    const at = Array.from({ length: most + 1 }, () => new Map()), seen = new Set(); at[0].set(0, '');
    for (let c = 0; c <= most; c++) for (const [s, t] of at[c]) {
        if (w.win[s]) return { blocks: c, text: t };
        if (seen.has(s)) continue; seen.add(s);
        for (let k = 1; k < items.length && c + k <= most; k++) for (const [v, u] of items[k]) if (v[s] !== FAIL && !seen.has(v[s]) && !at[c + k].has(v[s])) at[c + k].set(v[s], t + u);
    }
    return null;
}
/** The fewest blocks, or null when nothing up to `most` blocks works. */
export function solve(lv, most) {
    const w = world(lv);
    for (let m = 1; m <= most; m++) { // deepen, so easy levels stay quick
        const { items, seqs } = pieces(w, lv.pal, lv.conds, m);
        let best = shortest(w, items, m); if (best) return best;
        if (!lv.pal.includes('A')) continue;
        for (let b = 2; b <= m - 2 && !best; b++) for (const [v, t] of seqs[b]) {
            const inside = lv.pal.includes('n') || lv.pal.includes('u') ? pieces(w, lv.pal, lv.conds, m - b, v) : pieces(w, lv.pal, '', 1, v), got = shortest(w, inside.items, m - b);
            if (got) { best = { blocks: got.blocks + b, text: got.text + '|' + t }; break; }
        }
        if (best) return best;
    }
    return null;
}
export { C };

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const nums = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number), cap = Number(process.argv.find((a) => a.startsWith('--max='))?.slice(6)) || 99;
    C.LEVELS.forEach((list, c) => list.forEach((lv, i) => {
        if (nums[0] && nums[0] !== c + 1 || nums[1] && nums[1] !== i + 1) return;
        const t = Date.now(), end = C.run(lv, C.parse(lv.sol)).end, got = solve(lv, Math.min(cap, end === 'win' ? lv.par : 9));
        console.log(`${c + 1}.${i + 1} Chip ${lv.sol} → ${end} ${lv.par} · fewest ${got ? got.blocks + '  ' + got.text : 'none up to ' + Math.min(cap, end === 'win' ? lv.par : 9)} · ${Date.now() - t} ms`);
    }));
}
