// Người chơi máy của Chip Và Xe Tăng Tí Hon: đo độ khó, độ dài lượt và điểm theo tay nghề.
//   node tools/games/organ-tank-sim.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const P = createRequire(import.meta.url)('../../public/g/organ-tank/core.js');

/** The captain of the germs, played by rules: it takes the shortest way and shoots when it sees a tank. */
export function captain(s, side = 0) {
    const r = s.rival, x = Math.round(r.x), y = Math.round(r.y), t = s.tanks[0]; let best = 'down', bd = 1e9;
    for (const k of side % 2 ? ['left', 'right', 'down', 'up'] : ['right', 'left', 'down', 'up']) { const a = x + P.DIRS[k][0], b = y + P.DIRS[k][1]; if (a >= 0 && b >= 0 && a < P.COLS && b < P.ROWS && s.dist[b][a] < bd) { bd = s.dist[b][a]; best = k; } }
    return { dir: best, fire: Math.abs(t.x - r.x) < 0.6 || Math.abs(t.y - r.y) < 0.6 };
}
export function play(mode, organ, skill, { idle = false, side = 0 } = {}) {
    const s = P.create(mode, organ), mem = [{}, {}], at = [];
    for (let i = 0; i < 60 * 60 * 20; i++) {
        const list = idle ? [] : s.tanks.map((_, k) => P.bot(s, k, skill, mem[k])); if (list.some((q) => q.guard)) P.useGuard(s); if (s.rival) list.rival = captain(s, side);
        P.step(s, 1 / 60, list);
        if (s.phase === 'clear') { at.push(Math.round(s.t) + 's/' + s.hearts); if (!P.next(s)) break; } else if (s.phase !== 'play') break;
    }
    return { phase: s.phase, organs: s.cleared, score: s.score, seconds: Math.round(s.t), best: s.best, pops: s.pops, hearts: s.hearts, at: at.join(' ') };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const show = (name, r) => console.log(name.padEnd(12), r.phase, 'organs', r.organs, 'score', r.score, r.seconds + 's', 'chain', r.best, r.at, r.hearts);
    for (const k of [0, 0.2, 0.4, 0.7, 1]) show('solo ' + k, play('solo', 0, k));
    for (let o = 0; o < 6; o++) show('from ' + P.ORGANS[o].id, play('solo', o, 0.4));
    show('idle', play('solo', 0, 0, { idle: true })); for (const k of [0.2, 1]) show('coop ' + k, play('coop', 0, k)); for (const k of [0, 0.4, 1]) for (const side of [0, 1]) show('duel ' + k, play('duel', 0, k, { side }));
}
