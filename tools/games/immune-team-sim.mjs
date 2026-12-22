// Người chơi máy của Đội Bạch Cầu: đo độ khó, độ dài lượt và điểm theo ba tay nghề, hai cỡ màn hình.
//   node tools/games/immune-team-sim.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const P = createRequire(import.meta.url)('../../public/g/immune-team/core.js');
const DT = 1 / 60;

export function play(mode, organ, aspect, skill, { idle = false, max = 60 * 60 * 20 } = {}) {
    const s = P.create(mode, organ, aspect), mem = [{}, {}], at = [];
    for (let i = 0; i < max; i++) {
        const rival = mode === 'duel' ? { x: Math.sin(s.t * 1.3) > 0 ? 1 : -1, send: true } : undefined;
        const inputs = idle ? [] : s.heroes.map((_, k) => P.bot(s, k, skill, mem[k])); inputs.rival = rival;
        P.step(s, DT, inputs);
        if (s.phase === 'clear') { at.push(Math.round(s.t) + 's/' + P.awake(s)); if (!P.next(s)) break; } else if (s.phase !== 'play') break;
    }
    return { phase: s.phase, organs: s.cleared, score: s.score, seconds: Math.round(s.t), best: s.best, eaten: s.eaten, at };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    for (const aspect of [0.5, 0.8, 1.6]) for (const skill of [0, 0.15, 0.3, 0.6, 1]) { const r = play('solo', 0, aspect, skill); console.log('solo', aspect, 'skill', skill, r.phase, 'organs', r.organs, 'score', r.score, r.seconds + 's', 'combo', r.best, r.at.join(' ')); }
    console.log('idle', play('solo', 0, 0.5, 0, { idle: true }));
    for (const skill of [0.3, 1]) console.log('coop', skill, play('coop', 0, 0.6, skill));
    for (const skill of [0, 0.3, 0.6, 1]) console.log('duel', skill, play('duel', 0, 0.6, skill));
}
