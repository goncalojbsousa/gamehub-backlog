// Người chơi máy cho Chip Hoà Cùng Nhịp Đập: đo nhịp chơi (docs/nghiep-vu/87-heart-beat.md).
//   node tools/games/heart-beat-sim.mjs
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../../public/g/heart-beat/core.js');

/** Chơi một ngày: làm theo yêu cầu, giữ nhịp vừa mức, mua món hoàn vốn nhanh nhất. Dừng khi hết giờ hoặc đủ sao. */
export function playDay(s, seconds, stopAt = Infinity) {
    const log = { t: 0, tasks: [], buys: 0, wait: 0, first: {} }, dt = 0.25;
    let lastBuy = 0;
    const dials = () => { const a = P.ACTS[s.act]; P.setHr(s, (a.hr[0] + a.hr[1]) / 2); P.setBr(s, (a.br[0] + a.br[1]) / 2); };
    for (let t = 0; t < seconds; t += dt) {
        log.t = t;
        if (t % (t < 60 ? 0.5 : 1) === 0) P.tap(s, false);
        P.step(s, dt, false);
        if (s.old && t > 1) P.takeOld(s);
        const q = P.task(s);
        if (q?.id === 'zone' || s.task > 2) dials();
        if (q?.id === 'trip' && t % 3 === 0) { if (s.trip < 0) P.tripStart(s); P.tripGo(s, P.TRIP[s.trip]); }
        if (q?.id === 'walk') P.setAct(s, 1); else if (q?.id === 'play' && s.n.muscle >= 5) P.setAct(s, 2); else if (s.guide || s.task >= 10) { if (s.act !== 2 && s.tired <= 0.02 && s.n.muscle >= 10) P.setAct(s, 2); else if (s.act === 2 && s.tired > 0.6) P.setAct(s, 0); else if (s.act === 1) P.setAct(s, 0); } else P.setAct(s, 0);
        for (let guard = 0; guard < 40; guard++) {
            const g = P.guideTo(s); let done = false;
            if (g?.at === 'up') done = P.buyTrait(s, g.id);
            const low = P.supply(s) < P.demand(s) + 1;
            if (!done && low) { const k = P.narrow(s); if (s.bio >= P.cost(s, k, 1)) done = P.buy(s, k, 1); }
            else if (!done) {
                const best = P.ORGANS.map((o) => { const [a, b] = P.preview(s, o.id, 1), c = P.cost(s, o.id, 1); return { id: o.id, c, pay: c / Math.max(1e-9, b - a) }; }).sort((a, b) => a.pay - b.pay)[0];
                const want = g?.at === 'net' && !P.isCrew(g.id) && P.cost(s, g.id, 1) < Math.max(s.bio, P.rate(s) * 25) ? g.id : best.id;
                if (s.bio >= P.cost(s, want, 1)) done = P.buy(s, want, 1);
            }
            if (!done) for (const p of P.PARTS) if (P.canTrait(s, p) && P.traitCost(p) < s.bio * 0.5) { done = P.buyTrait(s, p); break; }
            if (!done && P.guideCost(s) !== null && P.guideCost(s) < s.bio * 0.3) done = P.buyGuide(s);
            if (!done) break;
            log.buys++; log.wait = Math.max(log.wait, t - lastBuy); lastBuy = t;
        }
        for (const o of P.ORGANS) if (s.n[o.id] && log.first[o.id] === undefined) log.first[o.id] = Math.round(t);
        for (let f; (f = P.finishTask(s));) log.tasks.push({ id: f.id, t: Math.round(t) });
        if (s.stars >= stopAt) break;
    }
    return log;
}

if (process.argv[1]?.endsWith('heart-beat-sim.mjs')) {
    for (const [stamina, day] of [[0, 'school'], [4, 'bike'], [12, 'feast'], [30, 'hill'], [300, 'school']]) {
        const s = P.fresh(); s.stamina = stamina; P.start(s, day);
        const r = playDay(s, 1800, P.MAX_STARS);
        console.log(day, stamina, `sao ${s.stars}`, `${(r.t / 60).toFixed(1)} phút`, `chờ ${r.wait}s`, `sức bền +${P.staminaFor(s)}`, JSON.stringify(r.first), r.tasks.map((x) => `${x.id}:${x.t}`).join(' '));
        console.log('   ', JSON.stringify(s.n), JSON.stringify(s.lv), [0, 1, 2].map((a) => { const c = P.load(P.save(s, 1)); P.setAct(c, a); c.tired = 0; const z = P.ACTS[a]; P.setHr(c, (z.hr[0] + z.hr[1]) / 2); P.setBr(c, (z.br[0] + z.br[1]) / 2); return `${z.id} ${P.rate(c).toExponential(2)} (đủ ${P.fed(c).toFixed(2)})`; }).join(' · '));
    }
}
