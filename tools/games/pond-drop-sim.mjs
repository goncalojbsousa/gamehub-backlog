// Người chơi máy cho Giọt Nước Ao: đo nhịp chơi (docs/nghiep-vu/74-pond-drop.md).
//   node tools/games/pond-drop-sim.mjs [số giọt]
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../../public/g/pond-drop/core.js');

let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Buys whatever pays itself back first; saves up a little for something better. Taps 3/s for the first minute, then 1/s. */
export function playDrop(s, maxSeconds, log = () => {}, stopAt = 0) {
    const first = {};
    const tasks = [];
    let lastBuy = 0, longest = 0;
    for (let t = 0; t < maxSeconds; t += 0.25) {
        for (const e of P.step(s, 0.25, rnd)) if (e.type === 'leaf') P.takeLeaf(s);
        if (Math.floor(t * 4) % (t < 60 ? 1 : 4) === 0) P.tap(s, rnd);
        const want = P.task(s);
        if (want?.id === 'water') { P.setEnv(s, 'leaf'); P.setEnv(s, 'sun'); }
        for (let q; (q = P.finishTask(s));) { tasks.push({ id: q.id, t, stars: s.stars }); log(`  ${clock(t)} ★${s.stars} ${q.id}`); }
        if (stopAt && s.stars >= stopAt && P.canPack(s)) return { t, first, longest, tasks };
        const now = P.rate(s) + P.tapValue(s);
        // A player follows the task: buys what it asks for once it costs no more than a few seconds' work.
        if (P.dropperCost(s) !== null && P.dropperCost(s) < s.bio * 0.25) P.buyDropper(s);
        const h = P.habitat(s.habitat).task;
        const short = ['balance', 'chain'].includes(want?.id) && P.SPECIES.find((x) => P.preyMissing(s, x.id) > 0); // the row says "Thiếu N đàn"
        const ask = short ? short.id : want?.id === 'hunter' ? (s.n.bacteria < 6 ? 'bacteria' : 'paramecium') : want?.id === 'home' ? h.ids.find((id) => s.n[id] < h.each) : want?.id === 'chain' ? 'amoeba' : want?.id === 'kinds' || want?.id === 'web' ? P.SPECIES.find((x) => !s.n[x.id])?.id : null;
        if (ask && P.buy(s, ask, 1)) { longest = Math.max(longest, t - lastBuy); lastBuy = t; first[ask] ??= t; continue; }
        if (ask && (short || P.cost(s, ask, 1) < now * 25)) continue; // saving up
        const options = P.SPECIES.map((x) => {
            const copy = { ...s, n: { ...s.n, [x.id]: s.n[x.id] + 1 } };
            return { id: x.id, price: P.cost(s, x.id, 1), gain: P.rate(copy) - P.rate(s) };
        }).concat(P.SPECIES.filter((x) => P.traitOpen(s, x.id)).map((x) => {
            const copy = { ...s, traits: { ...s.traits, [x.id]: 1 } };
            return { id: x.id, trait: true, price: P.traitCost(x.id), gain: P.rate(copy) - P.rate(s) };
        })).filter((o) => o.gain > 0);
        options.sort((a, b) => (Math.max(0, a.price - s.bio) / now + a.price / a.gain) - (Math.max(0, b.price - s.bio) / now + b.price / b.gain));
        const o = options[0];
        if (o && o.price <= s.bio) {
            if (o.trait) P.buyTrait(s, o.id); else P.buy(s, o.id, 1);
            longest = Math.max(longest, t - lastBuy); lastBuy = t;
            if (!first[o.id]) { first[o.id] = t; log(`  ${clock(t)} ${o.id}`); }
        }
        if (!stopAt && P.canPack(s) && P.cystsFor(s) >= Math.max(3, s.cysts * 0.6)) return { t, first, longest, tasks };
    }
    return { t: maxSeconds, first, longest, tasks };
}

if (process.argv[1]?.endsWith('pond-drop-sim.mjs')) {
    const s = P.fresh();
    let all = 0;
    for (let d = 1; d <= Number(process.argv[2] || 6); d++) {
        console.log(`Giọt ${d} (${s.habitat}, ${s.cysts} bào nang)`);
        const r = playDrop(s, 3 * 3600, console.log);
        all += r.t;
        const sum = P.pack(s);
        console.log(`  hết giọt lúc ${clock(r.t)} (tổng ${clock(all)}), chờ lâu nhất ${Math.round(r.longest)} giây, điểm ${sum?.score}, +${sum?.cysts} bào nang, đột biến lợi ${sum?.good}`);
        console.log(`  (đặc điểm đã thấy ${P.seenAll(s)}/${P.SEEN_TOTAL})`);
        const best = [...P.HABITATS].reverse().find((h) => P.habitatOpen(s, h.id));
        P.start(s, best.id);
    }
}
