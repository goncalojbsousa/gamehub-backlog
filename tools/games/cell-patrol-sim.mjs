// Người chơi máy của Tuần Tra Tế Bào: đo độ khó, độ dài lượt và điểm theo tay nghề, hai cỡ màn hình.
//   node tools/games/cell-patrol-sim.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const P = createRequire(import.meta.url)('../../public/g/cell-patrol/core.js');

export function play(mode, boss, aspect, skill, { idle = false, max = 60 * 60 * 15 } = {}) {
    const s = P.create(mode, boss, aspect), mem = [{}, {}], at = [];
    for (let i = 0; i < max; i++) {
        P.step(s, 1 / 60, idle ? [] : s.heroes.map((_, k) => P.bot(s, k, skill, mem[k])));
        if (s.phase === 'clear') { at.push(`${Math.round(s.time)}s/${s.awake}`); if (!P.next(s)) break; } else if (s.phase === 'over') break;
    }
    return { phase: s.phase, bosses: s.cleared, score: s.score, seconds: Math.round(s.t), chain: s.best, at };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    for (const aspect of [0.52, 1.75]) for (const skill of [0, 0.25, 0.5, 0.75, 1]) { const r = play('solo', 0, aspect, skill); console.log('solo', aspect, 'skill', skill, r.phase, 'bosses', r.bosses, 'score', r.score, r.seconds + 's', 'chain', r.chain, r.at.join(' ')); }
    console.log('idle', play('solo', 0, 0.52, 0, { idle: true }));
    for (const skill of [0.25, 0.75]) console.log('coop', skill, play('coop', 0, 0.52, skill));
}
