import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Giọt Nước Ao: idle nuôi vi sinh vật, giữ cân bằng lưới thức ăn. docs/nghiep-vu/74-pond-drop.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-pond-drop';
const DIR = 'public/g/pond-drop/';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'life.js', 'lab.js', 'game.js'].map((f) => DIR + f);
const DOC = 'docs/nghiep-vu/74-pond-drop.md';

type Counts = Record<string, number>;
type Breed = { strains: number[][]; pair: number[] | null; left: number; kids: number[][] | null; chart: [number, number][]; first: string; conj: number; joined: number };
type State = { breed: Breed; spotted: Record<string, { day: string; power: number }>; seenWater: Counts; did: Counts; dropper: number; task: number; stars: number;  bio: number; total: number; time: number; env: string; habitat: string; gen: number; cysts: number; drops: number; best: number; leaf: number; at?: number; n: Counts; traits: Counts; adapt: Counts; seen: Counts; mutations: Counts };
type Counts2 = Record<string, [string, string]>;
type Event = { type: string; kind?: string; species?: string; env?: string };
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    SPECIES: { id: string; g: string; cost: number; eats?: string }[]; HABITATS: { id: string; need: number }[]; ODDS: { good: number; neutral: number; bad: number }; AWAY_CAP: number; AWAY_RATE: number; LEAF_EVERY: number; CYST_BONUS: number;
    fresh(): State; rate(s: State): number; perGroup(s: State, id: string): number; fedOn(s: State, prey: string): number; preyMissing(s: State, prey: string): number; cost(s: State, id: string, n: number): number; maxBuy(s: State, id: string): number;
    buy(s: State, id: string, n: number): boolean; buyTrait(s: State, id: string): boolean; mutate(s: State, r: () => number): Event; step(s: State, dt: number, r: () => number): Event[]; tap(s: State, r: () => number): { value: number };
    away(s: State, sec: number): { seconds: number; amount: number; capped: boolean }; canPack(s: State): boolean; cystsFor(s: State): number; score(s: State): number; TASKS: { id: string; stars: number }[]; MAX_STARS: number; SEEN_TOTAL: number; HISTORY: string[]; SIZE: Record<string, [number, number, number]>; BREED: { genes: number; seconds: number; grown: number; keep: number }; goodGenes(g: number[]): number; bestStrain(s: State): number; crossBlock(s: State, i: number, j: number): string; cross(s: State, i: number, j: number): boolean; young(a: number[], b: number[], r: () => number): number[][]; crossChance(a: number[], b: number[]): { differ: number[]; of: number }; keepYoung(s: State, k: number, day?: string): boolean; conjugate(s: State): boolean; stepBreed(s: State, dt: number, r: () => number): Event[]; spot(s: State, id: string, power: number, day: string): boolean; SCOPE: number[]; SCALE_BAR: Record<number, number>; fieldOf(p: number): number; scopesOf(id: string): number[]; crowd(s: State): number; crowdCost(n: number): number; LIVING: string[]; kinds(s: State): number; mutationPool(s: State): string[]; chance(s: State, kind: string): { a: number; b: number; k: number; top: number; all: number; low: number; of: number }; preview(s: State, id: string, n: number, trait?: boolean): [number, number]; guide(s: State): { at: string; id?: string } | null; historyNeed(i: number): number; historyOpen(s: State): string[]; DROPPER: { every: number; power: number[]; cost: number[] }; dropperCost(s: State): number | null; buyDropper(s: State): boolean; income(s: State): number; task(s: State): { id: string; stars: number; done: number; of: number } | null; finishTask(s: State): { id: string } | null; setEnv(s: State, e: string): boolean; seenOf(s: State, id: string): number; seenAll(s: State): number; pack(s: State): { score: number; cysts: number; record: boolean } | null; start(s: State, id: string): void; load(t: string | null): State | null; save(s: State, now: number): string;
};
const X = require('../../' + DIR + 'text.js') as { SPECIES: Record<string, Record<'name' | 'role' | 'fact' | 'born' | 'trait' | 'traitFact', [string, string]>>; GENERAL: [string, string][]; HISTORY: Record<string, { year: string; who: string; id?: string; did: [string, string]; means: [string, string]; src: string }>; ODDS_NOTE: [string, string]; TASKS: Counts2; HOW: Counts2; BREED: { chip: [string, string]; chosen: [string, string]; paramecium: [string, string]; why: Record<string, [string, string] | undefined & [string, string]> }; HOME_TASKS: Counts2 };
const half = () => 0.5;

test('Giọt Nước Ao is in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Chip Soi Giọt Nước Màu');
    assert.equal(g.url, '/g/pond-drop/index.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-pond-drop');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse', 'space']);
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const f of [...FILES, DOC, 'png', 'webp'].map((x) => (x.length < 5 ? `public/g/covers/pond-drop.${x}` : x)).concat('public/g/covers/pond-drop-320.webp')) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/pond-drop.png').size < 60_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-pond-drop\.title":\s*\n?\s*"[^"]+"/, code);
});

test('one migration: shelf, all ages, score SDK, higher is better', () => {
    const sql = read('prisma/migrations/20261222140000_own_game_pond_drop/migration.sql');
    assert.match(sql, /\('g9k-pond-drop', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const page = read(FILES[0]);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['../g9k.js', '../shell.js', '../fx.js', '../clip.js', '../news-page.js', 'core.js', 'text.js', 'art.js', 'life.js', 'lab.js', 'game.js']);
    const fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(fonts.length, 6);
    const all = ['index.html', 'game.css', '../shell.css', '../news-page.css', ...scripts, ...fonts].map((f) => DIR + f);
    const raw = all.reduce((n, f) => n + statSync(f).size, 0), gz = all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(raw < 395_000, `${raw} bytes (the round recorder, clip.js, is part of the load)`);
    assert.ok(gz < 170_000, `${gz} bytes gzip (the round recorder, clip.js, is part of the load)`);
});

test('no network, no outside address, nothing for sale, no lucky draw, no borrowed names', () => {
    for (const f of FILES) {
        const text = read(f).replace('http://www.w3.org/2000/svg', '');
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|loot|lucky|may mắn|quảng cáo|\bads?\b|crypto|\bbuy now\b|\$\d|gacha|jackpot|\bufo\b|ma quỷ|alien/i, f);
        assert.doesNotMatch(text, /\bstrain\b(?! of bacteria)|chopjohn|lab credits|series-ai/i, `${f} names someone else's game`);
        assert.doesNotMatch(text, /Chíp/, f);
    }
});

test('one round per drop: it starts with the first touch and ends with one whole score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.match(js, /inRound = false; G9K\.roundEnd\(r\.score\);/);
    assert.match(js, /G9K\.ready\(\)/);
    assert.match(js, /if \(document\.hidden\) return;/, 'stops with the tab');
});

test('facts are shown only on still screens: pause, welcome back, result and notebook', () => {
    const js = read(DIR + 'game.js');
    const where = [...js.matchAll(/\bknow\(\)/g)].length;
    assert.equal(where, 4, 'the function and three screens');
    for (const f of ['pause', 'welcome', 'finish']) {
        const at = js.indexOf(`function ${f}(`);
        assert.match(js.slice(at, js.indexOf('\n    function ', at + 5)), /know\(\)/, f);
    }
    assert.doesNotMatch(js.slice(js.indexOf('function events('), js.indexOf('function taskText(')), /[fF]act/);
});

test('ten real kinds, each with a fact and a trait fact in two languages, and a source in the document', () => {
    assert.equal(P.SPECIES.length, 10);
    const doc = read(DOC);
    for (const s of P.SPECIES) {
        const t = X.SPECIES[s.id];
        for (const k of ['name', 'role', 'fact', 'born', 'trait', 'traitFact'] as const) assert.ok(t[k][0] && t[k][1], `${s.id}.${k}`);
        for (const k of ['fact', 'traitFact'] as const) assert.ok(t[k][0].length < 270 && t[k][0].length > 50, `${s.id}.${k}: ${t[k][0].length}`);
        assert.ok(doc.includes(t.name[0]) && doc.includes(t.trait[0]), `${s.id} missing in the document`);
        if (s.eats) assert.ok(P.SPECIES.some((p) => p.id === s.eats));
    }
});

test('hunters share their prey: short of prey they make less, well fed they help the prey', () => {
    const s = P.fresh();
    s.n.bacteria = 10;
    const alone = P.perGroup(s, 'bacteria');
    s.n.paramecium = 5;
    assert.equal(P.fedOn(s, 'bacteria'), 1);
    assert.ok(Math.abs(P.perGroup(s, 'bacteria') / alone - 1.5) < 1e-9);
    const full = P.perGroup(s, 'paramecium');
    s.n.phage = 5; // a second kind on the same prey: both go short
    assert.equal(P.fedOn(s, 'bacteria'), 0.5);
    assert.equal(P.preyMissing(s, 'bacteria'), 10);
    assert.ok(Math.abs(P.perGroup(s, 'paramecium') / full - 0.5) < 1e-9);
});

test('mutation: the odds add up to 1, are what happens, and only helpful ones spread, in the group the water favours', () => {
    assert.ok(Math.abs(P.ODDS.good + P.ODDS.neutral + P.ODDS.bad - 1) < 1e-9);
    const s = P.fresh();
    s.n.bacteria = 20; s.n.algae = 20;
    let seed = 5;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    for (let i = 0; i < 20_000; i++) { const e = P.mutate(s, rnd); assert.equal(e.env, 'sun'); }
    assert.ok(Math.abs(s.mutations.good / 20_000 - P.ODDS.good) < 0.02);
    assert.ok(Math.abs(s.mutations.bad / 20_000 - P.ODDS.bad) < 0.02);
    assert.equal(s.adapt.sun, s.mutations.good);
    assert.equal(s.adapt.leaf + s.adapt.air, 0);
});

test('the player is told that helpful mutations are far rarer in nature, on the pause card and in the notebook', () => {
    assert.match(X.ODDS_NOTE[0], /Trong game.*Ngoài đời.*đột biến có lợi rất hiếm/);
    assert.match(X.ODDS_NOTE[1], /In nature.*very rare/);
    const js = read(DIR + 'game.js');
    for (const f of ['pause', 'book']) {
        const at = js.indexOf(`function ${f}(`);
        assert.match(js.slice(at, js.indexOf('\n    function ', at + 5)), /X\.ODDS_NOTE/, f);
    }
});

test('buying: the shown price is what is paid, the most one can buy is affordable, no overspending', () => {
    const s = P.fresh();
    assert.equal(P.buy(s, 'algae', 1), false);
    s.bio = 5000;
    const k = P.maxBuy(s, 'algae');
    assert.ok(P.cost(s, 'algae', k) <= 5000 && P.cost(s, 'algae', k + 1) > 5000);
    const price = P.cost(s, 'algae', k);
    assert.ok(P.buy(s, 'algae', k));
    assert.equal(s.bio, 5000 - price);
    assert.equal(P.buyTrait(s, 'paramecium'), false, 'needs ten groups');
});

test('leaves come at a fixed pace, not by chance', () => {
    const s = P.fresh(); s.n.bacteria = 10;
    const at: number[] = [];
    for (let t = 0; t < 200; t++) for (const e of P.step(s, 1, half)) if (e.type === 'leaf') at.push(t);
    assert.ok(at.length >= 4);
    for (let i = 1; i < at.length; i++) assert.equal(at[i] - at[i - 1], P.LEAF_EVERY);
});

test('away: half speed, at most eight hours, nothing is ever lost, a clock set back gives nothing', () => {
    const s = P.fresh(); s.n.bacteria = 10; s.bio = 7;
    const rate = P.rate(s);
    assert.equal(P.away(s, 3600).amount, rate * 1800);
    assert.equal(P.away(s, 90 * 3600).seconds, P.AWAY_CAP);
    const before = s.bio;
    assert.equal(P.away(s, -500).amount, 0);
    assert.equal(s.bio, before);
    assert.equal(s.n.bacteria, 10);
});

test('a drop ends with a whole score; cysts stay, groups start over; the next drop is faster', () => {
    const s = P.fresh();
    assert.equal(P.pack(s), null, 'too early');
    for (const id of ['bacteria', 'algae', 'paramecium', 'cyano', 'euglena']) s.n[id] = 10;
    s.total = 1e9;
    assert.ok(P.canPack(s));
    const r = P.pack(s)!;
    assert.ok(Number.isInteger(r.score) && r.score >= 0 && r.score <= P.MAX_STARS);
    assert.equal(s.cysts, r.cysts);
    assert.equal(s.best, r.score);
    P.start(s, 'paddy');
    assert.equal(s.n.algae, 0);
    assert.equal(s.habitat, r.cysts >= 3 ? 'paddy' : 'pond');
    assert.ok(P.perGroup(s, 'bacteria') > P.perGroup(P.fresh(), 'bacteria'));
    P.start(s, 'lake');
    assert.equal(s.habitat, 'pond', 'a place not reached yet cannot be chosen');
});

test('score is the stars of finished tasks: biomass, cysts and speed add nothing', () => {
    const a = P.fresh(), b = P.fresh();
    b.total = 1e30; b.cysts = 5000; b.mutations.good = 50;
    assert.equal(P.score(a), 0); assert.equal(P.score(b), 0);
    assert.equal(P.MAX_STARS, P.TASKS.reduce((n, q) => n + q.stars, 0));
});

test('tasks: one at a time, in order, stars given once; the first three only need taps, bacteria and a change of water', () => {
    const s = P.fresh();
    assert.deepEqual(P.TASKS.slice(0, 3).map((q) => q.id), ['tap', 'colony', 'water']);
    assert.equal(P.finishTask(s), null, 'not done yet');
    for (let i = 0; i < 15; i++) P.tap(s, half);
    assert.equal(P.task(s)!.done, 15);
    assert.equal(P.finishTask(s)!.id, 'tap');
    assert.equal(s.stars, 1);
    assert.equal(P.finishTask(s), null, 'never twice');
    s.n.bacteria = 5; assert.equal(P.finishTask(s)!.id, 'colony');
    assert.equal(P.setEnv(s, s.env), false, 'the same water is no change');
    assert.ok(P.setEnv(s, 'air')); assert.equal(P.finishTask(s)!.id, 'water');
    assert.equal(P.task(s)!.id, 'hunter');
    s.n.paramecium = 3; assert.equal(P.task(s)!.done, 2, '5 bacteria feed only 2 groups');
    for (const q of P.TASKS) assert.ok(X.TASKS[q.id]?.[0] && X.TASKS[q.id][1] || q.id === 'home', q.id);
    for (const h of P.HABITATS) assert.ok(X.HOME_TASKS[h.id][0] && X.HOME_TASKS[h.id][1], h.id);
    // No countdown, no coming back tomorrow, no pressure.
    assert.doesNotMatch(JSON.stringify([X.TASKS, X.HOME_TASKS]), /ngày mai|còn lại|nhanh lên|hết giờ|tomorrow|hurry|left\b/i);
});

test('fair for newcomers: with no cysts all stars are reached in one long first drop; with many cysts there are no more', async () => {
    const { playDrop } = await import('../../tools/games/pond-drop-sim.mjs');
    for (const [cysts, home] of [[0, 'pond'], [3, 'paddy'], [12, 'puddle'], [30, 'moss'], [80, 'lake'], [400, 'pond']] as const) {
        const s = P.fresh(); s.cysts = cysts; P.start(s, home);
        const r = playDrop(s, 1500, () => {}, P.MAX_STARS) as { t: number; tasks: { id: string; t: number }[] };
        assert.equal(P.score(s), P.MAX_STARS, `${home} with ${cysts} cysts`);
        if (!cysts) assert.ok(r.tasks[2].t < 60, `first three tasks took ${r.tasks[2].t} s`);
    }
});

test('the notebook counts four features of each kind, kept from drop to drop', () => {
    const s = P.fresh();
    assert.equal(P.SEEN_TOTAL, 40);
    s.n.bacteria = 25; s.n.algae = 1; s.seen.algae = 1; s.env = 'leaf';
    P.step(s, 0.1, half);
    assert.equal(P.seenOf(s, 'bacteria'), 3, 'body, water, reproduction');
    assert.equal(P.seenOf(s, 'algae'), 1, 'the water does not suit it');
    s.bio = 1e6; P.buyTrait(s, 'bacteria');
    assert.equal(P.seenAll(s), 5);
    P.start(s, 'pond');
    assert.equal(P.seenAll(s), 5);
    assert.equal(P.seenAll(P.load(P.save(s, 1))!), 5);
});

test('science history: real dates in order, opened by what was seen, each with a source here and a link in the document', () => {
    const doc = read(DOC);
    assert.deepEqual(P.HISTORY, Object.keys(X.HISTORY));
    const years = P.HISTORY.map((h) => Number(X.HISTORY[h].year));
    assert.deepEqual(years, [...years].sort((a, b) => a - b));
    for (const h of P.HISTORY) {
        const m = X.HISTORY[h];
        assert.ok(m.did[0] && m.did[1] && m.means[0] && m.means[1] && m.src, h);
        assert.ok(h === 'mendel' ? !m.id : P.SPECIES.some((s) => s.id === m.id), `${h}: Mendel crossed peas, not a kind of the game`);
        assert.match(doc, new RegExp(`\\| ${m.year} \\| ${m.who.split(',')[0]}[^\\n]*https://`), `${h}: row with a link`);
    }
    assert.match(doc, /Chờ tiến sĩ xác nhận/);
    const s = P.fresh();
    s.cysts = 9999; s.bio = 1e200; s.total = 1e200;
    assert.deepEqual(P.historyOpen(s), [], 'riches open nothing');
    for (const x of P.SPECIES.slice(0, 4)) s.seen[x.id] = 1;
    assert.deepEqual(P.historyOpen(s), ['leeuwenhoek']);
    assert.ok(P.historyNeed(P.HISTORY.length - 1) <= P.SEEN_TOTAL);
    for (const f of FILES) assert.doesNotMatch(read(f), /nobel/i, f); // a protected name, never a reward
});

test('what is earned and what is spent are apart: buying never lowers stars, tasks, cysts or the notebook', () => {
    const s = P.fresh(); s.stars = 12; s.task = 6; s.cysts = 5; s.bio = 1e15; s.n.algae = 20; s.seen.algae = 1;
    P.buy(s, 'bacteria', 10); P.buyTrait(s, 'algae');
    while (P.buyDropper(s));
    assert.ok(s.bio < 1e15);
    assert.equal(P.score(s), 12); assert.equal(s.task, 6); assert.equal(s.cysts, 5);
    assert.ok(P.seenAll(s) >= 2);
});

test('the dropper feeds at a steady pace, does not tap for the player, and starts over with each drop', () => {
    const s = P.fresh(); s.n.bacteria = 20;
    assert.equal(P.buyDropper(s), false, 'not free');
    const before = P.income(s);
    s.bio = P.dropperCost(s)!; assert.ok(P.buyDropper(s));
    assert.equal(s.dropper, 1);
    assert.ok(P.income(s) > before && P.income(s) < before * 1.2, 'a help, not the game');
    let drips = 0;
    for (let i = 0; i < 80; i++) drips += P.step(s, 0.5, half).filter((e) => e.type === 'drip').length;
    assert.equal(drips, 40 / P.DROPPER.every);
    assert.equal(P.task(s)!.done, 0, 'the task counts only real taps');
    const got = P.away(s, 1000 * 3600);
    assert.equal(got.seconds, P.AWAY_CAP); assert.ok(got.capped);
    assert.equal(P.load(P.save(s, 1))!.dropper, 1);
    P.start(s, 'pond'); assert.equal(s.dropper, 0);
});

test('why 1 in X: the fractions are the real odds of the rules, and the rules really behave that way', () => {
    const s = P.fresh(); s.n.algae = 3; s.n.cyano = 2; s.n.euglena = 1; s.env = 'sun';
    assert.deepEqual(P.mutationPool(s), ['algae', 'cyano', 'euglena']);
    const good = P.chance(s, 'good');
    assert.deepEqual([good.a, good.b, good.k, good.low, good.of], [1, 5, 3, 1, 15]);
    const bad = P.chance(s, 'bad');
    assert.deepEqual([bad.top, bad.all, bad.low, bad.of], [3, 30, 1, 10], 'reduced');
    for (const k of ['good', 'neutral', 'bad'] as const) { const c = P.chance(s, k); assert.ok(Math.abs(c.a / c.b - P.ODDS[k]) < 1e-9); }
    let seed = 11, hit = 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    for (let i = 0; i < 30_000; i++) { const e = P.mutate(s, rnd); if (e.kind === 'good' && e.species === 'algae') hit++; }
    assert.ok(Math.abs(hit / 30_000 - 1 / 15) < 0.006, `${hit / 30_000}`);
    // No rarity labels, no crossing of species.
    for (const f of FILES) assert.doesNotMatch(read(f), /\buncommon\b|\brare drop|legendary|\bepic\b|hiếm gặp|cấp hiếm|lai giống|ghép loài/i, f);
    for (const f of FILES) assert.doesNotMatch(read(f), /\b(COMMON|RARE)\b/, f);
});

test('go to: every task has a line on how and a place that exists, and following it finishes the task', () => {
    for (const q of P.TASKS) assert.ok(X.HOW[q.id][0] && X.HOW[q.id][1], q.id);
    for (const home of P.HABITATS) {
        const s = P.fresh(); s.habitat = home.id; s.bio = 1e60;
        for (let guard = 0; P.task(s) && guard < 3000; guard++) {
            if (P.finishTask(s)) continue;
            const g = P.guide(s)!; s.bio = 1e60;
            if (g.at === 'drop') P.tap(s, half);
            else if (g.at === 'water') P.setEnv(s, 'leaf');
            else if (g.at === 'leaf') s.did.leaves++;
            else if (g.at === 'gene' || g.at === 'web') P.step(s, 1, half);
            else if (g.at === 'trait') assert.ok(P.buyTrait(s, g.id!), g.id);
            else assert.ok(P.buy(s, g.id!, 1), g.id);
        }
        assert.equal(P.task(s), null, `${home.id}: stuck at ${P.task(s)?.id}`);
        assert.equal(P.guide(s), null);
    }
    assert.match(read(DIR + 'game.js'), /finishTask\(state\); doneFor/, 'stars come by themselves');
});

test('before and after: the shown numbers are what the purchase gives', () => {
    const s = P.fresh(); s.n.bacteria = 9; s.bio = 1e9;
    const [now, then] = P.preview(s, 'bacteria', 1);
    assert.equal(now, 9 * P.perGroup(s, 'bacteria')); assert.equal(s.n.bacteria, 9, 'only a preview');
    P.buy(s, 'bacteria', 1);
    assert.equal(10 * P.perGroup(s, 'bacteria'), then, 'the doubling at 10 groups is counted');
    const [, evolved] = P.preview(s, 'bacteria', 0, true);
    P.buyTrait(s, 'bacteria'); assert.equal(10 * P.perGroup(s, 'bacteria'), evolved);
});

test('only real kinds, by their real names; a virus is never counted or called a species', () => {
    const doc = read(DOC);
    assert.equal(P.LIVING.length, 9);
    assert.ok(!P.LIVING.includes('phage'));
    for (const s of P.SPECIES) assert.match((X.SPECIES[s.id] as unknown as { latin: string }).latin, s.id === 'phage' ? /^Caudoviricetes$/ : s.id === 'algae' ? /^Chlamydomonas$/ : /^[A-Z][a-z]+ [a-z]+$/, `${s.id}: genus and species`);
    for (const s of P.SPECIES) assert.ok(doc.includes((X.SPECIES[s.id] as unknown as { latin: string }).latin), s.id);
    const s = P.fresh(); s.n.phage = 50;
    assert.equal(P.kinds(s), 1, 'bacteria only');
    const phage = X.SPECIES.phage;
    for (const k of ['name', 'role', 'trait', 'born', 'traitFact'] as const) assert.doesNotMatch(phage[k].join(' '), /loài|sinh vật|species|organism/i, k);
    assert.match(phage.fact[0], /virus.*không có tế bào/);
    assert.match(X.HISTORY.phage.did[0], /một thứ vô hình làm tan vi khuẩn/);
    for (const f of FILES) assert.doesNotMatch(read(f), /(virus|phage|thực khuẩn) ăn|(virus|phage)s? (that )?eats?/i, f); // a virus does not eat
    for (const f of FILES) {
        const text = read(f);
        assert.doesNotMatch(text, /\bLUCA\b|\bprions?\b|tổ tiên chung|common ancestor|\bsứa\b|jellyfish/i, f);
        assert.doesNotMatch(text, /loài (thể thực khuẩn|virus|phage)|(virus|thể thực khuẩn|phage) (là|is|are) (một |a )?(loài|sinh vật|species|organism)/i, f);
        assert.doesNotMatch(text, /'\?\?\?'/, `${f}: unmet kinds show their real names`);
    }
});

test('fact check of 22/12/2026 (doc 74b): the seven wrong statements stay fixed', () => {
    const js = read(DIR + 'game.js'), life = read(DIR + 'life.js'), text = read(DIR + 'text.js');
    // 1, 2: counted as kinds of living things, never as species.
    assert.doesNotMatch(js + text, /loài đang sống|loài cùng sống|\d+ loài\b|mười loài/i);
    assert.match(js, /Chưa gặp virus này/);
    assert.match(ownGames.find((x) => x.id === ID)!.description, /chín nhóm sinh vật.*một loại virus/);
    // 3: a virus has hosts, not a favourite water; it is seen when bacteria are enough, whatever the water.
    assert.match(js, /if \(s\.virus\) row\(.*vi khuẩn làm vật chủ/);
    const s = P.fresh(); s.n.phage = 2; s.n.bacteria = 1; s.env = 'leaf';
    P.step(s, 0.1, half); assert.equal(s.seenWater.phage, 0, 'not by its water');
    s.n.bacteria = 9; s.env = 'air'; P.step(s, 0.1, half); assert.equal(s.seenWater.phage, 1);
    // 4: no steering for the phage.
    const drift = life.slice(life.indexOf('function drift('), life.indexOf('function hunt('));
    assert.match(life, /if \(e\.id === 'phage'\) drift\(/); assert.doesNotMatch(drift, /atan2|e\.prey|near/); assert.match(life, /phage: 0,/);
    // 5: a mutation spreads in its own kind.
    assert.match(js, /lan ra trong đàn\. Trong game, mọi bên hợp nước cùng được/); assert.match(life, /if \(q\.id === m\.species\)/);
    // 6, 7
    assert.match(X.HISTORY.leeuwenhoek.means[0], /Hai năm trước/);
    assert.equal(X.HISTORY.winogradsky.id, 'bacteria');
    assert.equal(X.HISTORY.margulis.id, 'algae');
    assert.match(X.HISTORY.gause.means[0], /thỉnh thoảng thả thêm cả hai loài/);
    assert.doesNotMatch(js.slice(js.indexOf('function showNext('), js.indexOf('function facts(')), /trùng giày|thực khuẩn|phage/i);
});

test('microscope: three powers, true to scale, each kind only where its real size can be seen', () => {
    assert.deepEqual(P.SCOPE, [40, 100, 400]);
    assert.ok(Math.abs(P.fieldOf(40) / P.fieldOf(400) - 10) < 1e-9 && Math.abs(P.fieldOf(100) / P.fieldOf(400) - 4) < 1e-9, 'the view shrinks as the power grows');
    assert.deepEqual(P.scopesOf('bacteria'), [400]);
    assert.deepEqual(P.scopesOf('phage'), [], 'no light microscope shows a virus');
    assert.deepEqual(P.scopesOf('amoeba'), [40]);
    for (const id of P.LIVING) assert.ok(P.scopesOf(id).length > 0, id);
    for (const s of P.SPECIES) { const [lo, hi, mid] = P.SIZE[s.id]; assert.ok(lo > 0 && lo <= hi && mid > 0, s.id); if (s.id !== 'cyano') assert.ok(mid >= lo && mid <= hi, s.id); }
    for (const p of P.SCOPE) { const part = P.SCALE_BAR[p] / P.fieldOf(p); assert.ok(part > 0.2 && part < 0.5, `bar at x${p}`); }
    const doc = read(DOC);
    for (const id of ['paramecium', 'euglena', 'algae', 'rotifer', 'didinium']) assert.ok(doc.includes(`${P.SIZE[id][0]}–${P.SIZE[id][1]}`), `${id}: size in the document`);
    assert.match(read(DIR + 'text.js'), /Kính hiển vi quang học thường không thấy rõ hình, phải dùng kính hiển vi điện tử/);
});

test('first seen under the microscope: once per kind, only at a power that shows it, kept with its day', () => {
    const s = P.fresh();
    assert.equal(P.spot(s, 'bacteria', 40, '2026-12-22'), false, 'too small at x40');
    assert.equal(P.spot(s, 'phage', 400, '2026-12-22'), false, 'never a virus');
    assert.equal(P.spot(s, 'bacteria', 400, '2026-12-22'), true);
    assert.equal(P.spot(s, 'bacteria', 400, '2026-12-23'), false, 'once');
    P.start(s, 'pond');
    assert.deepEqual(P.load(P.save(s, 1))!.spotted, { bacteria: { day: '2026-12-22', power: 400 } });
    const odd = P.load('{"v":2,"spotted":{"phage":{"day":"2026-01-01","power":400},"algae":{"day":"<b>","power":100},"amoeba":{"day":"2026-01-01","power":40}}}')!;
    assert.deepEqual(odd.spotted, { amoeba: { day: '2026-01-01', power: 40 } });
});

test('rewards come by themselves, tabs carry no red dot or number', () => {
    const js = read(DIR + 'game.js'), css = read(DIR + 'game.css');
    assert.doesNotMatch(js, /'Claim|Nhận thưởng|Nhận sao|classList\.toggle\('dot'/);
    assert.match(js, /flyStars\(q\.stars\)/);
    assert.doesNotMatch(css, /\.dot|::after/);
    assert.match(js, /if \(tab === name\) items\.forEach/, 'the edge goes once the tab is opened');
});

test('breeding follows the biology: one copy of each gene, two and two by meiosis, 1 in 4 for two genes', () => {
    let seed = 3;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    let both = 0, all = 0;
    for (let i = 0; i < 4000; i++) {
        const kids = P.young([1, 0, 1, 0], [0, 1, 1, 0], rnd);
        assert.equal(kids.length, 8, 'two zygotes, four young each');
        for (let z = 0; z < 2; z++) for (const g of [0, 1]) assert.equal(kids.slice(z * 4, z * 4 + 4).reduce((n, k) => n + k[g], 0), 2, 'each gene two and two');
        for (const k of kids) { assert.equal(k[2], 1, 'both have it'); assert.equal(k[3], 0, 'neither has it'); all++; if (k[0] && k[1]) both++; }
    }
    assert.ok(Math.abs(both / all - 1 / 4) < 0.02, `${both / all}`);
    assert.deepEqual(P.crossChance([1, 0, 1, 0], [0, 1, 1, 0]), { differ: [0, 1], of: 4 });
});

test('breeding: only grown green algae cross, about a minute to the best strain, no waiting for days, nothing random is bought', () => {
    const s = P.fresh();
    assert.equal(P.crossBlock(s, 0, 1), 'young'); assert.equal(P.cross(s, 0, 1), false);
    s.n.algae = 10; const before = P.perGroup(s, 'algae');
    assert.equal(P.cross(s, 1, 1), false, 'not with itself');
    assert.ok(P.cross(s, 0, 1)); assert.equal(P.cross(s, 2, 3), false, 'one at a time');
    assert.ok(P.BREED.seconds <= 60);
    assert.deepEqual(P.stepBreed(s, P.BREED.seconds, () => 0.4).map((e) => e.type), ['young']);
    assert.equal(P.crossBlock(s, 0, 1), 'choose');
    const best = s.breed.kids!.map(P.goodGenes); assert.ok(P.keepYoung(s, best.indexOf(Math.max(...best)), '2026-12-22'));
    if (P.bestStrain(s) > 1) { assert.equal(s.breed.first, '2026-12-22'); assert.ok(P.perGroup(s, 'algae') > before); }
    assert.equal(s.stars, 0, 'no stars for it');
    assert.equal(s.breed.chart.length, 1);
    assert.deepEqual(P.load(P.save(s, 1))!.breed, s.breed);
    P.start(s, 'pond'); assert.ok(s.breed.strains.length >= 4, 'strains stay from drop to drop');
    const js = read(DIR + 'game.js');
    for (const id of P.SPECIES.map((x) => x.id)) { const why = X.BREED.why[id]; if (id === 'algae' || id === 'paramecium') assert.equal(why, undefined); else assert.ok(why[0] && why[1], id); }
    assert.match(X.BREED.chip[0], /Khác loài thì không thể sinh con chung/);
    assert.match(js, /X\.BREED\.chip/);
    assert.match(X.BREED.chosen[0], /chọn lọc nhân tạo.*không tạo ra gen mới.*không phải lúc nào cũng tốt hơn/); // doc 74b, section 20
    assert.match(js, /X\.BREED\.chosen/);
    assert.match(js, /gen minh hoạ, không phải gen có thật/);
});

test('no good gene is ever lost when old lines make room for new ones', () => {
    let seed = 9;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    for (let run = 0; run < 60; run++) {
        const s = P.fresh(); s.n.algae = 10;
        for (let g = 0; g < 25; g++) {
            const n = s.breed.strains.length, i = Math.floor(rnd() * n), j = (i + 1 + Math.floor(rnd() * (n - 1))) % n;
            assert.ok(P.cross(s, i, j)); P.stepBreed(s, 99, rnd); P.keepYoung(s, Math.floor(rnd() * 8), '2026-12-22');
            assert.ok(s.breed.strains.length <= P.BREED.keep);
            for (let k = 0; k < P.BREED.genes; k++) assert.ok(s.breed.strains.some((x) => x[k]), `gene ${k} lost`);
        }
    }
});

test('conjugation makes no young and shows no Mendel square; 9 in 16 stands only with the peas', () => {
    const s = P.fresh(); s.n.paramecium = 12;
    assert.ok(P.conjugate(s)); P.stepBreed(s, 99, half);
    assert.equal(s.n.paramecium, 12); assert.equal(s.breed.joined, 1); assert.equal(P.conjugate(s), false, 'once a drop');
    P.start(s, 'pond'); assert.equal(s.breed.joined, 0);
    assert.match(X.BREED.paramecium[0], /không tạo thêm con/);
    const js = read(DIR + 'game.js'), page = js.slice(js.indexOf('function breedParamecium('), js.indexOf('function breedOthers('));
    assert.doesNotMatch(page, /square|crossChance|1\/4/);
    const text = read(DIR + 'text.js').split('\n').filter((l) => /9 phần trong 16|9\/16/.test(l));
    assert.equal(text.length, 1); assert.match(text[0], /Mendel.*AaBb với AaBb, hai gen độc lập, trội hoàn toàn/);
    for (const f of FILES) assert.doesNotMatch(read(f), /luôn lấy cái tốt|hatch now|skip/i, f);
});

test('carrying capacity: a curve without a wall; buying never lowers what the drop makes', () => {
    const s = P.fresh(); let last = 1;
    for (const n of [0, 50, 150, 300, 600, 5000]) { const c = P.crowdCost(n); assert.ok(c >= last || n === 0); last = c; }
    assert.equal(P.crowdCost(0), 1);
    s.n.bacteria = 100_000; assert.ok(P.crowd(s) < 1, 'never full');
    s.bio = 1e300; s.n.bacteria = 400; assert.ok(P.buy(s, 'algae', 1), 'still possible when very crowded');
    const t = P.fresh(); t.bio = 1e200;
    for (let i = 0; i < 300; i++) { const before = P.rate(t); assert.ok(P.buy(t, i % 3 ? 'bacteria' : 'algae', 1)); assert.ok(P.rate(t) >= before); }
    // Nothing bought is random, and nothing speeds the clock for a while.
    for (const f of FILES) assert.doesNotMatch(read(f), /serum|extract|tăng tốc trong|speed boost|2x speed/i, f);
});

test('the step up says what really starts over and what really stays', () => {
    const s = P.fresh();
    for (const id of P.LIVING.slice(0, 6)) { s.n[id] = 30; s.seen[id] = 1; }
    s.total = 1e10; s.dropper = 3; s.traits.algae = 1; s.adapt.sun = 4; s.bio = 500; s.stars = 9; s.task = 5;
    const seen = P.seenAll(s), r = P.pack(s)!;
    P.start(s, 'pond');
    assert.deepEqual([s.bio, s.n.algae, s.traits.algae, s.adapt.sun, s.dropper, s.stars, s.task], [0, 0, 0, 0, 0, 0, 0], 'starts over');
    assert.deepEqual([s.cysts, s.best, P.seenAll(s)], [r.cysts, r.score, seen], 'stays');
    const js = read(DIR + 'game.js'), up = js.slice(js.indexOf('function rankUp('), js.indexOf('var noted'));
    assert.equal(up.match(/button\(/g)?.length, 1, 'one button');
    assert.doesNotMatch(up, /setTimeout|FX\.sound|Nhận|Claim/);
    assert.match(read(DIR + 'game.css'), /prefers-reduced-motion: reduce\) \{ \.rays, \.fly \{ display: none; \}/);
});

test('a saved game comes back the same; broken or odd ones never crash', () => {
    const s = P.fresh(); s.n.algae = 12; s.bio = 345.5; s.env = 'air'; s.cysts = 4; s.traits.algae = 1;
    const back = P.load(P.save(s, 1000))!;
    assert.deepEqual(back, s);
    for (const bad of [null, '', '{', '[]', '{"v":1}', 'null']) assert.equal(P.load(bad), null);
    const odd = P.load('{"v":2,"stars":999,"best":999,"task":2,"bio":-5,"n":{"algae":"x","bacteria":1e99},"env":"moon","habitat":"mars","at":"no","bestBy":{"pond":"x"}}')!;
    assert.equal(odd.bio, 0); assert.equal(odd.n.algae, 0); assert.equal(odd.env, 'sun'); assert.equal(odd.habitat, 'pond');
    assert.ok(Number.isFinite(P.rate(odd)));
    assert.equal(odd.stars, 2, 'stars follow the tasks, whatever the file says');
    assert.equal(odd.best, P.MAX_STARS);
});

test('pace: a player machine meets a hunter within 2 minutes, 5 kinds within 5, and never waits over 90 seconds in the first drop', async () => {
    const { playDrop } = await import('../../tools/games/pond-drop-sim.mjs');
    const s = P.fresh();
    const r = playDrop(s, 1200) as unknown as { t: number; longest: number; first: Counts };
    assert.ok(r.first.paramecium < 120, `first hunter at ${r.first.paramecium}`);
    assert.ok(Object.values(r.first).filter((t) => t <= 300).length >= 5);
    assert.ok(r.longest < 90, `waited ${r.longest} s`);
    assert.ok(r.t > 360 && r.t < 1080, `first drop took ${r.t} s`);
});

test('the business document: green-light section, G at least 70, score choice and away rule', () => {
    const doc = read(DOC);
    assert.match(doc, /Vì sao làm game này/);
    const g = /G = [^\n]*= \*\*(\d+(?:,\d+)?)\*\*/.exec(doc);
    assert.ok(g && Number(g[1].replace(',', '.')) >= 70);
    for (const w of ['round_end', '8 giờ', 'Cổng 2', 'localStorage']) assert.ok(doc.includes(w), w);
});

// ─── Papers (doc 74, section 3g) ───
type Ends = Record<'full' | 'short' | 'wrong', [string, string]>;
type Review = { ok: boolean; why?: string; rank?: number; tip?: string; first?: boolean; kept?: boolean };
type PaperState = State & { papers: Record<string, { rank: number; notes: string[]; end: string; day: string }> };
const PP = P as unknown as {
    PAPERS: { id: string; pic: string; a: string[]; b: string[]; near: string[]; off: string[] }[]; PAPER_AT: number; fresh(): PaperState; load(t: string): PaperState; save(s: PaperState, now: number): string; start(s: PaperState, id: string): void;
    noted(s: PaperState, n: string): boolean; notesFor(s: PaperState, id: string): string[]; paperOpen(s: PaperState, id: string): boolean; paperNeeds(s: PaperState, id: string): string;
    review(id: string, notes: string[], end: string): Review; publish(s: PaperState, id: string, notes: string[], end: string, day: string): Review | null;
};
const XP = X as unknown as { NOTES: Counts2; PAPERS: Record<string, { ask: [string, string]; ends: Ends; hint: [string, string]; a: [string, string]; b: [string, string] }>; RANKS: [string, string][] };
function reader(): PaperState {
    const s = PP.fresh(); s.drops = 1; s.breed.first = '2026-12-22';
    for (const { id } of P.SPECIES) { for (const k of ['seen', 'seenMany', 'seenTraits', 'seenWater'] as const) (s as unknown as Record<string, Counts>)[k][id] = 1; if (id !== 'phage') s.spotted[id] = { day: '2026-12-22', power: 40 }; }
    return s;
}

test('papers: every question, page and conclusion is written, and every question can be answered in full', () => {
    const s = reader();
    for (const q of PP.PAPERS) {
        const x = XP.PAPERS[q.id]; assert.ok(x, q.id);
        for (const t of [x.ask, x.hint, x.a, x.b, x.ends.full, x.ends.short, x.ends.wrong]) assert.ok(t[0] && t[1], q.id);
        const all = [...q.a, ...q.b, ...q.near, ...q.off]; assert.equal(new Set(all).size, all.length, q.id);
        for (const n of all) assert.ok(XP.NOTES[n]?.[0] && XP.NOTES[n][1], n);
        assert.ok(PP.paperOpen(s, q.id), q.id); assert.ok(PP.notesFor(s, q.id).length >= 4, q.id);
        assert.equal(PP.review(q.id, [q.a[0], q.b[0]], 'full').rank, 3);
    }
    for (const n of Object.keys(XP.NOTES)) assert.ok(PP.PAPERS.some((q) => [...q.a, ...q.b, ...q.near, ...q.off].includes(n)), `${n} is never used`);
    assert.deepEqual(XP.RANKS.map((r) => r[0]), ['Thư gửi Hội', 'Bài báo', 'Bài được chọn lên bìa']);
});

test('papers: quality alone makes the rank, a mismatch gets a hint and costs nothing', () => {
    const [a, b, near, off] = ['didinium.seen', 'didinium.trait', 'amoeba.seen', 'algae.seen'];
    assert.equal(PP.review('hunt', [a, b], 'full').rank, 3); assert.equal(PP.review('hunt', [a, b], 'short').rank, 2);
    assert.equal(PP.review('hunt', [a, near], 'full').rank, 2); assert.equal(PP.review('hunt', [a, near], 'short').rank, 1);
    assert.equal(PP.review('hunt', [a, near], 'full').tip, 'b'); assert.equal(PP.review('hunt', [a, b], 'short').tip, 'short');
    assert.deepEqual(PP.review('hunt', [a, b], 'wrong'), { ok: false, why: 'end' });
    assert.deepEqual(PP.review('hunt', [a, off], 'full'), { ok: false, why: 'off', note: off });
    assert.equal(PP.review('hunt', ['amoeba.seen', 'paramecium.many'], 'full').why, 'a');
    assert.equal(PP.review('hunt', [a, a], 'full').ok, false); assert.equal(PP.review('hunt', [a], 'full').ok, false);
    const s = reader(), before = JSON.stringify(s);
    assert.equal(PP.publish(s, 'hunt', [a, b], 'wrong', '2026-12-22')?.ok, false); assert.equal(JSON.stringify(s), before, 'a refused paper changes nothing');
    const core = read(DIR + 'core.js'), part = core.slice(core.indexOf('Papers: a question'), core.indexOf('function seenOf('));
    assert.doesNotMatch(part, /random|bio|cysts|stars|Date|left|seconds/, 'no luck, no waiting, no reward');
});

test('papers: the first is always a letter, a rewrite never lowers it, and they stay with the notebook', () => {
    const s = reader(), day = '2026-12-22', bio = s.bio;
    const one = PP.publish(s, 'hunt', ['didinium.seen', 'didinium.trait'], 'full', day); assert.ok(one?.first); assert.equal(one.rank, 1);
    assert.equal(PP.publish(s, 'hunt', ['didinium.seen', 'didinium.trait'], 'full', day)?.rank, 3); assert.equal(s.papers.hunt.rank, 3);
    assert.ok(PP.publish(s, 'hunt', ['didinium.seen', 'amoeba.seen'], 'short', day)?.kept); assert.equal(s.papers.hunt.rank, 3);
    assert.equal(s.bio, bio); PP.start(s, 'pond'); assert.equal(s.papers.hunt.rank, 3);
    assert.deepEqual(PP.load(PP.save(s, 1)).papers, s.papers);
    const bad = JSON.parse(PP.save(s, 1)); bad.papers = { hunt: { rank: 9, notes: ['didinium.seen', 'amoeba.seen'], end: 'short', day }, size: { rank: 3, notes: ['x', 'y'], end: 'full', day }, nope: 1 };
    assert.deepEqual(Object.entries(PP.load(JSON.stringify(bad)).papers).map(([k, v]) => k + v.rank), ['hunt1']);
    const old = JSON.parse(PP.save(s, 1)); delete old.papers; assert.deepEqual(PP.load(JSON.stringify(old)).papers, {});
    assert.match(X.HISTORY.leeuwenhoek.did[0], /Ông viết thư gửi Hội Hoàng gia Anh; thư được dịch và in năm 1677/);
});

test('papers: only pages really seen can be used, and nothing opens too early', () => {
    const s = PP.fresh(); for (const q of PP.PAPERS) assert.equal(PP.paperOpen(s, q.id), false);
    assert.equal(PP.publish(s, 'move', ['algae.seen', 'paramecium.seen'], 'full', '2026-12-22'), null);
    const r = reader(); r.seen.amoeba = 0; r.spotted = {}; assert.ok(!PP.notesFor(r, 'hunt').includes('amoeba.seen')); assert.equal(PP.paperNeeds(r, 'size'), 'rotifer.size');
    assert.equal(PP.publish(r, 'hunt', ['didinium.seen', 'amoeba.seen'], 'full', '2026-12-22'), null);
});

test('the news page is a shared part: text only, no network, no knowledge of the game', () => {
    const js = read('public/g/news-page.js');
    assert.doesNotMatch(js, /innerHTML|insertAdjacentHTML|fetch|XMLHttp|PondCore|PondText|localStorage/); assert.match(js, /textContent = text/);
    assert.match(read(DIR + 'index.html'), /news-page\.css/);
});

// ─── The lab bench (doc 74, section 3h; facts in 74b, section 21) ───
type Lab = { scope: number; heat: number; on: number; temp: number; warm: number; uv: number; spin: number; clean: number; done: Counts };
type LabState = PaperState & { lab: Lab };
type Tool = 'scope' | 'heat' | 'uv' | 'spin';
const PL = P as unknown as {
    LAB: Record<Tool, number[]>; HEAT: { min: number; max: number; every: number }; WARM: Record<string, [number, number, number]>; UV: Record<'low' | 'high', { level: number; kill: number; mutations: number }>; SPIN: number[];
    fresh(): LabState; load(t: string): LabState; save(s: LabState, n: number): string; start(s: LabState, id: string): void; step(s: LabState, dt: number, r: () => number): Event[]; labCost(s: LabState, t: Tool): number | null; buyLab(s: LabState, t: Tool): boolean;
    warmth(s: LabState, id: string): number; overheated(s: LabState, id: string): boolean; setHeat(s: LabState, on: number, temp: number): boolean; flash(s: LabState, d: string, r: () => number): { lost: number; events: Event[] } | null; spin(s: LabState): boolean; zygotes(s: LabState): number;
};
const XL = (X as unknown as { LAB: Record<string, Record<'name' | 'short' | 'fact' | 'rule', [string, string]> & { src: string; safe?: [string, string] }> }).LAB;
const XT = X as unknown as { CHAPTERS: [string, string][]; TRIALS: Record<string, Record<'say' | 'act' | 'got', [string, string]>> };
const PT = P as unknown as { TRIALS: { id: string; chapter: number; tool: string; after?: string }[]; trial(s: LabState, tool?: string): { id: string } | null; tried(s: LabState, id: string, power?: number, dose?: string): boolean };
function owner(): LabState { const s = PL.fresh(); s.bio = 1e12; for (const t of ['scope', 'heat', 'uv', 'spin'] as Tool[]) assert.ok(PL.buyLab(s, t)); for (const { id } of P.SPECIES) s.n[id] = 20; return s; }

test('bench: bought only with biomass, the first step within a minute, later steps dearer', async () => {
    const { playDrop } = await import('../../tools/games/pond-drop-sim.mjs');
    for (const [t, c] of Object.entries(PL.LAB)) for (let i = 1; i < c.length; i++) assert.ok(c[i] > c[i - 1] * 10, t);
    const first = Math.min(...Object.values(PL.LAB).map((c) => c[0])); assert.equal(first, PL.LAB.scope[0]);
    const s = P.fresh(); playDrop(s, 60); assert.ok(s.total > first * 10, 'plenty left for the living kinds'); const q = P.fresh(); playDrop(q, 30); assert.ok(q.total > first, `${q.total}`);
    const poor = PL.fresh(); assert.equal(PL.buyLab(poor, 'scope'), false); poor.bio = first; assert.ok(PL.buyLab(poor, 'scope')); assert.equal(poor.bio, 0); assert.equal(poor.cysts, 0);
    const all = read(DIR + 'lab.js') + read(DIR + 'text.js') + read(DIR + 'game.js');
    assert.doesNotMatch(all, /đá quý|gems?\b|kim cương|bỏ qua thời gian|skip time|siêu hiếm|legendary|\bepic\b|đếm ngược|countdown/i);
    assert.doesNotMatch(read(DIR + 'lab.js'), /Chip\(|setInterval|badge|\.dot/, 'no Chip, no countdown, no red dot at the bench');
});

test('bench: each upgrade sits on its own tool, and has a fact with its source', () => {
    const js = read(DIR + 'lab.js'); assert.match(js, /head\.appendChild\(buy\)/);
    for (const id of ['scope', 'heat', 'uv', 'spin', 'drip']) { const d = XL[id]; assert.ok(d.fact[0] && d.fact[1] && d.rule[0] && d.src, id); }
    assert.match(XL.uv.safe![0], /chỉ người lớn được dùng/); assert.match(XL.spin.fact[0], /to hơn hoặc đặc hơn/); assert.match(XL.spin.rule[0], /không chọn được con tốt hơn/); assert.match(XL.drip.fact[0], /gần như giống nhau/);
    assert.match(XL.scope.fact[0], /dài gấp 400 lần/); assert.match(XL.heat.rule[0], /cộng trừ 2 °C.*có loài ngừng lớn, có loài ngừng chia, có loài chết\. Trong game, cả ba đều làm đàn vơi dần/); // 74b, section 23
    assert.match(js, /ask = k\.button\('ask', '\?', learn\)/, 'facts open on a still page only');
});

test('incubator: best inside the range, slow around it, fewer groups only where a source says too hot', () => {
    const s = owner();
    for (const { id } of P.SPECIES) {
        const [from, to, hot] = PL.WARM[id]; assert.ok(from < to && (hot === 0 || hot > to), id);
        PL.setHeat(s, 1, from); assert.equal(PL.warmth(s, id), 1.25); PL.setHeat(s, 1, to); assert.equal(PL.warmth(s, id), 1.25);
        PL.setHeat(s, 1, from - 3); assert.ok(PL.warmth(s, id) < 1 && PL.warmth(s, id) >= 0.5, id); PL.setHeat(s, 1, 45); assert.equal(PL.overheated(s, id), hot > 0, id);
        PL.setHeat(s, 0, 45); assert.equal(PL.warmth(s, id), 1, 'off changes nothing');
    }
    for (const id of ['euglena', 'amoeba', 'rotifer', 'didinium']) assert.equal(PL.WARM[id][2], 0, `${id}: no number in doc 74b`);
    PL.setHeat(s, 1, 45); for (let t = 0; t < 400; t++) PL.step(s, 1, half);
    assert.equal(s.n.bacteria, 1, 'dwindles, never dies out'); assert.equal(s.n.amoeba, 20); PL.setHeat(s, 1, 99); assert.equal(s.lab.temp, 45);
});

test('UV: more light, more mutations and more loss, with the usual odds', () => {
    const low = owner(), high = owner(); assert.equal(PL.flash(high, 'high', half), null, 'needs the next step'); PL.buyLab(high, 'uv');
    const a = PL.flash(low, 'low', half)!, b = PL.flash(high, 'high', half)!;
    assert.ok(b.lost > a.lost * 3); assert.equal(a.events.length, 1); assert.equal(b.events.length, 6); assert.ok(b.events.every((e) => e.kind === 'neutral'));
    for (let i = 0; i < 20; i++) PL.flash(high, 'high', half); assert.ok(Object.values(high.n).every((n) => n >= 1), 'every kind lives on');
    // Flashing again and again does not pay: the drop makes less than before.
    let seed = 5; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    const s = owner(); PL.buyLab(s, 'uv'); for (const { id } of P.SPECIES) s.n[id] = 60; const was = P.rate(s); for (let i = 0; i < 10; i++) PL.flash(s, 'high', rnd); assert.ok(P.rate(s) < was);
});

test('centrifuge: parts species, gives more young and never better odds', () => {
    const s = owner(); assert.equal(PL.zygotes(s), 2); assert.ok(PL.spin(s)); assert.equal(PL.spin(s), false, 'one clean sample at a time'); assert.equal(PL.zygotes(s), 3);
    const c = P as unknown as { cross(s: LabState, i: number, j: number): boolean }; let seed = 9; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    let good = 0, all = 0;
    for (let i = 0; i < 600; i++) { s.breed.kids = null; s.breed.strains = [[1, 0, 0, 0], [0, 1, 0, 0]]; s.lab.clean = 0; PL.spin(s); assert.ok(c.cross(s, 0, 1)); PL.step(s, 13, rnd); assert.equal(s.breed.kids!.length, 12); assert.equal(s.lab.clean, 0); all += 12; good += s.breed.kids!.filter((k: number[]) => k[0] && k[1]).length; }
    assert.ok(Math.abs(good / all - 0.25) < 0.02, String(good / all)); assert.equal(PL.load(PL.save(s, 1)).breed.kids!.length, 12);
});

test('bench: lenses stay, the other tools start over, and an older save keeps its lenses', () => {
    const s = owner(); PL.setHeat(s, 1, 27); PL.spin(s); assert.deepEqual(PL.load(PL.save(s, 1)).lab, s.lab);
    PL.start(s, 'pond'); assert.deepEqual([s.lab.scope, s.lab.heat, s.lab.on, s.lab.uv, s.lab.spin, s.lab.clean], [1, 0, 0, 0, 0, 0]);
    const old = JSON.parse(PL.save(s, 1)); delete old.lab; assert.equal(PL.load(JSON.stringify(old)).lab.scope, 3); assert.equal(PL.fresh().lab.scope, 0);
    const odd = JSON.parse(PL.save(owner(), 1)); odd.lab = { scope: 99, heat: -1, uv: 'x', spin: 1.7, temp: 900, clean: 5 }; const l = PL.load(JSON.stringify(odd)).lab; assert.deepEqual([l.scope, l.heat, l.uv, l.spin, l.on, l.clean], [3, 0, 0, 1, 0, 1]);
});

test('experiments: one sentence, one action, a result at once, in short chapters from easy to hard', () => {
    const ids = PT.TRIALS.map((q) => q.id); assert.deepEqual(Object.keys(XT.TRIALS).sort(), [...ids].sort());
    PT.TRIALS.forEach((q, i) => {
        const x = XT.TRIALS[q.id]; assert.ok(x.say[1] && x.act[1] && x.got[1], q.id);
        assert.ok(x.say[0].length <= 160 && x.got[0].length <= 125 && x.act[0].length <= 70, `${q.id}: too long`); assert.equal((x.act[0].match(/\./g) || []).length, 1, `${q.id}: one thing to do`);
        if (q.after) assert.ok(ids.indexOf(q.after) < i, q.id); if (i) assert.ok(q.chapter - PT.TRIALS[i - 1].chapter <= 1 && q.chapter >= PT.TRIALS[i - 1].chapter);
    });
    XT.CHAPTERS.forEach((_, c) => assert.equal(PT.TRIALS.filter((q) => q.chapter === c).length, 2));
    for (const id of ['lens', 'drop', 'warm', 'both', 'closer', 'sink', 'flash']) assert.match(XT.TRIALS[id].say[0], /iống như/, `${id}: a likeness, not "là"`);
});

test('experiments follow the rules of the drop, are remembered and give nothing', () => {
    const s = owner(); const yes = (id: string, power = 0, dose = '') => assert.ok(PT.tried(s, id, power, dose), id), no = (id: string, power = 0, dose = '') => assert.ok(!PT.tried(s, id, power, dose), id);
    no('lens'); yes('lens', 40); no('closer', 100); yes('closer', 400); no('drop'); s.dropper = 1; yes('drop'); no('warm');
    const heats = (id: string) => { const out: number[] = []; for (let t = 10; t <= 45; t++) { PL.setHeat(s, 1, t); if (PT.tried(s, id)) out.push(t); } return out; };
    assert.deepEqual(heats('warm'), [25, 26, 27, 28]); assert.deepEqual(heats('both'), [28], 'the text says 28 °C'); PL.setHeat(s, 1, 30); assert.ok(PL.warmth(s, 'algae') < 1 && PL.warmth(s, 'paramecium') > 1, 'a little hotter: algae slow down, paramecia do not');
    assert.match(XT.TRIALS.drop.say[0], /không bao giờ bằng miệng/);
    no('sink'); PL.spin(s); yes('sink'); yes('flash', 0, 'low'); no('flash', 0, 'high'); yes('more', 0, 'high');
    assert.equal(PT.trial(s)!.id, 'lens'); s.lab.done.lens = 1; assert.equal(PT.trial(s)!.id, 'drop'); assert.equal(PT.trial(s, 'scope')!.id, 'closer');
    assert.deepEqual(PL.load(PL.save(s, 1)).lab.done, { lens: 1 }); PL.start(s, 'pond'); assert.deepEqual(s.lab.done, { lens: 1 });
});
