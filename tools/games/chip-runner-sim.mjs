// Người chơi máy của game chạy và bắn: đo độ khó, độ dài lượt và điểm theo tay nghề.
//   node tools/games/chip-runner-sim.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const P = createRequire(import.meta.url)('../../public/g/chip-runner/core.js');

export function play(mode, organ, skill, { idle = false, immortal = false } = {}) {
    const s = P.create(mode, organ), mem = [{}, {}], at = [], why = {}; let t0 = 0, hurts = 0, stuck = 0, bossAt = 0;
    for (let i = 0; i < 60 * 60 * 20; i++) {
        const x = s.runners[0].x;
        for (const e of P.step(s, 1 / 60, idle ? [] : s.runners.map((_, k) => P.bot(s, k, skill, mem[k])))) { if (e.type === 'hurt') { hurts++; why[e.why] = (why[e.why] || 0) + 1; } if (e.type === 'boss') bossAt = s.t; }
        if (immortal && s.hearts < 3) s.hearts = 6; if (Math.abs(s.runners[0].x - x) < 0.001) stuck++; else stuck = 0; if (stuck > 60 * 60) return { phase: 'stuck', organs: s.cleared, organ: s.organ, x, score: s.score, seconds: Math.round(s.t) };
        if (s.phase === 'clear') { at.push(`${P.ORGANS[s.organ].id}:${Math.round(bossAt - t0)}+${Math.round(s.t - bossAt)}s/${hurts}`); t0 = s.t; hurts = 0; if (!P.next(s)) break; } else if (s.phase !== 'play') break;
    }
    return { phase: s.phase, organs: s.cleared, score: s.score, seconds: Math.round(s.t), best: s.best, pops: s.pops, at: at.join(' '), x: s.runners[0].x, organ: s.organ, why };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const show = (name, r) => console.log(name.padEnd(12), r.phase, 'organs', r.organs, 'score', r.score, r.seconds + 's', 'chain', r.best, r.at, '| end', r.organ, Math.round(r.x), JSON.stringify(r.why || {}));
    for (const k of [0, 0.25, 0.5, 0.75, 1]) show('solo ' + k, play('solo', 0, k));
    for (let o = 0; o < 6; o++) show('from ' + P.ORGANS[o].id, play('solo', o, 0.6));
    show('idle', play('solo', 0, 0, { idle: true })); show('immortal', play('solo', 0, 0.6, { immortal: true })); show('coop 0.6', play('coop', 0, 0.6));
}
