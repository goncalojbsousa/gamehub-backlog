import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Ghép Phân Tử: ghép phân tử, cân bằng phản ứng, nuôi bình thí nghiệm. docs/nghiep-vu/81-molecule-lab.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-molecule-lab';
const DIR = 'public/g/molecule-lab/';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'stage.js', 'game.js'].map((f) => DIR + f);
const DOC = 'docs/nghiep-vu/81-molecule-lab.md';
const SOURCES = 'docs/nghiep-vu/81b-nguon-khoa-hoc-ghep-phan-tu.md';

type Pair = [string, string];
type Counts = Record<string, number>;
type Term = [string, number];
type State = { home: string; samples: number; total: number; task: number; stars: number; n: Counts; boost: Counts; solved: Counts; built: Counts; did: Counts; pages: number; sessions: number; best: number; bestBy: Counts; book: Counts; known: Counts; at: number };
type Table = { atoms: string[]; bonds: [number, number, number][] };
const require = createRequire(import.meta.url);
const L = require('../../' + DIR + 'core.js') as {
    MASS: Counts; HANDS: Counts; MOLECULES: { id: string; atoms: string[]; bonds: [number, number, number][] }[]; REACTIONS: { id: string; l: Term[]; r: Term[]; needs?: string; cost: number }[]; IDS: string[]; FED: string[]; FLOW: string[];
    HOMES: { id: string; at: number; helps: string[]; task: [string, number] }[]; TASKS: { id: string; stars: number }[]; MAX_STARS: number; AWAY_CAP: number; AWAY_RATE: number; CUPS: number[]; LIQUIDS: { id: string; ph: number }[]; METALS: string[]; BOOK_TOTAL: number;
    count(f: string): Counts; mass(f: string): number; weigh(id: string, c: number[]): { even: boolean; smallest: boolean; left: number; right: number; times: number }; table(): Table; addAtom(t: Table, e: string): boolean; join(t: Table, i: number, j: number): boolean; freeHands(t: Table, i: number): number;
    finished(t: Table, i: number): { id: string | null; atoms: number[] } | null; take(t: Table, l: number[]): number[]; phOf(a: number, b: number): number; neutral(s: State, a: number, b: number): boolean; rankMetals(s: State, o: string[]): boolean;
    reaction(id: string): { l: Term[]; r: Term[]; needs?: string }; fresh(): State; flow(s: State): { ratio: Counts; supply: Counts; want: Counts }; shortOf(s: State, id: string): string; sourceOf(f: string): string; uses(id: string): Term[]; income(s: State): number; opened(s: State, id: string): boolean; needs(s: State, id: string): string;
    solve(s: State, id: string, c: number[]): number; build(s: State, id: string): { first: boolean }; cost(s: State, id: string, k: number): number; maxBuy(s: State, id: string): number; buy(s: State, id: string, k: number): boolean; buyBoost(s: State, id: string): boolean; tap(s: State): number; step(s: State, t: number): void;
    away(s: State, t: number): { seconds: number; amount: number; capped: boolean }; task(s: State): { id: string; done: number; of: number } | null; finishTask(s: State): unknown; pagesFor(s: State): number; canClose(s: State): boolean; close(s: State): { score: number } | null; homeOpen(s: State, id: string): boolean; start(s: State, id: string): void; load(t: string): State | null; save(s: State, now: number): string; short(n: number, vi: boolean): string; span(a: number, b: number, vi: boolean): [string, string];
};
const X = require('../../' + DIR + 'text.js') as { MOLECULES: Record<string, { name: Pair; fact: Pair }>; REACTIONS: Record<string, { name: Pair; see: Pair; fact: Pair; boost: Pair; why: Pair; safe?: boolean }>; ADULT: Pair; RISK: Record<string, Pair>; IONS: Pair; FORMULA_NAMES: Record<string, Pair>; LIQUIDS: Record<string, Pair>; HOMES: Record<string, unknown>; TASKS: Record<string, Pair>; HOME_TASKS: Record<string, Pair>; HOW: Record<string, Pair>; FACTS: Pair[]; MODEL: Pair };
const answer = (id: string) => [...L.reaction(id).l, ...L.reaction(id).r].map((t) => t[1]);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

test('Chip Ghép Phân Tử is in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Chip Ghép Phân Tử');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-molecule-lab');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse']);
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const f of [...FILES, DOC, SOURCES, 'public/g/covers/molecule-lab.png', 'public/g/covers/molecule-lab.webp', 'public/g/covers/molecule-lab-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/molecule-lab.png').size < 60_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-molecule-lab\.title":\s*"[^"]*Chip[^"]*"/, code);
    const sql = read('prisma/migrations/20270122140000_own_game_molecule_lab/migration.sql');
    assert.match(sql, /\('g9k-molecule-lab', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['../g9k.js', '../shell.js', '../fx.js', '../clip.js', '../chip-coach.js', 'core.js', 'text.js', 'notes.js', 'stage.js', 'game.js']);
    const fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    const all = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f);
    // 30/12/2026: 300_000 → 304_000, the shared round recorder (clip.js) now lays a backdrop, joins stacked layers and follows a resize
    assert.ok(all.reduce((n, f) => n + statSync(f).size, 0) < 304_000);
    assert.ok(all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) < 150_000);
});

test('no network, no outside address, nothing for sale, nothing left to chance, no borrowed names', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|\bloot|\bchest|\bcrate|lucky|may mắn|quảng cáo|\bads?\b|crypto|\$\d|gacha|jackpot|\bufo\b|ma quỷ|alien|nobel/i, f);
        assert.doesNotMatch(text, /alchem|singularity|chopjohn/i, `${f} names someone else's game`);
        assert.doesNotMatch(text, /Chíp|Đã kiểm chứng/, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random|Date\.now/, 'the rules have no dice and no clock');
});

test('one round per session: it starts with the first thing done and ends with one whole score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\([^)]/g)?.length, 1, 'one place sends a score');
    assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1, 'starting over closes an open round without one');
    assert.match(js, /inRound = false; G9K\.roundEnd\(out\.score\);/);
    assert.match(js, /G9K\.ready\(\)/);
    assert.match(js, /if \(document\.hidden\) \{ last = 0; return; \}/, 'stops with the tab');
});

test('thirteen real reactions: every atom is there on both sides, with the smallest whole numbers', () => {
    assert.deepEqual(L.REACTIONS.map((r) => [...r.l, '→', ...r.r].map((t) => (typeof t === 'string' ? t : `${t[1]}${t[0]}`)).join(' ')), [
        '1Fe 1S → 1FeS', '2H2O → 2H2 1O2', '2Cu 1O2 → 2CuO', '1Zn 2HCl → 1ZnCl2 1H2', '1CuO 1H2SO4 → 1CuSO4 1H2O', '1CaCO3 → 1CaO 1CO2', '4Al 3O2 → 2Al2O3',
        '6CO2 6H2O → 1C6H12O6 6O2', '1Fe 1CuSO4 → 1FeSO4 1Cu', '1CaO 1H2O → 1Ca(OH)2', '1CuSO4 2NaOH → 1Cu(OH)2 1Na2SO4', '1Ca(OH)2 1CO2 → 1CaCO3 1H2O', '1FeCl3 3NaOH → 1Fe(OH)3 3NaCl',
    ]);
    for (const r of L.REACTIONS) {
        const k = answer(r.id), side = (list: Term[]) => list.reduce<Counts>((a, [f, n]) => { for (const [e, c] of Object.entries(L.count(f))) a[e] = (a[e] ?? 0) + c * n; return a; }, {});
        assert.deepEqual(Object.entries(side(r.l)).sort(), Object.entries(side(r.r)).sort(), r.id);
        assert.equal(k.reduce(gcd), 1, r.id);
        const w = L.weigh(r.id, k);
        assert.ok(w.smallest && w.left === w.right, r.id);
        const twice = L.weigh(r.id, k.map((x) => 2 * x));
        assert.ok(twice.even && !twice.smallest && twice.times === 2, r.id);
        assert.ok(!L.weigh(r.id, k.map(() => 0)).even, 'an empty scale is not an answer');
    }
    assert.deepEqual(L.count('Ca(OH)2'), { Ca: 1, O: 2, H: 2 });
    assert.equal(L.mass('CaCO3'), 100);
    assert.equal(L.mass('C6H12O6'), 180);
});

test('molecules: every hand is held, and the table knows each one however it is built', () => {
    assert.deepEqual(L.HANDS, { H: 1, O: 2, N: 3, C: 4, Cl: 1 });
    for (const m of L.MOLECULES) for (const flip of [false, true]) {
        const t = L.table(), n = m.atoms.length, at = (i: number) => (flip ? n - 1 - i : i);
        for (let i = 0; i < n; i++) assert.ok(L.addAtom(t, m.atoms[at(i)]));
        for (const [i, j, order] of flip ? [...m.bonds].reverse() : m.bonds) for (let k = 0; k < order; k++) { assert.equal(L.finished(t, at(i)), null, `${m.id} is not finished yet`); assert.ok(L.join(t, at(i), at(j))); }
        assert.equal(L.finished(t, 0)?.id, m.id);
        const c: Counts = {}; m.atoms.forEach((e) => (c[e] = (c[e] ?? 0) + 1));
        assert.deepEqual(Object.entries(c).sort(), Object.entries(L.count(m.id)).sort(), `${m.id}: formula and atoms agree`);
        assert.equal(L.join(t, 0, 1), false, 'no hand left');
        L.take(t, L.finished(t, 0)!.atoms); assert.equal(t.atoms.length, 0);
    }
});

test('same atoms joined another way are not called by the wrong name', () => {
    // H–O–O–H and H–C≡N hold every hand, but they are not in this notebook.
    for (const [atoms, links] of [[['H', 'O', 'O', 'H'], [[0, 1], [1, 2], [2, 3]]], [['H', 'C', 'N'], [[0, 1], [1, 2], [1, 2], [1, 2]]]] as const) {
        const t = L.table(); for (const e of atoms) L.addAtom(t, e);
        for (const [i, j] of links) assert.ok(L.join(t, i, j));
        assert.equal(L.finished(t, 0)?.id, null);
    }
    assert.match(read(DIR + 'game.js'), /sổ này không có chất đó/);
});

test('flasks feed each other by the numbers of the equations; short of supply they slow down and nothing is lost', () => {
    const s = L.fresh(); Object.keys(s.solved).forEach((i) => (s.solved[i] = 1));
    s.n.electro = 3; s.n.alu = 1;
    assert.equal(L.flow(s).ratio.alu, 1, '3 O2 for 4 Al');
    s.n.copper = 3;
    assert.equal(L.flow(s).ratio.alu, 0.5); assert.equal(L.shortOf(s, 'copper'), 'O2'); assert.equal(L.sourceOf('O2'), 'electro');
    s.n.electro = 6; assert.equal(L.shortOf(s, 'copper'), '');
    s.n.copperacid = 6; assert.equal(L.flow(s).ratio.copperacid, 1, 'one run of copper makes 2 CuO');
    s.n.copperacid = 12; assert.equal(L.flow(s).ratio.copperacid, 0.5);
    s.n.photo = 1; s.n.lime = 6; assert.equal(L.flow(s).supply.O2, 12, 'photosynthesis gives 6 O2');
    for (const id of L.IDS) for (const [f] of L.uses(id)) assert.ok(L.FLOW.indexOf(L.sourceOf(f)) < L.FLOW.indexOf(id), `${id} comes after what feeds it`);
    assert.deepEqual([...L.FLOW].sort(), [...L.IDS].sort());
});

test('pH follows a real strong acid and base: 2 at the start, 7 when they match, a jump around it', () => {
    assert.ok(Math.abs(L.phOf(200, 0) - 2) < 0.01);
    for (const a of L.CUPS) {
        assert.ok(Math.abs(L.phOf(a, a) - 7) < 0.001);
        assert.ok(L.phOf(a, a - 1) < 5 && L.phOf(a, a + 1) > 9, 'one drop makes the jump');
        for (let b = 1; b < a * 2; b++) assert.ok(L.phOf(a, b) > L.phOf(a, b - 1));
        const s = L.fresh(); assert.equal(L.neutral(s, a, 0), false); assert.equal(L.neutral(s, a, a - 1), false); assert.equal(L.neutral(s, a, a), true); assert.equal(s.did.ph, 1);
    }
    assert.deepEqual(L.LIQUIDS.map((q) => q.ph), [...L.LIQUIDS.map((q) => q.ph)].sort((x, y) => x - y));
    assert.deepEqual(L.METALS, ['Mg', 'Zn', 'Fe', 'Cu']);
    const s = L.fresh(); assert.equal(L.rankMetals(s, ['Zn', 'Mg', 'Fe', 'Cu']), false); assert.equal(L.rankMetals(s, [...L.METALS]), true);
});

test('buying: the shown price is what is paid, no overspending, only balanced reactions run', () => {
    const s = L.fresh(); s.samples = 1000;
    assert.equal(L.buy(s, 'fes', 1), false, 'not balanced yet');
    assert.equal(L.solve(s, 'fes', [2, 2, 2]), 0); assert.ok(L.solve(s, 'fes', [1, 1, 1]) > 0); assert.equal(L.solve(s, 'fes', [1, 1, 1]), 0, 'once');
    s.samples = 1000; const k = L.maxBuy(s, 'fes'), c = L.cost(s, 'fes', k);
    assert.ok(k > 0 && c <= 1000 && L.cost(s, 'fes', k + 1) > 1000);
    assert.ok(L.buy(s, 'fes', k)); assert.ok(Math.abs(s.samples - (1000 - c)) < 1e-9);
    assert.equal(L.needs(s, 'electro'), 'H2O'); assert.equal(L.solve(s, 'electro', [2, 2, 1]), 0); L.build(s, 'H2O'); assert.ok(L.solve(s, 'electro', [2, 2, 1]));
    assert.equal(L.opened(s, 'zinc'), false);
});

test('tasks: 30 stars, one at a time, given once; samples, pages and speed add nothing to the score', () => {
    assert.equal(L.MAX_STARS, 30);
    const s = L.fresh(); s.samples = s.total = 1e15; s.pages = 500; L.step(s, 1000);
    assert.equal(L.task(s)?.id, 'water'); assert.equal(L.finishTask(s), null); assert.equal(s.stars, 0);
    L.build(s, 'H2O'); assert.ok(L.finishTask(s)); assert.equal(s.stars, 1); assert.equal(L.finishTask(s), null);
    for (const q of L.TASKS) { assert.ok(q.id === 'home' || X.TASKS[q.id]?.every(Boolean), q.id); assert.ok(X.HOW[q.id]?.every(Boolean), q.id); }
    for (const h of L.HOMES) { assert.ok(X.HOME_TASKS[h.id] && X.HOMES[h.id]); assert.ok(L.IDS.indexOf(h.task[0]) <= L.IDS.indexOf('photo')); }
});

test('fair for newcomers: with no pages all stars are reached in one first session; with many there are no more', async () => {
    const { playSession } = (await import(new URL('../../tools/games/molecule-lab-sim.mjs', import.meta.url).href)) as { playSession(s: State, t: number, log?: () => void, stop?: (s: State) => boolean): number };
    for (const [pages, home] of [[0, 'class'], [2, 'stone'], [6, 'copper'], [15, 'garden'], [300, 'class']] as const) {
        const s = L.fresh(); s.pages = pages; L.start(s, home); assert.equal(s.home, home);
        const t = playSession(s, 1500, undefined, (x) => x.stars >= L.MAX_STARS);
        assert.equal(s.stars, 30, `${home} with ${pages} pages`); assert.ok(t > 200 && t < 900, `${home}: ${t} s`);
        assert.ok(L.canClose(s));
    }
});

test('a session ends with a whole score; pages, notebook and best stay; the bench starts over', () => {
    const s = L.fresh(); assert.equal(L.close(s), null, 'not before four reactions');
    for (const m of L.MOLECULES) L.build(s, m.id);
    for (const id of L.IDS.slice(0, 5)) assert.ok(L.solve(s, id, answer(id)), id);
    s.total = 1e9; s.n.fes = 30; s.samples = 5e8;
    const out = L.close(s); assert.ok(out && Number.isInteger(out.score) && out.score >= 0 && out.score <= 30);
    const { pages, best } = s; assert.ok(pages > 0); L.start(s, 'class');
    assert.deepEqual([s.samples, s.n.fes, s.solved.fes, s.stars, s.built.H2O], [0, 0, 0, 0, 0]);
    assert.deepEqual([s.pages, s.best, s.book.H2O, s.known.fes, s.sessions], [pages, best, 1, 1, 1]);
});

test('away: half speed, at most eight hours, a clock set back gives nothing, nothing is lost', () => {
    const s = L.fresh(); s.solved.fes = 1; s.n.fes = 10; const inc = L.income(s);
    assert.ok(Math.abs(L.away(s, 100).amount - inc * 50) < 1e-9);
    assert.equal(L.away(s, 1e7).seconds, L.AWAY_CAP); assert.equal(L.AWAY_CAP, 8 * 3600); assert.equal(L.away(s, -500).amount, 0); assert.equal(s.n.fes, 10);
});

test('saving: a round trip keeps everything, a broken or edited save never breaks the game or the stars', () => {
    const s = L.fresh(); L.build(s, 'H2O'); L.finishTask(s); L.solve(s, 'fes', [1, 1, 1]); s.samples = 99; L.buy(s, 'fes', 2);
    const back = L.load(L.save(s, 123))!; assert.deepEqual(back, s);
    for (const bad of ['', '{', 'null', '{"v":9}', '[]']) assert.equal(L.load(bad), null);
    const odd = L.load(JSON.stringify({ v: 1, stars: 999, best: 999, task: 1, samples: 'x', n: { fes: 5, zinc: -3 }, home: 'garden' }))!;
    assert.deepEqual([odd.stars, odd.best, odd.samples, odd.n.fes, odd.home], [1, 30, 0, 0, 'class']);
});

test('big numbers: words in Vietnamese, letters in English, and never a letter in Vietnamese', () => {
    const vi = (n: number) => L.short(n, true).replace(/\u00a0/g, ' '), en = (n: number) => L.short(n, false);
    for (const [n, a, b] of [[0, '0', '0'], [0.4, '0,4', '0.4'], [999, '999', '999'], [1000, '1.000', '1.00K'], [14100, '14.100', '14.1K'], [99999, '99.999', '100K'], [250000, '250 nghìn', '250K'], [999999, '1,00 triệu', '1.00M'],
        [2160000, '2,16 triệu', '2.16M'], [3e11, '300 tỷ', '300B'], [2.16e12, '2,16 nghìn tỷ', '2.16T'], [5e15, '5,00 triệu tỷ', '5.00Qa'], [7e18, '7,00 tỷ tỷ', '7.00Qi']] as const) { assert.equal(vi(n), a); assert.equal(en(n), b); }
    for (let e = 0; e < 40; e++) assert.doesNotMatch(vi(3.7 * 10 ** e), /[A-Z]/, String(e));
    const plain = (a: number, b: number, v: boolean) => L.span(a, b, v).join(' → ').replace(/\u00a0/g, ' ');
    assert.equal(plain(2.62e6, 2.66e6, true), '2,62 → 2,66 triệu'); assert.equal(plain(9.9e8, 1.1e9, true), '990 triệu → 1,10 tỷ'); assert.equal(plain(2.62e6, 2.66e6, false), '2.62M → 2.66M');
    assert.doesNotMatch(read(DIR + 'game.js'), /'Qa'/, 'one place for units');
});

test('words: every molecule, reaction and formula has both languages, and safety stands beside heat, acids and bases', () => {
    const both = (p: Pair | undefined, id: string) => assert.ok(p?.length === 2 && p.every((x) => x.trim()), id);
    for (const m of L.MOLECULES) { both(X.MOLECULES[m.id]?.name, m.id); both(X.MOLECULES[m.id]?.fact, m.id); }
    for (const r of L.REACTIONS) {
        const x = X.REACTIONS[r.id]; for (const k of ['name', 'see', 'fact', 'boost', 'why'] as const) both(x?.[k], `${r.id}.${k}`);
        for (const [f] of [...r.l, ...r.r]) both(X.FORMULA_NAMES[f], f);
        if (!x.safe) both(X.RISK[r.id], `${r.id} risk`);
        assert.equal(Boolean(x.safe), r.id === 'photo', `${r.id}: only photosynthesis goes without the warning`);
    }
    for (const q of L.LIQUIDS) both(X.LIQUIDS[q.id], q.id);
    assert.match(X.ADULT[0], /chỉ người lớn được dùng.*Không làm ở nhà/);
    assert.match(X.MODEL[0], /Đơn giản hoá, chờ tiến sĩ xác nhận/);
    const js = read(DIR + 'game.js'); assert.match(js, /if \(!r\.safe\) s\.appendChild\(el\('span', 'safe', tx\(X\.RISK\[id\]\) \+ ' ' \+ tx\(X\.ADULT\)\)\)/);
    // No amounts, no steps to follow: nothing here is a recipe.
    for (const p of [...Object.values(X.REACTIONS).flatMap((r) => [r.see, r.fact, r.boost, r.why]), ...X.FACTS]) assert.doesNotMatch(p.join(' '), /\d+\s*(?:g|gam|gram|grams|ml|thìa|spoon)\b/i);
});

test('no explosive and no poison gas is made: the list of everything on the bench', () => {
    const all = new Set([...L.REACTIONS.flatMap((r) => [...r.l, ...r.r].map((t) => t[0])), ...L.MOLECULES.map((m) => m.id)]);
    for (const bad of ['CO', 'Cl2', 'SO2', 'H2S', 'NO2', 'HCN', 'KNO3', 'KClO3', 'NH4NO3', 'H2O2', 'O3']) assert.ok(!all.has(bad), bad);
    for (const r of L.REACTIONS) assert.ok(!r.l.some((t) => t[0] === 'H2' || t[0] === 'CH4'), `${r.id} burns no gas`);
});

test('fact check of 22/12/2026 (doc 81b): the corrected sentences stay corrected', () => {
    const all = read(DIR + 'text.js') + read(DIR + 'game.js');
    assert.match(X.REACTIONS.alu.fact[0], /khoảng 2 đến 5 nanomet/);
    assert.match(X.REACTIONS.zinc.fact[0], /acid như HCl loãng/, 'not every acid');
    assert.match(X.RISK.slake[0], /bỏng da và mắt/);
    assert.match(X.REACTIONS.electro.why[0], /acid sulfuric rất loãng/); assert.doesNotMatch(X.REACTIONS.electro.why.join(' '), /muối|salt/, 'salt water would give chlorine');
    assert.deepEqual(L.LIQUIDS.map((q) => q.ph), [2, 2.5, 5.6, 6.7, 7, 8.5, 12.4]);
    assert.match(all, /màu có thể khác tuỳ hãng/);
    assert.match(X.IONS[0], /không phải một phân tử/); assert.equal(read(DIR + 'game.js').match(/tx\(X\.IONS\)/g)?.length, 2, 'beside the pictures, on the scale and on the card');
});

test('the source document has a line for every reaction, molecule and fact', () => {
    const doc = read(SOURCES);
    for (const r of L.REACTIONS) assert.ok(doc.includes('`' + r.id + '`'), r.id);
    for (const m of L.MOLECULES) assert.ok(doc.includes(X.MOLECULES[m.id].fact[0]), m.id);
    for (const [vi] of X.FACTS) assert.ok(doc.includes(vi), vi);
});
