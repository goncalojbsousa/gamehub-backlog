// Máy chơi thử Chip Lai Giống Lúa: so các cách chơi để cân điểm.  node tools/games/rice-breeder-sim.mjs [số ván]
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('../../public/g/rice-breeder/core.js'), N = +process.argv[2] || 300;
/** Chọn cho từng ruộng thứ cho nhiều hạt nhất, chỉ dùng điều người chơi biết. */
export function plan(g, clever) {
    const w = C.now(g), used = new Set();
    w.forEach((x, p) => {
        let best = [C.REST, -1, false];
        for (const l of g.lines) if (l.many || !used.has(l.id)) for (const early of [false, true]) { const t = C.tests(x), guess = t && !l.known[t] ? C.crop(l.dna, x, early) * 0.6 : C.crop(l.dna, x, early); if (guess > best[0]) best = [guess, l.id, early]; }
        if (!clever) { const l = g.lines.filter((q) => q.many || !used.has(q.id)).sort((a, b) => C.base(b.dna) - C.base(a.dna))[0]; best = [0, l.id, false]; }
        if (best[1] >= 0) used.add(best[1]); C.put(g, p, best[1], best[2]);
    });
}
const worth = (d, w) => C.base(d) + w * C.TRAIT.filter((t) => C.has(d, t)).length;
export function play(ref, seed, style) {
    const g = C.create(ref, seed);
    while (!g.done) {
        while (style.breed && g.crosses) {
            let best = null;
            for (const a of g.lines) for (const b of g.lines) if (a.id < b.id && a.dna !== b.dna) {
                let top = ''; for (let i = 0; i < 24; i++) { const k = [a, b].find((l) => C.TRAIT.some((t) => C.TRAITS[t].at === i && C.has(l.dna, t))); top += k ? k.dna[i] : +C.FOUNDERS[a.dna[i]][i] >= +C.FOUNDERS[b.dna[i]][i] ? a.dna[i] : b.dna[i]; }
                const v = (worth(a.dna, style.w) + worth(b.dna, style.w)) / 2 * 0.8 + worth(top, style.w) * 0.45 - (g.pairs[[a.dna, b.dna].sort().join()] || 0) * 9; if (!best || v > best[0]) best = [v, a.id, b.id];
            }
            const p = C.cross(g, best[1], best[2]); if (!p) break; if (style.read) C.readDna(g);
            const eye = p.kids.map((k, i) => [p.read ? worth(k, style.w) : Math.round(C.base(k) / 10) * 10, i]).sort((a, b) => b[0] - a[0]); C.keep(g, eye[0][1]);
        }
        plan(g, style.clever); C.sow(g);
    }
    return g;
}
if (process.argv[1].endsWith('rice-breeder-sim.mjs')) {
    const styles = { 'không lai, gieo giống khoẻ nhất': {}, 'không lai, chọn giống theo mùa': { clever: true }, 'lai bằng mắt': { breed: true, clever: true, w: 12 }, 'lai có xem DNA': { breed: true, read: true, clever: true, w: 16 } };
    for (const mode of ['eight', 'long']) for (const [name, st] of Object.entries(styles)) { const r = Array.from({ length: mode === 'long' ? Math.min(N, 80) : N }, (_, i) => play({ mode }, i * 977 + 5, st)), t = r.map((g) => g.total).sort((a, b) => a - b); console.log(mode.padEnd(6), name.padEnd(34), 'giữa', t[t.length >> 1], ' thấp', t[0], ' cao', t.at(-1), ' mùa', r.map((g) => g.got.length).sort((a, b) => a - b)[r.length >> 1], ' 3 đặc tính', Math.round(100 * r.filter((g) => g.lines.some((l) => C.TRAIT.every((x) => C.has(l.dna, x)))).length / r.length) + '%'); }
    console.log('nền', C.FOUNDER.map((f) => f + C.base(C.pure(f))).join(' '), 'tốt nhất', 24 + [...Array(24).keys()].reduce((n, i) => n + Math.max(...Object.values(C.FOUNDERS).map((v) => +v[i])), 0));
    console.log('trị ở ba chỗ đặc tính', Object.values(C.TRAITS).map((t) => Object.values(C.FOUNDERS).map((v) => v[t.at]).join('')).join(' '));
}
