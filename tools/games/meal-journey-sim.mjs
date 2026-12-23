// Người chơi máy cho Chip Du Lịch Trong Bụng: đo nhịp chơi (docs/nghiep-vu/86-meal-journey.md).
//   node tools/games/meal-journey-sim.mjs [số bữa]
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../../public/g/meal-journey/core.js');
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Follows the task card, taps a dish about every 1.5 s and a dropper about every 2 s, buys what pays itself back first. */
export function playMeal(s, maxSeconds, log = () => {}, stopAt = 0, asks = {}) {
    const tasks = [], first = {};
    let lastBuy = 0, longest = 0;
    for (let i = 0; i < maxSeconds * 4; i++) {
        const t = i / 4;
        P.step(s, 0.25);
        const want = P.task(s), dishes = P.meal(s.meal).dishes;
        const eat = asks.eat ?? 6, drop = asks.drop ?? 8;
        if (i % eat === 0) {
            const c = P.counts(s), low = P.KIND_IDS.filter((k) => P.worth(s, k) > 0).sort((a, b) => c[a] - c[b])[0];
            const d = [...dishes].sort((a, b) => b[1].filter((k) => k === low).length - a[1].filter((k) => k === low).length)[0];
            P.bite(s, d[0]);
        }
        if (i % drop === 0) { const id = P.DOSES.find((x) => s.n[x] && !s.wait[x] && P.targets(s, x).length); if (id) P.dose(s, id); }
        if (want?.id === 'stretch') s.did.stretch = 1;
        for (let q; (q = P.finishTask(s));) { tasks.push({ id: q.id, t, stars: s.stars }); log(`  ${clock(t)} ★${s.stars} ${q.id}`); }
        if (stopAt && s.stars >= stopAt && P.canEnd(s)) return { t, first, longest, tasks };
        const income = Math.max(0.5, P.biteWorth(s) * Math.max(0.27, s.sticks ? 1 / P.STICKS.every[s.sticks] : 0));
        const bought = (id) => { longest = Math.max(longest, t - lastBuy); lastBuy = t; if (first[id] === undefined) { first[id] = t; log(`  ${clock(t)} ${id}`); } };
        const sc = P.sticksCost(s);
        if (sc !== null && sc <= s.food * (want?.id === 'sticks' ? 1 : 0.5)) { P.buySticks(s); bought('sticks' + s.sticks); continue; }
        const g = P.guide(s);
        if (g?.at === 'helper') { if (P.buy(s, g.id, 1)) { bought(g.id); continue; } if (P.cost(s, g.id, 1) < income * 30) continue; }
        const opts = P.IDS.map((id) => {
            const c = { ...s, n: { ...s.n, [id]: s.n[id] + 1 } };
            let gain = P.biteWorth(c) - P.biteWorth(s);
            if (id === 'bile' && !s.n.lipase) gain = P.value('bile', 1);
            return { id, price: P.cost(s, id, 1), gain };
        }).filter((o) => o.gain > 0).sort((a, b) => (Math.max(0, a.price - s.food) / income + a.price / a.gain) - (Math.max(0, b.price - s.food) / income + b.price / b.gain));
        if (opts[0] && opts[0].price <= s.food) { P.buy(s, opts[0].id, 1); bought(opts[0].id); }
    }
    return { t: maxSeconds, first, longest, tasks };
}
if (process.argv[1]?.endsWith('meal-journey-sim.mjs')) {
    const s = P.fresh();
    for (let d = 1; d <= Number(process.argv[2] || 5); d++) {
        console.log(`Bữa ${d} (${s.meal}, ${s.recipes} công thức)`);
        const r = playMeal(s, 3600, console.log, 30), e = P.end(s);
        console.log(`  xong lúc ${clock(r.t)}, chờ lâu nhất ${Math.round(r.longest)} giây, ${e?.score} sao, +${e?.recipes} công thức, sổ ${P.seenAll(s)}/${P.SEEN_TOTAL}`);
        P.start(s, [...P.MEALS].reverse().find((m) => P.mealOpen(s, m.id)).id);
    }
}
