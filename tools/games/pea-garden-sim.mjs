// Người chơi máy cho Chip Trồng Vườn Đậu: làm lần lượt từng yêu cầu, đo số phút để đủ 30 sao mỗi vụ.
//   node tools/games/pea-garden-sim.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const P = createRequire(import.meta.url)('../../public/g/pea-garden/core.js');

/** Repeatable numbers between 0 and 1. */
export function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Plays the season in s until every task is done or time runs out. Costs of thinking: 9 s for a cross, 20 s for a gene or a field step. */
export function playSeason(s, limit = 3600, rnd = dice(7)) {
    const log = []; let t0 = s.time;
    const d = P.season(s), het = (x) => !x.open.length && x.g.every((p) => p[0] !== p[1]);
    const wait = (sec, taps = 0) => { for (let i = 0; i < sec * 4; i++) { P.step(s, 0.25); if (taps && i % Math.max(1, Math.round(4 / taps)) === 0) { const k = s.plots.findIndex(Boolean); P.water(s, k); } done(); } };
    const done = () => { let t; while ((t = P.check(s))) { log.push([t.id, Math.round(s.time)]); } };
    const put = (id) => { if (s.plots.includes(id)) return; let k = s.plots.indexOf(null); if (k < 0) k = s.plots.length - 1; P.plant(s, k, id); };
    const line = (f) => s.lines.find(f);
    const cross = (a, b, guess = true) => { const q = P.question(s, P.lineOf(s, a), P.lineOf(s, b)); if (q && guess && P.answer(s, q, q.p)) P.reward(s); wait(9); return P.sow(s, a, b, rnd); };
    /** Breed until a line fits: cross all pairs on the way, testing groups by their young. */
    const breed = (fits) => {
        const have = line(fits); if (have) return have.id;
        for (let round = 0; round < 6; round++) for (const a of s.lines.slice()) for (const b of s.lines.slice()) {
            if (a.id > b.id || (a !== b && P.isPure(a) && P.isPure(b) && line(het))) continue;
            const r = cross(a.id, b.id);
            for (let i = 0; i < r.classes.length; i++) { if (!r.n[i]) continue; const list = P.picks(s, r, i, rnd); if (list.some((x) => x.open.length)) { P.progeny(s, list); wait(4); } const hit = list.find(fits) || (!line(het) && list.find(het)); if (hit) { const id = P.addLine(s, hit.g, hit.open).id; if (fits(hit)) return id; } }
        }
        throw new Error('no line for ' + JSON.stringify(P.task(s)));
    };
    while (P.task(s) && s.time - t0 < limit) {
        const t = P.task(s), at = s.task;
        const spend = () => { const tools = Object.keys(P.TOOLS).sort((a, b) => P.toolCost(s, a) - P.toolCost(s, b)); const left = t.kind === 'supply' ? (t.n - s.supply) / Math.max(0.01, P.supplyRate(s)) : 60; if (t.kind === 'plots') P.buyPlot(s); else if (t.kind === 'tools' || left > 25) { for (const k of tools) if (P.buyTool(s, k)) return; if (P.plotCost(s) < s.seeds) P.buyPlot(s); } };
        if (t.kind === 'water') wait(3, 4);
        else if (t.kind === 'tools' || t.kind === 'plots') { spend(); wait(1, 1); }
        else if (t.kind === 'code') { wait(20); s.codes[t.code] = 1; }
        else if (t.kind === 'field') { while (P.fieldAct(s)) wait(4); wait(12); P.fieldAnswer(s, P.fieldStep(s).right); }
        else if (t.kind === 'solved') { const m = line((x) => x.m && x.open.length), low = line((x) => P.geno(x.g) === '00'); cross(m.id, low.id); }
        else if (t.kind === 'supply') { const id = line((x) => P.isPure(x) && P.matches(x.g, d.loci, t.want))?.id ?? breed((x) => P.isPure(x) && P.matches(x.g, d.loci, t.want)); s.plots = s.plots.map(() => id); spend(); wait(1, 1); }
        else if (t.kind === 'have') put(breed((x) => (t.het ? !x.open.length && t.het.every((l) => { const p = x.g[d.loci.indexOf(l)]; return p[0] + p[1] === 1; }) : P.matches(x.g, d.loci, t.want) && (!t.pure || (!x.open.length && P.isPure(x))))));
        else if (t.kind === 'found') { const f = line((x) => !P.isPure(x) && !x.open.length), r = cross(f.id, f.id); r.classes.forEach((c, i) => { if (c.look[0] === 1) P.progeny(s, P.picks(s, r, i, rnd)); }); put(line((x) => P.isPure(x) && P.matches(x.g, d.loci, t.want)).id); }
        else if (t.kind === 'right') { const all = s.lines.flatMap((a) => s.lines.filter((b) => b.id >= a.id).map((b) => [a, b])).find(([a, b]) => P.question(s, a, b)); cross(all[0].id, all[1].id); }
        else if (t.did === 'why') { wait(10); s.did.why = 1; }
        else if (t.did === 'pure') cross(s.lines[0].id, s.lines[1].id, false);
        else if (t.did === 'test') { const x = d.mystery ? line((y) => y.m) : line(het); cross(x.id, line((y) => P.geno(y.g) === '00').id, false); }
        else { const x = line((y) => !y.open.length && !P.isPure(y)); cross(x.id, x.id, false); }
        done(); if (s.task === at && s.time - t0 > limit) break;
    }
    return { log, minutes: (s.time - t0) / 60 };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const s = P.fresh();
    P.SEASONS.forEach((d, i) => { if (i) P.start(s, i); const r = playSeason(s); console.log(d.id, `${s.stars}/30`, `${r.minutes.toFixed(1)} phút`, `×${P.mult(s).toFixed(1)}`, r.log.map((x) => x.join(' ')).join(' · ')); P.finish(s); });
    for (const i of [0, 4]) { P.start(s, i); const r = playSeason(s); console.log('chơi lại', P.season(s).id, `${s.stars}/30`, `${r.minutes.toFixed(1)} phút, ${P.lines(s)} giống`); P.finish(s); }
}
