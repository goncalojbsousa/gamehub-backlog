// Người chơi máy cho Chip Nối Mạch Carbon: đo nhịp chơi (docs/nghiep-vu/83-carbon-chain.md).
//   node tools/games/carbon-chain-sim.mjs [số mẻ]
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../../public/g/carbon-chain/core.js');
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Follows the "Go to" button, buys what pays back first, and needs 6 seconds for each carbon or group on the bench. */
export function playBatch(s, maxSeconds, log = () => {}, stopAt = 0) {
    const first = {}, tasks = [];
    let busy = 0, making = null, lastBuy = 0, longest = 0;
    const bought = (t) => { longest = Math.max(longest, t - lastBuy); lastBuy = t; };
    for (let t = 0; t < maxSeconds; t += 0.25) {
        for (const e of P.step(s, 0.25)) if (e.type === 'drift') P.takeDrift(s);
        for (let q; (q = P.finishTask(s));) { tasks.push({ id: q.id, t, stars: s.stars }); log(`  ${clock(t)} ★${s.stars} ${q.id}`); }
        if (stopAt && s.stars >= stopAt && P.canPack(s)) return { t, first, longest, tasks };
        if (!stopAt && !P.task(s) && P.canPack(s)) return { t, first, longest, tasks };
        if (making) { // hands are on the bench: the workshop runs by itself
            busy -= 0.25; if (busy > 0) continue;
            s.mol = P.mol(P.substance(making).build.b, P.substance(making).build.g); P.check(s); making = null;
        }
        if (Math.floor(t * 4) % (t < 60 ? 1 : 4) === 0) P.tap(s);
        const g = P.guide(s);
        const next = g?.at === 'bench' ? g.id : P.POLYMERS.filter((p) => !P.openPoly(s, p.id) && s.total >= p.cost * 0.35).map((p) => P.nextTarget(s))[0];
        if (next && (g?.at === 'bench' || !s.book[next])) { making = next; const b = P.substance(next).build; busy = 6 * (b.g.length + b.g.flat().length + b.b.filter((x) => x > 1).length); continue; }
        if (g?.at === 'way') { P.setWay(s, P.WAYS.find((w) => w !== s.way)); P.setWay(s, 'open'); }
        if (g?.at === 'thing') P.make(s, g.id, P.THINGS[g.id].find((id) => s.n[id] >= P.MAKE_AT));
        if (P.machineCost(s) !== null && P.machineCost(s) < s.pts * 0.25) P.buyMachine(s);
        const best = P.WAYS.map((w) => [w, P.rate({ ...s, way: w })]).sort((a, b) => b[1] - a[1])[0][0]; if (t > 240) P.setWay(s, best);
        const now = P.rate(s) + P.tapValue(s);
        if (g?.at === 'poly' && P.cost(s, g.id, 1) < now * 40) { if (P.buy(s, g.id, 1)) { bought(t); first[g.id] ??= t; } continue; }
        const options = P.POLYMERS.filter((p) => P.openPoly(s, p.id)).map((p) => ({ id: p.id, price: P.cost(s, p.id, 1), gain: P.preview(s, p.id, 1).reduce((a, b) => b - a) }))
            .concat(P.POLYMERS.filter((p) => P.shapeOpen(s, p.id)).map((p) => ({ id: p.id, shape: true, price: P.shapeCost(p.id), gain: P.preview(s, p.id, 0, true).reduce((a, b) => b - a) })));
        const o = options.sort((a, b) => (Math.max(0, a.price - s.pts) / now + a.price / a.gain) - (Math.max(0, b.price - s.pts) / now + b.price / b.gain))[0];
        if (o && o.price <= s.pts) { if (o.shape) P.buyShape(s, o.id); else P.buy(s, o.id, 1); bought(t); if (!first[o.id]) { first[o.id] = t; log(`  ${clock(t)} ${o.id}`); } }
    }
    return { t: maxSeconds, first, longest, tasks };
}

if (process.argv[1]?.endsWith('carbon-chain-sim.mjs')) {
    const s = P.fresh(); let all = 0;
    for (let d = 1; d <= Number(process.argv[2] || 5); d++) {
        console.log(`Mẻ ${d} (${s.place}, ${s.pellets} hạt tái sinh)`);
        const r = playBatch(s, 3 * 3600, d === 1 ? console.log : undefined); all += r.t; const sum = P.pack(s);
        console.log(`  xong lúc ${clock(r.t)} (tổng ${clock(all)}), chờ lâu nhất ${Math.round(r.longest)} giây, ${sum?.score} sao, +${sum?.pellets} hạt, ${P.pages(s)}/${P.PAGES} trang`);
        P.start(s, [...P.PLACES].reverse().find((h) => P.placeOpen(s, h.id)).id);
    }
    for (const [c, h] of [[0, 'kitchen'], [3, 'yard'], [12, 'grove'], [30, 'village'], [80, 'paddy'], [400, 'kitchen']]) { const q = P.fresh(); q.pellets = c; P.start(q, h); const r = playBatch(q, 3600, () => {}, P.MAX_STARS); console.log(h, c, clock(r.t), q.stars); }
}
