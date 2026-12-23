import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Du Lịch Trong Bụng: theo thức ăn qua hệ tiêu hoá, nhỏ đúng enzyme đúng chỗ. docs/nghiep-vu/86-meal-journey.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-meal-journey', DIR = 'public/g/meal-journey/', DOC = 'docs/nghiep-vu/86-meal-journey.md', SOURCES = 'docs/nghiep-vu/86b-nguon-meal-journey.md';
const SCRIPTS = ['core.js', 'text.js', 'art.js', 'scene.js', 'lab.js', 'game.js'], FILES = ['index.html', 'game.css', ...SCRIPTS].map((f) => DIR + f);
type N = Record<string, number>;
type Piece = { id: number; k: string; step: number; u: number; val: number; lane: number };
type State = { food: number; total: number; n: N; stars: number; task: number; best: number; recipes: number; meals: number; meal: string; sticks: number; pieces: Piece[]; recent: string[]; did: N; got: N; worked: N; wait: N; seen: N; at?: number };
type Pair = [string, string];
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    KINDS: Record<string, { steps: number }>; KIND_IDS: string[]; IDS: string[]; DOSES: string[]; HELPERS: { id: string; jobs: [string, number, number, string[]][] }[]; MEALS: { id: string; need: number; dishes: [string, string[]][]; task: { kinds: string[] } }[]; TASKS: { id: string; stars: number }[]; HISTORY: { year: number; need: number }[]; SPAN: Record<string, [number, number]>;
    MAX_STARS: number; SEEN_TOTAL: number; AWAY_CAP: number; DOSE_BONUS: number; LAB: { pepsin(x: number): number; surface(n: number): number; wall(f: number, h: number): number };
    fresh(): State; cost(s: State, id: string, k: number): number; maxBuy(s: State, id: string): number; buy(s: State, id: string, k: number): boolean; buySticks(s: State): boolean; bite(s: State, id: string): Piece[] | null; blocked(s: State): string; step(s: State, dt: number): { type: string; piece?: Piece; zone?: string; helper?: string; value?: number }[]; dose(s: State, id: string): { ok: boolean; why?: string; pieces?: Piece[] };
    value(id: string, n: number): number; rate(s: State): number; balance(s: State): number; task(s: State): { id: string; done: number; of: number; stars: number } | null; finishTask(s: State): unknown; guide(s: State): { at: string; id?: string } | null; canEnd(s: State): boolean; end(s: State): { score: number; recipes: number } | null; start(s: State, id: string): boolean; mealOpen(s: State, id: string): boolean; away(s: State, sec: number): { seconds: number; food: number }; save(s: State, now: number): string; load(t: string | null): State | null; seenAll(s: State): number; zoneOf(u: number): string;
};
const X = require('../../' + DIR + 'text.js') as { NAME: Pair; KINDS: Record<string, { name: Pair; steps: Pair[] }>; HELPERS: Record<string, Record<string, Pair>>; DISHES: Record<string, Pair>; MEALS: Record<string, { name: Pair; task: Pair }>; TASKS: Record<string, Pair>; HOW: Record<string, Pair>; FACTS: Pair[]; HISTORY: Record<string, { who: string; what: Pair }>; LABS: Record<string, { name: Pair; like: Pair; got: Pair }>; SIMPLE: Pair };
const sim = () => import('../../tools/games/meal-journey-sim.mjs') as unknown as Promise<{ playMeal(s: State, max: number, log?: () => void, stopAt?: number, asks?: { eat?: number; drop?: number }): { t: number; longest: number; first: N } }>;
/** One piece alone on its way. */
const alone = (s: State, k: string, step = 0, u = 0.001) => { s.pieces = [{ id: 999, k, step, u, val: 0, lane: 0 }]; return s.pieces[0]; };

test('in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(g && isOwnGame(ID)); assert.equal(playPath(ID), '/play/g9k-meal-journey');
    for (const f of [...FILES, 'public' + g.image, 'public/g/covers/meal-journey.webp', 'public/g/covers/meal-journey-320.webp']) assert.ok(existsSync(f), f);
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'REFLEX']); assert.ok(OWN_GAME_PLAY[ID]); assert.ok(!OWN_GAMES_LOWER_IS_BETTER.has(ID));
    const names = JSON.parse(read('tools/i18n/batches/meal-journey.json'))[`owngame.${ID}.title`] as string[];
    assert.equal(names.length, 12); assert.equal(names[0], X.NAME[0]); assert.equal(g.title, X.NAME[0]);
    ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'].forEach((l, i) => { assert.ok(read(`src/constants/i18n/${l}.ts`).includes(names[i]), l); assert.match(names[i], /Chip/); });
});

test('one migration: shelf, all ages, score SDK, higher is better', () => {
    const sql = read('prisma/migrations/20261222180600_own_game_meal_journey/migration.sql');
    assert.match(sql, /\('g9k-meal-journey', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true\)/); assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything is far under 1 MB', () => {
    const html = read(DIR + 'index.html'), src = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(src[0], '../g9k.js');
    const all = [...src, 'game.css', 'index.html', '../shell.css'].map((f) => DIR + f), fonts = [...new Set([...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => DIR + m[1]))];
    assert.equal(fonts.length, 6);
    assert.ok([...all, ...fonts].reduce((n, f) => n + statSync(f).size, 0) < 300_000); assert.ok(all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) < 90_000);
});

test('no network, nothing for sale, no chance, no pressure, no talk of weight, no other brand', () => {
    for (const f of FILES) {
        const t = read(f).replaceAll('http://www.w3.org/2000/svg', '');
        for (const no of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(t, no, f);
        assert.doesNotMatch(t, /\bcoins?\b|hộp quà|vòng quay|\bloot\b|\bchest\b|\bcrate\b|lucky|may mắn|quảng cáo|\bads?\b|crypto|gacha|nobel|\bufo\b|ma quỷ|alien|Chíp|Đã kiểm chứng/i, f);
        assert.doesNotMatch(t, /cân nặng|giảm cân|ăn kiêng|béo phì|\bcalo|\bcalorie|\bdiet\b|overweight|\bfat person|phẫu thuật|ung thư|surgery|cancer|uống thuốc/i, f);
        assert.doesNotMatch(t, />\s*(Nhận|Claim)\s*</, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random/, 'the rules have no chance at all');
});

test('one round per meal: it starts with the first touch and ends with one whole score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 1);
    assert.match(js, /inRound = false; G9K\.roundEnd\(r\.score\);/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /if \(document\.hidden\) return;/);
    assert.equal(P.MAX_STARS, 30);
});

test('each enzyme cuts only its own substance, and only in its own place', () => {
    const right: Record<string, [string, number, string[]]> = { amylase: ['starch', 0, ['mouth', 'duodenum']], pepsin: ['protein', 0, ['stomach']], trypsin: ['protein', 1, ['duodenum']], bile: ['fat', 0, ['duodenum']], lipase: ['fat', 1, ['duodenum', 'small']] };
    for (const id of P.DOSES) for (const [zone, span] of Object.entries(P.SPAN)) for (const k of P.KIND_IDS) for (let step = 0; step <= P.KINDS[k].steps; step++) {
        const s = P.fresh(); for (const x of P.IDS) s.n[x] = 1;
        const p = alone(s, k, step, (span[0] + span[1]) / 2), r = P.dose(s, id), fits = right[id][0] === k && right[id][2].includes(zone) && (right[id][1] === step || (id === 'trypsin' && step === 0));
        assert.equal(r.ok, fits, `${id} on ${k} step ${step} in ${zone}`); if (!fits) assert.equal(p.step, step, 'a wrong drop changes nothing');
    }
});

test('whole chains: starch to glucose, protein to amino acids, fat needs bile first, fibre needs bacteria', () => {
    const run = (k: string, awake: string[]) => { const s = P.fresh(); for (const x of awake) s.n[x] = 1; alone(s, k); const seen: string[] = []; for (let i = 0; i < 900; i++) for (const e of P.step(s, 0.05)) if (e.type !== 'zone') seen.push(e.type === 'cut' ? e.helper! : `${e.type}${e.zone ? ':' + e.zone : ''}`); return seen; };
    assert.deepEqual(run('starch', []), ['amylase', 'brush', 'absorb:small']);
    assert.deepEqual(run('protein', ['pepsin', 'trypsin']), ['pepsin', 'trypsin', 'brush', 'absorb:small']);
    assert.deepEqual(run('protein', ['trypsin']), ['trypsin', 'brush', 'absorb:small'], 'trypsin also cuts protein that missed pepsin');
    assert.deepEqual(run('fat', ['bile', 'lipase']), ['bile', 'lipase', 'absorb:small']);
    assert.deepEqual(run('fat', ['lipase']), ['out'], 'without bile the drops stay too big'); assert.deepEqual(run('fat', ['bile']), ['bile', 'out'], 'bile is not an enzyme');
    assert.deepEqual(run('fibre', []), ['out']); assert.deepEqual(run('fibre', ['bacteria']), ['bacteria', 'absorb:large']);
    assert.deepEqual(run('vitamin', []), ['absorb:small'], 'taken in as it is');
});

test('a drop at the right time counts double, refills, and a miss costs nothing', () => {
    const s = P.fresh(), p = alone(s, 'starch', 0, 0.01), food = s.food;
    assert.equal(P.dose(s, 'pepsin').why, 'asleep'); assert.ok(P.dose(s, 'amylase').ok); assert.equal(p.val, P.value('amylase', 1) * P.DOSE_BONUS);
    assert.equal(P.dose(s, 'amylase').why, 'refill'); for (let i = 0; i < 60; i++) P.step(s, 0.05); assert.equal(P.dose(s, 'amylase').why, 'nothing'); assert.equal(s.food >= food, true); assert.equal(s.did.right, 1);
});

test('five kinds lately give more; dishes only carry real kinds and every meal has all five', () => {
    const s = P.fresh(); assert.equal(P.balance(s), 1); s.recent = P.KIND_IDS.flatMap((k) => [k, k]); assert.equal(P.balance(s), 1.5);
    for (const m of P.MEALS) { assert.equal(m.dishes.length, 4); const all = new Set(m.dishes.flatMap((d) => d[1])); assert.equal(all.size, 5, m.id); for (const d of m.dishes) { assert.equal(d[1].length, 4); assert.ok(X.DISHES[d[0]][0] && X.DISHES[d[0]][1]); } }
});

test('prices: what is shown is what is paid, no overspending', () => {
    const s = P.fresh(); s.food = 5000; const k = P.maxBuy(s, 'amylase'), c = P.cost(s, 'amylase', k);
    assert.ok(k > 5 && c <= 5000 && P.cost(s, 'amylase', k + 1) > 5000); assert.ok(P.buy(s, 'amylase', k)); assert.equal(s.food, 5000 - c); assert.ok(!P.buy(s, 'muscle', 1)); assert.equal(s.n.muscle, 0);
});

test('the way never overflows and never gets stuck', () => {
    const s = P.fresh(); for (let i = 0; i < 4000; i++) { P.bite(s, P.MEALS[0].dishes[i % 4][0]); P.step(s, 0.05); assert.ok(s.pieces.length <= 40); }
    for (let i = 0; i < 1200; i++) P.step(s, 0.05); assert.equal(s.pieces.length, 0); assert.equal(P.blocked(s), '');
});

test('score is stars only: nutrients, recipes and speed add nothing; stars are given once and in order', () => {
    const s = P.fresh(); s.food = s.total = 1e12; s.recipes = 500; assert.equal(P.finishTask(s), null); assert.equal(s.stars, 0);
    s.did.bites = 5; assert.ok(P.finishTask(s)); assert.equal(s.stars, 1); assert.equal(P.finishTask(s), null);
    P.buy(s, 'amylase', 20); assert.equal(s.stars, 1, 'spending never lowers stars');
});

test('fair for newcomers: all 30 stars in one first meal, also at a calm pace, and never more later', async () => {
    const { playMeal } = await sim();
    const a = P.fresh(), r = playMeal(a, 3600, undefined, 30); assert.equal(a.stars, 30); assert.ok(r.t < 16 * 60, `${r.t}`); assert.ok(r.longest < 90, `${r.longest}`); assert.ok(r.first.pepsin < 150);
    const calm = P.fresh(), c = playMeal(calm, 3600, undefined, 30, { eat: 16, drop: 24 }); assert.equal(calm.stars, 30); assert.ok(c.t < 25 * 60, `${c.t}`);
    const old = P.fresh(); old.recipes = 60; P.start(old, 'tet'); const o = playMeal(old, 3600, undefined, 30); assert.equal(old.stars, 30); assert.ok(o.t < r.t); assert.equal(P.end(old)!.score, 30);
});

test('every task has a text, a hint and a place to go to', () => {
    const s = P.fresh();
    P.TASKS.forEach((t, i) => { s.task = i; assert.ok(P.guide(s), t.id); assert.ok(X.HOW[t.id][0] && X.HOW[t.id][1], t.id); if (t.id !== 'meal') assert.ok(X.TASKS[t.id][0] && X.TASKS[t.id][1], t.id); });
    for (const m of P.MEALS) assert.ok(X.MEALS[m.id].name[0] && X.MEALS[m.id].task[1]);
});

test('ending a meal: stars are the score, recipes and notebook stay, the rest starts over', async () => {
    const { playMeal } = await sim(), s = P.fresh(); assert.equal(P.end(s), null); playMeal(s, 700); const stars = s.stars, seen = P.seenAll(s), r = P.end(s)!;
    assert.equal(r.score, stars); assert.ok(r.recipes >= 3); assert.equal(s.recipes, r.recipes); assert.equal(s.best, stars); assert.ok(P.seenAll(s) >= seen); assert.equal(s.stars, 0); assert.equal(s.n.pepsin, 0); assert.equal(s.food, 0);
    assert.ok(P.mealOpen(s, 'pho')); assert.ok(!P.start(s, 'tet')); assert.ok(P.start(s, 'pho'));
});

test('away: half speed, eight hours at most, a clock set back gives nothing', () => {
    const s = P.fresh(); s.food = 1e4; P.buySticks(s); const v = P.rate(s), f = s.food, a = P.away(s, 100); assert.ok(Math.abs(a.food - v * 50) < 1e-6 && s.food === f + a.food);
    assert.equal(P.away(s, 1e9).seconds, P.AWAY_CAP); assert.equal(P.away(s, -50).food, 0);
});

test('a saved game comes back the same; broken or odd ones never crash', () => {
    const s = P.fresh(); s.food = 77; P.bite(s, 'rice'); s.task = 3; s.stars = 3; s.recipes = 4; const b = P.load(P.save(s, 5))!; assert.equal(b.food, 77); assert.equal(b.stars, 3); assert.equal(b.pieces.length, s.pieces.length); assert.equal(b.recipes, 4);
    for (const t of [null, '', '{', '[]', '{"v":1}', '{"v":9,"n":{}}']) assert.equal(P.load(t), null);
    const odd = P.load('{"v":1,"n":{"amylase":-3,"pepsin":"x"},"task":99,"stars":900,"best":900,"pieces":[{"k":"zzz"},null],"meal":"tet","food":null}')!; assert.equal(odd.stars, 30); assert.equal(odd.best, 30); assert.equal(odd.meal, 'home'); assert.equal(odd.pieces.length, 0); assert.equal(odd.n.amylase, 1);
});

test('experiments follow the sources: pepsin best at pH 1.5–2 and off above 6; 1,000 droplets, 10 times the surface', () => {
    assert.equal(P.LAB.pepsin(1.5), 1); assert.equal(P.LAB.pepsin(2), 1); assert.ok(P.LAB.pepsin(4) < 1); assert.equal(P.LAB.pepsin(6), 0); assert.ok(Math.abs(P.LAB.surface(1000) - 10) < 1e-9); assert.ok(P.LAB.wall(10, 3) > P.LAB.wall(2, 3));
});

test('every fact is in two languages and word for word in the source document, waiting for an expert', () => {
    const doc = read(SOURCES), facts: Pair[] = [...P.IDS.flatMap((id) => ['fact', 'how', 'size'].map((k) => X.HELPERS[id][k])), ...X.FACTS, ...P.HISTORY.map((h) => X.HISTORY[h.year].what), ...Object.values(X.LABS).map((l) => l.got)];
    assert.equal(facts.length, 30 + X.FACTS.length + 5 + 3);
    for (const f of facts) { assert.ok(f[1]?.length > 20); assert.ok(f[0].length < 270, f[0]); assert.ok(doc.includes(f[0]), 'missing: ' + f[0]); }
    for (const h of P.HISTORY) assert.ok(doc.includes(String(h.year)));
    assert.match(X.SIMPLE[0], /chờ tiến sĩ xác nhận/); assert.match(X.SIMPLE[0], /không phải lời khuyên y tế/); assert.match(doc, /chờ tiến sĩ/i);
    assert.match(X.HELPERS.bacteria.how[0], /Bifidobacterium adolescentis.*Faecalibacterium prausnitzii/);
});

test('the business document: green light at least 70, top 10 with sources, gate 2 honest', () => {
    const doc = read(DOC); const g = Number(/\*\*G = ([\d,]+)\*\*/.exec(doc)?.[1].replace(',', '.')); assert.ok(g >= 70, String(g));
    for (const h of ['Cổng 1', 'Top 10', 'Cổng 2', 'Đơn giản hoá', 'Chờ tiến sĩ']) assert.ok(doc.includes(h), h);
});
