// Người chơi máy của Chip Ghép Phân Tử: đo nhịp chơi và số sao (docs/nghiep-vu/81-molecule-lab.md).
//   node tools/games/molecule-lab-sim.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const L = createRequire(import.meta.url)('../../public/g/molecule-lab/core.js');

/** Seconds a person needs, more or less, for the hands-on parts. */
const HANDS = { build: 14, balance: 25, ph: 45, metals: 25 };

/** Plays one session: follows the tasks, buys what pays back soonest, keeps sources ahead. log(second, what). */
export function playSession(s, seconds, log = () => {}, stop = () => false) {
    let busy = 0, t = 0;
    const answer = (id) => [...L.reaction(id).l, ...L.reaction(id).r].map((x) => x[1]);
    for (; t < seconds && !stop(s); t++) {
        if (busy > 0) busy--;
        else {
            const q = L.task(s), mol = L.MOLECULES.find((m) => !s.built[m.id] && m.atoms.every((a) => L.atomOpen(s, a)));
            const open = L.IDS.find((i) => !s.solved[i] && L.opened(s, i));
            const next = open && L.reaction(open).cost < Math.max(200, s.total * 4) ? open : null;
            if (q?.id === 'ph') { s.did.ph++; busy = HANDS.ph; }
            else if (q?.id === 'metals') { s.did.metals++; busy = HANDS.metals; }
            else if (next && L.needs(s, next)) { L.build(s, L.needs(s, next)); busy = HANDS.build; }
            else if (next) { L.solve(s, next, answer(next)); log(t, `cân bằng ${next}`); busy = HANDS.balance; }
            else if (mol && (made(s) < 5 || t > 300)) { L.build(s, mol.id); busy = HANDS.build; }
        }
        // Buying takes a moment and can go on between two other things.
        const now = L.income(s);
        let best = null;
        for (const id of L.IDS) if (s.solved[id]) {
            const c = L.cost(s, id, 1), gain = L.income(s, { id, k: 1 }) - now;
            if (gain > 0 && (!best || c / gain < best.pay)) best = { id, c, pay: c / gain };
            const lack = L.shortOf(s, id);
            if (lack) { const src = L.sourceOf(lack); if (s.solved[src] && L.cost(s, src, 1) <= s.samples) L.buy(s, src, 1); }
            if (L.buyBoost(s, id)) log(t, `tăng tốc ${id}`);
        }
        const q = L.task(s), aim = q && { flasks: 'fes', black: 'copper', blue: 'copperacid', home: L.home(s.home).task[0] }[q.id];
        if (aim && s.solved[aim] && L.cost(s, aim, 1) <= s.samples) { if (!s.n[aim]) log(t, `bình ${aim} đầu tiên`); L.buy(s, aim, 1); }
        else if (best && best.c <= s.samples) { if (!s.n[best.id]) log(t, `bình ${best.id} đầu tiên`); L.buy(s, best.id, 1); }
        if (busy <= 0) L.tap(s);
        L.step(s, 1);
        for (let d; (d = L.finishTask(s)); ) log(t, `★ ${d.id} (${s.stars})`);
    }
    return t;
}
const made = (s) => L.made(s);

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const first = L.fresh();
    playSession(first, 3600, (t, w) => console.log(mmss(t), w), (s) => s.stars >= L.MAX_STARS);
    console.log('trang sổ:', L.pagesFor(first));
    for (const [pages, home] of [[0, 'class'], [2, 'stone'], [6, 'copper'], [15, 'garden'], [200, 'class']]) {
        const s = L.fresh(); s.pages = pages; L.start(s, home);
        const t = playSession(s, 7200, undefined, (x) => x.stars >= L.MAX_STARS);
        console.log(`${pages} trang, ${home}: ${s.stars}/${L.MAX_STARS} sao sau ${mmss(t)}, thêm ${L.pagesFor(s)} trang`);
    }
}
