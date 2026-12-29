import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Nối Mạch Carbon: nối chất hữu cơ có thật, xâu thành polymer. docs/nghiep-vu/83-carbon-chain.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-carbon-chain', DIR = 'public/g/carbon-chain/';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'scene.js', 'game.js'].map((f) => DIR + f);
const DOC = 'docs/nghiep-vu/83-carbon-chain.md';

type Mol = { b: number[]; g: string[][] };
type Atoms = Record<string, number>;
type Pair = [string, string];
type State = { pts: number; total: number; way: string; place: string; machine: number; task: number; stars: number; pellets: number; best: number; n: Atoms; shape: Atoms; book: Atoms; made: Atoms; seen: Atoms; mol: Mol; did: { taps: number; built: Atoms } };
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    MAX_C: number; GROUP_IDS: string[]; GROUPS: Record<string, { bonds: number }>; blank(): Mol; mol(b: number[], g: string[][]): Mol; hydrogens(m: Mol, i: number): number; addCarbon(m: Mol): boolean; cutCarbon(m: Mol): boolean; turnBond(m: Mol, i: number): boolean; toggleGroup(m: Mol, i: number, k: string): boolean;
    key(m: Mol): string; atoms(m: Mol): Atoms; formula(a: Atoms): string; condensed(m: Mol): string; families(m: Mol): string[]; name(m: Mol): string; atomsOf(id: string): Atoms; joined(a: string, b: string): string; join(s: State, a: string, b: string): { id: string } | null; check(s: State): { id: string; first: boolean; opens: string[] } | null;
    SUBSTANCES: { id: string; kind: string; build?: Mol; from?: string[] }[]; POLYMERS: { id: string; way: string; needs: string[]; unit?: Atoms }[]; WAYS: string[]; PLACES: { id: string; need: number; things: string[] }[]; THINGS: Record<string, string[]>; THING_IDS: string[];
    fresh(): State; rate(s: State): number; perChain(s: State, id: string): number; cost(s: State, id: string, k: number): number; maxBuy(s: State, id: string): number; buy(s: State, id: string, k: number): boolean; buyShape(s: State, id: string): boolean; openPoly(s: State, id: string): boolean; setWay(s: State, w: string): boolean; preview(s: State, id: string, k: number, shape?: boolean): [number, number]; buyMachine(s: State): boolean;
    make(s: State, t: string, p: string): { ok: boolean } | null; tap(s: State): number; takeDrift(s: State): number; step(s: State, dt: number): { type: string }[]; away(s: State, sec: number): { seconds: number; amount: number }; task(s: State): { id: string; done: number; of: number } | null; finishTask(s: State): { id: string } | null; guide(s: State): { at: string; id?: string } | null; TASKS: { id: string; stars: number }[]; MAX_STARS: number;
    PAGES: number; pages(s: State): number; HISTORY: string[]; historyNeed(i: number): number; massOf(a: Atoms): number; canPack(s: State): boolean; score(s: State): number; pack(s: State): { score: number; pellets: number } | null; start(s: State, id: string): void; load(t: string | null): State | null; save(s: State, now: number): string; DRIFT_EVERY: number; AWAY_CAP: number;
};
type Sub = { name: Pair; iupac: string; clue: Pair; use: Pair; safe?: Pair };
const X = require('../../' + DIR + 'text.js') as { SUBSTANCES: Record<string, Sub>; TAGS: Record<string, Pair>; POLYMERS: Record<string, { name: Pair; unit: string; feel: Pair; fact: Pair; shape: Pair; shapeFact: Pair }>; THINGS: Record<string, { name: Pair; ask: Pair }>; TASKS: Record<string, Pair>; HOW: Record<string, Pair>; PLACES: Record<string, unknown>; NOTE: Pair; HISTORY: Record<string, { year: string; who: string; id: string; did: Pair; means: Pair; src: string }> };

test('in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g); assert.equal(g.title, 'Chip Nối Mạch Carbon'); assert.equal(g.url, '/g/carbon-chain/index.html');
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, g.url); assert.equal(playPath(ID), '/play/g9k-carbon-chain');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MEMORY']); assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse', 'space']); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const f of [...FILES, DOC, 'docs/nghiep-vu/83b-kiem-chung-carbon-chain.md', ...['.png', '.webp', '-320.webp'].map((x) => 'public/g/covers/carbon-chain' + x)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/carbon-chain.png').size < 60_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-carbon-chain\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
    assert.match(read('prisma/migrations/20261222170300_own_game_carbon_chain/migration.sql'), /\('g9k-carbon-chain', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true\)\s*ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['../g9k.js', '../shell.js', '../fx.js', '../clip.js', '../number-text.js', 'core.js', 'text.js', 'art.js', 'scene.js', 'game.js']);
    const fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]); assert.equal(fonts.length, 6);
    const all = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f);
    assert.ok(all.reduce((n, f) => n + statSync(f).size, 0) < 330_000); assert.ok(all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) < 150_000);
});

test('no network, nothing for sale, no luck, no borrowed names, no pressure', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|\bloot\b|\bchest\b|lucky|may mắn|quảng cáo|\bads?\b|crypto|buy now|\$\d|gacha|jackpot|\bufo\b|ma quỷ|alien|nobel|little alchemy|singularity|Chíp/i, f);
        assert.doesNotMatch(text, /ngày mai|nhanh lên|hết giờ|sắp mất|tomorrow|hurry|Nhận thưởng|'Claim/i, f);
        assert.doesNotMatch(text, /Đã kiểm chứng kiến thức/, `${f}: only a scientist gives that label`);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random|Date\.now/, 'the rules use no chance and no clock');
});

test('nothing dangerous to copy: no explosives, drugs or poisons, no steps or amounts, and every risky substance has its safety line', () => {
    const text = JSON.stringify(X).toLowerCase();
    assert.doesNotMatch(text, /nitro|tnt|thuốc nổ|explosive|ma tu[ýy]|morphin|cocain|amphetamin|nicotin|thuốc trừ sâu|pesticide|sarin|chloroform/);
    assert.doesNotMatch(text, /\d+\s?(ml|gam|°c)\b|pha chế theo|đun ở|h₂so₄|sulfuric/, 'no recipe');
    for (const id of ['methane', 'propane', 'ethylene', 'propylene', 'acetylene', 'isoprene', 'toluene', 'styrene', 'vinylchloride', 'ethanol', 'glycol', 'isoamylol', 'ethanal', 'acetone', 'acetic', 'hexanediamine', 'ethylacetate', 'isoamylacetate']) assert.match(X.SUBSTANCES[id].safe?.[0] ?? '', /người lớn|nhà máy kín/, id);
    for (const f of FILES) assert.doesNotMatch(read(f), /ung thư|cancer/i, `${f}: the bench says "khối tế bào lạ"`);
    assert.match(X.NOTE[0], /chờ tiến sĩ xác nhận.*không phải cách pha chế\. Không ngửi, không trộn hoá chất, không làm thử ở nhà/); assert.match(X.NOTE[1], /Never sniff or mix chemicals/);
    const js = read(DIR + 'game.js'); assert.equal(js.match(/tx\(X\.NOTE\)/g)?.length, 2, 'pause and notebook'); assert.match(js, /if \(t\.safe\) card\.appendChild/, 'on the bench too');
});

test('the bench: carbon always has four bonds, whatever one does', () => {
    let seed = 9; const rnd = (n: number) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    const m = P.blank();
    for (let i = 0; i < 20_000; i++) {
        const c = rnd(m.g.length);
        [() => P.addCarbon(m), () => P.cutCarbon(m), () => P.turnBond(m, rnd(6) - 0), () => P.toggleGroup(m, c, P.GROUP_IDS[rnd(6)]), () => P.toggleGroup(m, c, P.GROUP_IDS[rnd(6)])][rnd(5)]();
        assert.ok(m.g.length >= 1 && m.g.length <= P.MAX_C && m.b.length === m.g.length - 1);
        m.g.forEach((list, k) => { const used = (m.b[k - 1] ?? 0) + (m.b[k] ?? 0) + list.reduce((a, q) => a + P.GROUPS[q].bonds, 0); assert.ok(used <= 4); assert.equal(P.hydrogens(m, k), 4 - used); });
        P.condensed(m); P.families(m); P.name(m);
    }
});

test('30 real substances: the bench gives each one its real formula, and no two are the same', () => {
    const real: Record<string, string> = { methane: 'CH₄', propane: 'C₃H₈', ethylene: 'C₂H₄', propylene: 'C₃H₆', acetylene: 'C₂H₂', isoprene: 'C₅H₈', toluene: 'C₇H₈', styrene: 'C₈H₈', vinylchloride: 'C₂H₃Cl', ethanol: 'C₂H₆O', glycol: 'C₂H₆O₂', glycerol: 'C₃H₈O₃', isoamylol: 'C₅H₁₂O', ethanal: 'C₂H₄O', acetone: 'C₃H₆O', cinnamal: 'C₉H₈O', acetic: 'C₂H₄O₂', lactic: 'C₃H₆O₃', malic: 'C₄H₆O₅', adipic: 'C₆H₁₀O₄', glucose: 'C₆H₁₂O₆', fructose: 'C₆H₁₂O₆', hexanediamine: 'C₆H₁₆N₂', glycine: 'C₂H₅NO₂', alanine: 'C₃H₇NO₂', ethylacetate: 'C₄H₈O₂', isoamylacetate: 'C₇H₁₄O₂', maltose: 'C₁₂H₂₂O₁₁', sucrose: 'C₁₂H₂₂O₁₁', glycylglycine: 'C₄H₈N₂O₃' };
    assert.equal(P.SUBSTANCES.length, 30); assert.deepEqual(P.SUBSTANCES.map((s) => s.id).sort(), Object.keys(real).sort());
    for (const s of P.SUBSTANCES) { assert.equal(P.formula(P.atomsOf(s.id)), real[s.id], s.id); if (s.build) assert.equal(P.name(s.build), s.id); }
    const built = P.SUBSTANCES.filter((s) => s.build); assert.equal(new Set(built.map((s) => P.key(s.build!))).size, built.length);
    const doc = read(DOC);
    for (const s of P.SUBSTANCES) { const t = X.SUBSTANCES[s.id]; for (const k of ['name', 'clue', 'use'] as const) assert.ok(t[k][0] && t[k][1], `${s.id}.${k}`); assert.ok(X.TAGS[s.id]?.[1]); assert.ok(doc.includes(`| ${t.name[0]} |`), `${s.id} in the document`); if (s.build) assert.ok(t.iupac, s.id); }
});

test('the same molecule is known from either end and in either way of writing it', () => {
    assert.equal(P.name(P.mol([1, 2], [[], [], []])), 'propylene', 'the double bond at the other end');
    assert.equal(P.name(P.mol([1], [['CH3'], []])), 'propane', 'a CH₃ hung on the end is one more carbon');
    assert.equal(P.name(P.mol([1, 1], [['OH', 'O'], ['OH'], []])), 'lactic'); assert.equal(P.name(P.mol([], [['CH3', 'O', 'OH']])), 'acetic');
    assert.equal(P.name(P.mol([1, 1], [[], ['OH'], []])), '', 'propan-2-ol is real but not in the notebook, and nothing false is said');
    assert.match(read(DIR + 'game.js'), /chưa có trong sổ/);
    assert.deepEqual(P.families(P.mol([1], [[], ['O', 'OH']])), ['acid']); assert.deepEqual(P.families(P.mol([1], [[], ['O']])), ['aldehyde']); assert.deepEqual(P.families(P.mol([1, 1], [[], ['O'], []])), ['ketone']);
    assert.equal(P.condensed(P.SUBSTANCES.find((s) => s.id === 'malic')!.build!), 'HOOC–CH(OH)–CH₂–COOH');
});

test('joining two substances lets go of exactly one water', () => {
    for (const s of P.SUBSTANCES.filter((x) => x.from)) {
        const [a, b] = s.from!.map(P.atomsOf), n = P.atomsOf(s.id);
        assert.equal(P.joined(s.from![1], s.from![0]), s.id);
        for (const k of ['C', 'H', 'N', 'O']) assert.equal(n[k], a[k] + b[k] - ({ H: 2, O: 1 }[k] ?? 0), `${s.id} ${k}`);
    }
    const s = P.fresh(); assert.equal(P.join(s, 'acetic', 'ethanol'), null, 'both must be in the notebook first');
    s.book.acetic = 1; s.book.ethanol = 1; assert.equal(P.join(s, 'ethanol', 'acetic')?.id, 'ethylacetate'); assert.equal(P.join(s, 'ethanol', 'ethanol'), null);
    assert.match(X.SUBSTANCES.isoamylacetate.use[0], /chuối chín/); assert.doesNotMatch(X.SUBSTANCES.ethylacetate.use[0], /chuối/, 'the banana smell is isoamyl acetate');
});

test('ten real polymers: the link weighs what its monomers weigh, less the water let go', () => {
    assert.equal(P.POLYMERS.length, 10);
    const sum = (...l: Atoms[]) => l.reduce((a, x) => { for (const k of Object.keys(x)) a[k] = (a[k] ?? 0) + x[k]; return a; }, {} as Atoms), unit = (id: string) => sum({ C: 0, H: 0, Cl: 0, N: 0, O: 0 }, P.POLYMERS.find((p) => p.id === id)!.unit!), water = { H: -2, O: -1 };
    for (const [p, m] of [['pe', 'ethylene'], ['pp', 'propylene'], ['pvc', 'vinylchloride'], ['ps', 'styrene'], ['rubber', 'isoprene']]) assert.deepEqual(unit(p), P.atomsOf(m), p);
    for (const p of ['starch', 'cellulose']) assert.deepEqual(unit(p), sum(P.atomsOf('glucose'), water), p);
    assert.deepEqual(unit('nylon'), sum(P.atomsOf('adipic'), P.atomsOf('hexanediamine'), water, water));
    assert.deepEqual(unit('pet'), sum(P.atomsOf('glycol'), { C: 8, H: 6, O: 4 }, water, water), 'with terephthalic acid C₈H₆O₄');
    assert.deepEqual(P.POLYMERS.filter((p) => p.way === 'water').map((p) => p.id), ['pet', 'nylon']); assert.deepEqual(P.POLYMERS.filter((p) => p.way === 'life').map((p) => p.id), ['rubber', 'starch', 'cellulose', 'silk']);
    assert.equal(P.massOf({ C: 2, H: 4 }), 28); assert.equal(P.massOf(unit('nylon')), 226);
    const doc = read(DOC); for (const p of P.POLYMERS) { const t = X.POLYMERS[p.id]; for (const k of ['name', 'fact', 'feel', 'shape', 'shapeFact'] as const) assert.ok(t[k][0] && t[k][1], `${p.id}.${k}`); assert.ok(doc.includes(t.name[0]) && doc.includes(t.shape[0]), p.id); }
});

test('a polymer opens once its substances are built, and stays open in later batches', () => {
    const s = P.fresh(); s.pts = 1e30; assert.equal(P.buy(s, 'pp', 1), false);
    s.mol = P.mol([2, 1], [[], [], []]); const r = P.check(s)!; assert.deepEqual([r.id, r.first, r.opens], ['propylene', true, ['pp']]); assert.ok(P.buy(s, 'pp', 1));
    P.start(s, 'kitchen'); assert.ok(P.openPoly(s, 'pp')); assert.equal(s.n.pp, 0); assert.equal(P.check(Object.assign(s, { mol: P.mol([2, 1], [[], [], []]) }))!.first, false);
});

test('things: only a right material works, a wrong one costs nothing, and each has an answer', () => {
    assert.equal(P.THING_IDS.length, 20); assert.equal(new Set(P.THING_IDS).size, 20);
    for (const p of P.PLACES) assert.equal(p.things.length, 4); for (const t of P.THING_IDS) { assert.ok(P.THINGS[t].length && P.THINGS[t].every((id) => X.POLYMERS[id]), t); assert.ok(X.THINGS[t].ask[0] && X.THINGS[t].ask[1]); }
    const s = P.fresh(); s.n.pe = 5; const before = P.save(s, 0); assert.equal(P.make(s, 'bag', 'pp'), null, 'not enough chains'); assert.deepEqual(P.make(s, 'gloves', 'pe'), { ok: false }); assert.equal(P.save(s, 0), before);
    const rate = P.rate(s); assert.ok(P.make(s, 'bag', 'pe')!.ok); assert.ok(Math.abs(P.rate(s) / rate - 1.25) < 1e-9); assert.equal(P.make(s, 'bag', 'pe'), null, 'once');
});

test('buying: the shown price is paid, the preview is what one gets, stars are never spent', () => {
    const s = P.fresh(); s.pts = 5000; s.stars = 7; s.task = 5; const k = P.maxBuy(s, 'pe'); assert.ok(P.cost(s, 'pe', k) <= 5000 && P.cost(s, 'pe', k + 1) > 5000);
    const price = P.cost(s, 'pe', k), [, then] = P.preview(s, 'pe', k); assert.ok(P.buy(s, 'pe', k)); assert.equal(s.pts, 5000 - price); assert.equal(s.n.pe * P.perChain(s, 'pe'), then);
    s.pts = 1e9; const [, shaped] = P.preview(s, 'pe', 0, true); assert.ok(P.buyShape(s, 'pe')); assert.equal(s.n.pe * P.perChain(s, 'pe'), shaped); P.buyMachine(s); assert.equal(P.score(s), 7); assert.equal(s.task, 5);
});

test('old things drift by at a fixed pace; away is half speed, at most eight hours, and never a loss', () => {
    const s = P.fresh(); s.n.pe = 10; const at: number[] = []; for (let t = 0; t < 200; t++) for (const e of P.step(s, 1)) if (e.type === 'drift') at.push(t);
    assert.ok(at.length >= 4); for (let i = 1; i < at.length; i++) assert.equal(at[i] - at[i - 1], P.DRIFT_EVERY);
    const rate = P.rate(s); assert.equal(P.away(s, 3600).amount, rate * 1800); assert.equal(P.away(s, 1e7).seconds, P.AWAY_CAP); assert.equal(P.away(s, -9).amount, 0);
});

test('tasks: following "Go to" finishes all of them in every place, for 30 stars each time', () => {
    assert.equal(P.MAX_STARS, 30); assert.equal(P.TASKS.reduce((n, q) => n + q.stars, 0), 30);
    for (const q of P.TASKS) assert.ok(X.TASKS[q.id][0] && X.TASKS[q.id][1] && X.HOW[q.id][0] && X.HOW[q.id][1], q.id);
    for (const home of P.PLACES) for (const book of [false, true]) {
        const s = P.fresh(); s.pellets = home.need; if (book) for (const x of P.SUBSTANCES) s.book[x.id] = 1; P.start(s, home.id);
        for (let guard = 0; P.task(s) && guard < 3000; guard++) {
            if (P.finishTask(s)) continue; s.pts = 1e60; const g = P.guide(s)!;
            if (g.at === 'chain') P.tap(s); else if (g.at === 'drift') P.takeDrift(s); else if (g.at === 'way') P.setWay(s, 'life'); else if (g.at === 'shape') assert.ok(P.buyShape(s, g.id!)); else if (g.at === 'poly') assert.ok(P.buy(s, g.id!, 1), g.id);
            else if (g.at === 'thing') assert.ok(P.make(s, g.id!, P.THINGS[g.id!].find((id) => s.n[id] >= 5)!)?.ok); else { const b = P.SUBSTANCES.find((x) => x.id === g.id)!.build!; s.mol = P.mol(b.b, b.g); assert.equal(P.check(s)?.id, g.id); }
        }
        assert.equal(P.task(s), null, `${home.id}: stuck at ${P.task(s)?.id}`); assert.equal(P.score(s), 30);
    }
});

test('fair for newcomers: 30 stars in one first batch, and no more with many pellets', async () => {
    const { playBatch } = await import('../../tools/games/carbon-chain-sim.mjs');
    for (const [pellets, home] of [[0, 'kitchen'], [3, 'yard'], [12, 'grove'], [30, 'village'], [80, 'paddy'], [400, 'kitchen']] as const) {
        const s = P.fresh(); s.pellets = pellets; P.start(s, home); const r = playBatch(s, 1500, () => {}, 30) as { t: number; tasks: { t: number }[] };
        assert.equal(P.score(s), 30, home); if (!pellets) assert.ok(r.tasks[2].t < 90 && r.t < 900, `${r.tasks[2].t} s, ${r.t} s`);
    }
});

test('a batch ends with one whole score; pellets and the notebook stay, chains start over', () => {
    const s = P.fresh(); assert.equal(P.pack(s), null); for (const id of ['pe', 'pp', 'pvc', 'ps', 'pet']) s.n[id] = 5; s.total = 1e9; s.book.ethanol = 1; const r = P.pack(s)!;
    assert.ok(Number.isInteger(r.score) && r.score >= 0 && r.score <= 30); assert.equal(s.pellets, r.pellets); assert.equal(s.n.pp, 0); assert.equal(s.book.ethanol, 1); P.start(s, 'paddy'); assert.equal(s.place, 'kitchen', 'a place not reached yet cannot be chosen');
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.match(js, /inRound = false; G9K\.roundEnd\(r\.score\);/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /if \(document\.hidden\) return;/);
});

test('saved games: kept as they were, odd ones cleaned, impossible molecules dropped', () => {
    const s = P.fresh(); s.pellets = 4; s.n.pp = 7; s.book.glucose = 1; s.mol = P.mol([1, 2], [['OH'], [], []]); s.pts = 123; assert.deepEqual(P.load(P.save(s, 5)), s);
    assert.equal(P.load('nope'), null); assert.equal(P.load(null), null); assert.equal(P.load('{"v":9}'), null);
    const odd = P.load('{"v":1,"pts":-4,"stars":99,"task":2,"best":500,"n":{"pe":"x","pp":1e99},"way":"magic","place":"moon","book":{"tnt":1},"mol":{"b":[3,3],"g":[["OH"],["O"],[]]}}')!;
    assert.equal(odd.pts, 0); assert.equal(odd.stars, 2); assert.equal(odd.best, 30); assert.equal(odd.way, 'open'); assert.equal(odd.place, 'kitchen'); assert.ok(!('tnt' in odd.book)); assert.deepEqual(odd.mol, P.blank());
});

test('history: real dates in order, each with a source, opened only by the notebook', () => {
    assert.deepEqual(P.HISTORY, Object.keys(X.HISTORY)); const years = P.HISTORY.map((h) => Number(X.HISTORY[h].year)); assert.deepEqual(years, [...years].sort((a, b) => a - b)); assert.equal(P.PAGES, 70); assert.equal(P.historyNeed(P.HISTORY.length - 1), P.PAGES);
    const doc = read(DOC); for (const h of P.HISTORY) { const m = X.HISTORY[h]; assert.ok(m.did[1] && m.means[1] && m.src); assert.match(doc, new RegExp(`\\| ${m.year} \\| ${m.who.split(',')[0]}[^\\n]*https://`), h); } assert.match(doc, /[Cc]hờ tiến sĩ xác nhận/);
});

test('big numbers: words in Vietnamese, letters in English, one place for all of them', () => {
    const N = require('../../public/g/number-text.js') as { short(n: number, vi: boolean): string; span(a: number, b: number, vi: boolean): [string, string] }, clean = (t: string) => t.replace(/\u00a0/g, ' ');
    for (const [n, vi, en] of [[0, '0', '0'], [0.4, '0,4', '0.4'], [999, '999', '999'], [1000, '1.000', '1.00K'], [99999, '99.999', '100K'], [250000, '250 nghìn', '250K'], [999999, '1,00 triệu', '1.00M'], [1.34e9, '1,34 tỷ', '1.34B'], [4.74e11, '474 tỷ', '474B'], [2.46e12, '2,46 nghìn tỷ', '2.46T'], [7e18, '7,00 tỷ tỷ', '7.00Qi'], [2.5e31, '2,50 × 10³¹', '2.50 × 10³¹']] as const) { assert.equal(clean(N.short(n, true)), vi); assert.equal(N.short(n, false), en); }
    for (let e = 0; e < 299; e++) assert.doesNotMatch(N.short(3.7 * 10 ** e, true), /undefined|NaN|[A-Z]/, String(e));
    assert.deepEqual(N.span(2.62e6, 2.66e6, true).map(clean), ['2,62', '2,66 triệu']); assert.deepEqual(N.span(9.9e8, 1.1e9, true).map(clean), ['990 triệu', '1,10 tỷ']); assert.deepEqual(N.span(2.62e6, 2.66e6, false), ['2.62M', '2.66M']);
    assert.doesNotMatch(read(DIR + 'game.js'), /'Qa'/);
});

test('facts are only on still screens', () => {
    const js = read(DIR + 'game.js'); assert.equal([...js.matchAll(/\bknow\(\)/g)].length, 4, 'the function and three screens');
    const play = js.slice(js.indexOf('function edit('), js.indexOf('function facts(')); assert.doesNotMatch(play, /\.use\b|\.fact\b|shapeFact|GENERAL/);
});
