// Máy chơi thử Chip Xây Làng Xanh để cân số: bấm bừa, chơi vội, và một kế hoạch xây được cải tiến dần. Không nằm trong game.
//   node tools/games/green-village-sim.mjs [làng v1,v2,...] [số lần cải tiến]
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('../../public/g/green-village/core.js'), all = [...Array(C.SIZE).keys()], pick = (r, a) => a[Math.floor(r() * a.length)];
/** Làm lần lượt từng việc, đủ gạch mới làm; việc không làm được nữa thì bỏ qua. */
export function follow(key, plan) { const g = C.fresh(key); let i = 0; while (g.day < C.DAYS) { while (i < plan.length) { const [is, k] = plan[i], no = C.why(g, is, k); if (no === 'bricks') break; if (!no) C.put(g, is, k); i++; } C.step(g); } return g; }
export function plan(key, r, rounds = 4000) {
    let now = [], top = 0; for (let i = 0; i < 150; i++) { const log = [], n = hasty(key, r, log).score; if (n > top) { top = n; now = log; } } let best = now, bestN = top; const land = C.mapOf(key).land, WEIGHT = ['house', 'house', 'house', 'road', 'road', 'tree', 'tree', 'shop', 'work', 'bus'];
    const near = (list) => { const used = [...C.mapOf(key).roads, ...list.map((a) => a[1])], base = pick(r, used); return pick(r, C.REACH[base]); };
    for (let n = 0; n < rounds; n++) {
        const next = now.map((a) => a); for (let m = 1 + Math.floor(r() * 3); m--;) { const x = r(), i = Math.floor(r() * (next.length + 1));
            if (x < 0.5 || !next.length) { const k = near(next); next.splice(i, 0, [land[k] === '~' ? 'road' : land[k] === '^' ? 'tree' : pick(r, WEIGHT), k]); } else if (x < 0.65) next.splice(i, 1); else if (x < 0.82) { const [a] = next.splice(Math.min(i, next.length - 1), 1); next.splice(Math.floor(r() * (next.length + 1)), 0, a); } else { const j = Math.min(i, next.length - 1); next[j] = r() < 0.5 ? [next[j][0], near(next)] : [pick(r, WEIGHT), next[j][1]]; } }
        const got = follow(key, next).score, heat = 60 * (1 - n / rounds); if (got >= top - heat * r()) { now = next.slice(0, 80); top = got; } if (got > bestN) { best = next; bestN = got; }
    } return best;
}
/** Người chơi vội: đặt cạnh đường đang có, không nhìn khói hay đông xe. */
export function hasty(key, r, log = []) { const g = C.fresh(key); while (g.day < C.DAYS) { for (let t = 0; t < 3; t++) { const is = pick(r, ['house', 'house', 'house', 'tree', 'shop', 'work', 'road', 'road']), o = C.look(g), ok = all.filter((k) => !C.why(g, is, k) && C.SIDE[k].some((q) => g.cells[q]?.is === 'road' && o.on[q])); if (ok.length) { const k = pick(r, ok); C.put(g, is, k); log.push([is, k]); } } C.step(g); } return g; }
export function random(key, r) { const g = C.fresh(key); while (g.day < C.DAYS) { for (let t = 0; t < 2; t++) C.put(g, pick(r, C.ITEMS), Math.floor(r() * C.SIZE)); C.step(g); } return g; }
export const tally = (g) => { const n = {}; for (const c of Object.values(g.cells)) n[c.is] = (n[c.is] ?? 0) + 1; return n; };
if (process.argv[1]?.endsWith('green-village-sim.mjs')) {
    const mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], many = [...Array(40).keys()];
    for (const key of (process.argv[2] ?? 'v1,v2,v3').split(',')) { const p = [3, 4].map((s) => follow(key, plan(key, C.rng(s), +(process.argv[3] ?? 4000)))).sort((a, b) => b.score - a.score), g = p[0], o = C.look(g); console.log(key, 'bừa', mid(many.map((s) => random(key, C.rng(s)).score)), 'vội', mid(many.map((s) => hasty(key, C.rng(s)).score)), 'kế hoạch', p.map((x) => x.score).join(' '), JSON.stringify(tally(g)), 'gạch', g.bricks, 'dân', o.pop, 'sạch', o.clean, 'mục tiêu', g.goal, 'xe', Object.keys(o.busy).length); }
}
