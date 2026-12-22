// Người chơi máy cho Chip Chăm Ruộng Lúa: đo nhịp chơi (docs/nghiep-vu/85-rice-field.md).
//   node tools/games/rice-field-sim.mjs [số vụ]
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../../public/g/rice-field/core.js');

/** The buy that pays back soonest: an organ, a hormone, or several chain links together (up to the next doubling). */
function plan(s) {
    const now = R.rate(s), out = [];
    const offer = (cost, after, act) => { if (after > now * 1.0001) out.push({ pay: cost / (after - now) + Math.max(0, cost - s.sugar) / now, act }); };
    const copy = () => ({ ...s, n: { ...s.n }, h: { ...s.h } });
    for (const h of R.HORMONES) if (!s.h[h.id] && s.stage >= h.stage) { const c = copy(); c.h[h.id] = 1; offer(h.cost, h.organ ? Math.max(R.rate(c), now * 1.3) : now * 1.02, () => R.buyHormone(s, h.id)); }
    for (const id of ['tiller', 'panicle']) if (R.open(s, id)) offer(R.cost(s, id), R.rateAfter(s, id), () => R.buy(s, id));
    const c = copy(); let cost = 0, first = null;
    for (let i = 0; i < 40; i++) { const id = R.weak(c); first ??= id; cost += R.cost(c, id); c.n[id]++; if (R.rate(c) > now * 1.0001) offer(cost, R.rate(c), () => R.buy(s, first)); }
    return out.sort((a, b) => a.pay - b.pay)[0] ?? { act: () => false };
}

/** Plays up to `limit` seconds or until all stars: taps, keeps the water right, reads leaf signs after 5 s, buys what pays back first. */
export function playCrop(s, limit = 3600, log = null) {
    let signAge = 0, wait = 0, longest = 0;
    for (let t = 0; t < limit; t++) {
        const taps = t < 60 ? 3 : 1;
        for (let i = 0; i < taps; i++) R.tap(s);
        const [lo, hi] = R.band(s);
        if (s.level < lo + 0.3) R.water(s, 1); else if (s.level > hi) R.water(s, -1);
        if (s.sign && ++signAge >= 5) { R.feed(s, s.sign); signAge = 0; }
        for (const l of R.LENSES) if (R.lensOpen(s, l.id) && (!s.did.lens || !s.seen['lens.' + l.id])) R.look(s, l.id);
        let bought = false;
        for (let k = 0; k < 12; k++) {
            const next = plan(s);
            if (!next.act()) break;
            bought = true;
        }
        wait = bought ? 0 : wait + 1; if (s.stage < 5 || !R.ready(s)) longest = Math.max(longest, wait);
        for (const e of R.step(s, 1)) if (log && (e.type === 'stage' || e.type === 'task')) log(t + 1, e, s);
        if (s.stars === R.MAX_STARS) return { seconds: t + 1, longest };
    }
    return { seconds: limit, longest };
}
if (process.argv[1]?.endsWith('rice-field-sim.mjs')) {
    const clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const s = R.fresh();
    for (let i = 0; i < (Number(process.argv[2]) || 6); i++) {
        console.log(`\nVụ ${i + 1} · ${s.region} · ${s.seeds} hạt giống`);
        const r = playCrop(s, 3600, i ? null : (t, e, x) => console.log(clock(t).padStart(6), e.type, e.id, Object.values(x.n).join('/'), Math.round(R.rate(x))));
        console.log(`${s.stars}/30 sao sau ${clock(r.seconds)}, chờ lâu nhất ${r.longest} giây, được ${R.seedsFor(s)} hạt giống`);
        R.harvest(s); const open = R.REGIONS.filter((x) => R.regionOpen(s, x.id)); R.crop(s, open[(i + 1) % open.length].id);
    }
}
