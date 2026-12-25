// Người chơi máy cho Chip Thăm Tế Bào Lá: đo nhịp chơi (docs/nghiep-vu/82-leaf-cell.md).
//   node tools/games/leaf-cell-sim.mjs [số tế bào]
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../../public/g/leaf-cell/core.js');
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Follows the task, widens the narrowest step, saves a little for enzymes. Taps 4/s in the first minute, then 1/s. */
export function playCell(s, maxSeconds, log = () => {}, stopAt = 0) {
    const tasks = [];
    let lastBuy = 0, longest = 0, readyAt = 0;
    const bought = (t) => { longest = Math.max(longest, t - lastBuy); lastBuy = t; };
    for (let t = 0; t < maxSeconds; t += 0.25) {
        for (const e of P.step(s, 0.25)) { if (e.type === 'ion') P.takeIon(s); if (e.type === 'phase') { log(`  ${clock(t)} chu kì: ${e.id}`); if (e.id === 'ready') readyAt = t; } }
        if (Math.floor(t * 4) % (t < 60 ? 1 : 4) === 0) P.tap(s);
        for (let q; (q = P.finishTask(s));) { tasks.push({ id: q.id, t, stars: s.stars }); log(`  ${clock(t)} ★${s.stars} ${q.id}`); }
        if (stopAt && s.stars >= stopAt && P.canDivide(s)) return { t, longest, tasks, readyAt };
        const now = P.rate(s) + P.tapValue(s), want = P.task(s), g = P.guide(s);
        const enz = P.IDS.filter((id) => P.enzymeOpen(s, id)).sort((a, b) => P.enzymeCost(a) - P.enzymeCost(b))[0];
        if (enz && P.enzymeCost(enz) <= s.bio) { P.buyEnzyme(s, enz); bought(t); continue; }
        if (enz && P.enzymeCost(enz) < now * 12) continue;
        if (g?.at === 'part' && want && (g.id === P.narrow(s) || P.cost(s, g.id, 1) < now * 25) && P.cost(s, g.id, 1) < now * 25) { if (P.buy(s, g.id, 1)) bought(t); continue; }
        const help = P.IDS.filter((id) => P.isHelp(id) && P.cost(s, id, 1) < now * 14)[0];
        const id = help || P.narrow(s);
        if (P.buy(s, id, 1)) bought(t);
    }
    return { t: maxSeconds, longest, tasks, readyAt };
}

if (process.argv[1]?.endsWith('leaf-cell-sim.mjs')) {
    const s = P.fresh();
    let all = 0;
    for (let d = 1; d <= Number(process.argv[2] || 6); d++) {
        console.log(`Tế bào ${d} (${s.place}, lá có ${s.cells} tế bào mới)`);
        const r = playCell(s, 3600, d < 3 ? console.log : () => {}, P.MAX_STARS);
        all += r.t;
        const n = JSON.stringify(s.n), seen = P.seenAll(s), sum = P.divide(s);
        console.log(`  chia lúc ${clock(r.t)} (chia được từ ${clock(r.readyAt)}, tổng ${clock(all)}), chờ lâu nhất ${Math.round(r.longest)} giây, sao ${sum?.score}, +${sum?.cells} tế bào, protein ${sum?.total.toExponential(1)}, ${n}, sổ ${seen}/${P.SEEN_TOTAL}`);
        P.start(s, [...P.PLACES].reverse().find((p) => P.placeOpen(s, p.id)).id);
    }
    for (const [cells, place] of [[0, 'window'], [3, 'long'], [12, 'short'], [30, 'bright'], [80, 'shade'], [400, 'window']]) {
        const c = P.fresh(); c.cells = cells; P.start(c, place); const r = playCell(c, 3600, () => {}, P.MAX_STARS);
        console.log(`${cells} tế bào, ${place}: ${c.stars} sao sau ${(r.t / 60).toFixed(1)} phút`);
    }
}
