import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Thăm Tế Bào Lá: idle trong một tế bào lá, tìm chỗ nghẽn của dây chuyền. docs/nghiep-vu/82-leaf-cell.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-leaf-cell', DIR = 'public/g/leaf-cell/', DOC = 'docs/nghiep-vu/82-leaf-cell.md', SOURCES = 'docs/nghiep-vu/82b-nguon-te-bao-la.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'cell.js', 'mitosis.js', 'game.js'].map((f) => DIR + f);
type Counts = Record<string, number>;
type State = { bio: number; total: number; time: number; clock: number; starch: number; copy: number; cells: number; rounds: number; best: number; stars: number; task: number; place: string; n: Counts; enz: Counts; did: Counts; seen: Counts };
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    IDS: string[]; CHAIN: string[]; PLACES: { id: string; need: number; light: number }[]; TASKS: { id: string; stars: number }[]; MAX_STARS: number; DAY: number; EVERY: number; IONS: string[]; HISTORY: string[]; SEEN_TOTAL: number; SUGAR_TO_ATP: number; ATP_PER_LINK: number; CHROMOSOMES: number; AWAY_CAP: number;
    fresh(): State; part(id: string): { start: number }; step(s: State, dt: number): { type: string; id?: string }[]; tap(s: State): number; takeIon(s: State): { id: string }; rate(s: State): number; mean(s: State): number; demand(s: State): number; capacity(s: State, id: string): number; narrow(s: State): string; light(s: State): number; isNight(s: State): boolean;
    cost(s: State, id: string, k: number): number; maxBuy(s: State, id: string): number; buy(s: State, id: string, k: number): boolean; enzymeOpen(s: State, id: string): boolean; enzymeCost(id: string): number; buyEnzyme(s: State, id: string): boolean; preview(s: State, id: string, k: number): [number, number];
    task(s: State): { id: string; done: number; of: number } | null; finishTask(s: State): unknown; guide(s: State): { at: string } | null; phase(s: State): { id: string }; canDivide(s: State): boolean; divide(s: State): { score: number; cells: number } | null; start(s: State, p: string): void; away(s: State, sec: number): { amount: number; capped: boolean }; save(s: State, now: number): string; load(t: string | null): State | null; seenAll(s: State): number;
};
type Pair = [string, string];
const X = require('../../' + DIR + 'text.js') as { PARTS: Record<string, Record<string, Pair>>; IONS: Counts; PLACES: Counts; TASKS: Counts; PLACE_TASKS: Counts; HOW: Counts; HISTORY: Record<string, { year: string; who: string | Pair }>; ENERGY: Record<string, Pair>; MITOSIS: Record<string, { fact: Pair }>; SIZES: Record<string, [number, number]>; FINE: Pair };

test('the game is in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g); assert.equal(g.title, 'Chip Thăm Tế Bào Lá'); assert.equal(g.url, '/g/leaf-cell/index.html');
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, g.url); assert.equal(playPath(ID), '/play/g9k-leaf-cell');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']); assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse', 'space']); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const f of [...FILES, DOC, SOURCES, 'public/g/covers/leaf-cell.png', 'public/g/covers/leaf-cell.webp', 'public/g/covers/leaf-cell-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/leaf-cell.png').size < 64_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-leaf-cell\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
});

test('one migration: shelf, all ages, score SDK, higher is better', () => {
    const sql = read('prisma/migrations/20270122140100_own_game_leaf_cell/migration.sql');
    assert.match(sql, /\('g9k-leaf-cell', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/); assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const all = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f), gz = all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('no network, no chance, nothing for sale, no pressure, no borrowed names', () => {
    for (const f of FILES) {
        const text = read(f).replace('http://www.w3.org/2000/svg', '');
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|\bloot\b|\bchest\b|\bcrate\b|lucky|may mắn|quảng cáo|\bads?\b|crypto|gacha|jackpot|\bufo\b|ma quỷ|alien|nobel|singularity|alchemy|Đã kiểm chứng/i, f);
        assert.doesNotMatch(text, /Chíp|Nhận thưởng|đừng bỏ lỡ|chỉ còn/i, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''), /random/i, 'the rules use no chance at all');
});

test('one round per cell: it starts with the first touch and ends with one whole score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.match(js, /inRound = false; G9K\.roundEnd\(r\.score\);/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /if \(document\.hidden\) return;/);
});

test('every part, task, place and moment has its words in two languages', () => {
    const doc = read(DOC), src = read(SOURCES);
    assert.equal(P.IDS.length, 8); assert.equal(P.SEEN_TOTAL, 32);
    for (const id of P.IDS) { for (const k of ['name', 'role', 'fact', 'work', 'many', 'enzyme', 'enzymeFact']) { const t = X.PARTS[id][k]; assert.ok(t[0] && t[1], `${id}.${k}`); assert.ok(t[0].length < 230, `${id}.${k} is long`); } assert.ok(doc.includes(X.PARTS[id].name[0]) && src.includes(X.PARTS[id].enzyme[0]), `${id} missing in the documents`); }
    for (const q of P.TASKS) { assert.ok(q.id in X.HOW, q.id); if (q.id !== 'place') assert.ok(q.id in X.TASKS, q.id); }
    for (const p of P.PLACES) assert.ok(p.id in X.PLACES && p.id in X.PLACE_TASKS, p.id);
    for (const i of P.IONS) assert.ok(i in X.IONS);
    for (const h of P.HISTORY) assert.ok(src.includes(X.HISTORY[h].year), h);
});

test('the numbers of science are said as they are, and what is simplified is said too', () => {
    assert.equal(P.SUGAR_TO_ATP, 30); assert.equal(P.ATP_PER_LINK, 4); assert.equal(P.CHROMOSOMES, 10);
    assert.match(X.ENERGY.atp[0], /30–32.*36–38/); assert.match(X.ENERGY.atp[1], /30–32.*36–38/);
    assert.match(X.ENERGY.simple[0], /Đơn giản hoá, chờ tiến sĩ xác nhận/); assert.match(X.FINE[0], /chờ tiến sĩ xác nhận/);
    assert.match(X.PARTS.mitochondrion.work[0], /cả ngày lẫn đêm/); assert.match(X.MITOSIS.done.fact[0], /đủ 10 nhiễm sắc thể/);
    assert.equal(X.SIZES.nucleus[1], 0, 'no direct measurement of the nucleus: marked as an estimate');
    assert.ok(X.SIZES.cell[0] > X.SIZES.chloroplast[0] && X.SIZES.chloroplast[0] > X.SIZES.golgi[0] && X.SIZES.golgi[0] > X.SIZES.er[0] && X.SIZES.er[0] > X.SIZES.ribosome[0] && X.SIZES.ribosome[0] > X.SIZES.membrane[0]);
});

test('the chain is as fast as its narrowest step: widening another step changes nothing, widening it helps', () => {
    const s = P.fresh(), id = P.narrow(s);
    for (const other of P.CHAIN) { const [a, b] = P.preview(s, other, 1); if (other === id) assert.ok(b > a, other); else assert.equal(b, a, other); }
});

test('chloroplasts make sugar only by day; starch carries the cell through the night; without it the cell slows and never stops', () => {
    const s = P.fresh(); s.n.chloroplast = 40; s.n.golgi = 10;
    while (!P.isNight(s)) P.step(s, 0.25);
    assert.equal(P.light(s), 0); const kept = s.starch; assert.ok(kept > 0); assert.equal(P.rate(s), P.demand(s));
    for (let i = 0; i < 20; i++) P.step(s, 0.25);
    assert.ok(s.starch < kept, 'starch is used at night'); assert.ok(s.did.night > 4);
    s.starch = 0; assert.ok(P.rate(s) > 0 && P.rate(s) < P.demand(s));
});

test('water, CO2 and nitrate come in a fixed order at a fixed pace', () => {
    const s = P.fresh(), seen: string[] = [];
    for (let t = 0; t < P.EVERY * 4; t += 0.25) for (const e of P.step(s, 0.25)) if (e.type === 'ion') { seen.push(e.id!); assert.equal(P.takeIon(s).id, e.id); }
    assert.deepEqual(seen.slice(0, 4), ['co2', 'water', 'nitrate', 'co2']);
});

test('buying: the price shown is what is paid, no overspending; an enzyme opens with enough parts', () => {
    const s = P.fresh(); assert.equal(P.buy(s, 'golgi', 1), false); s.bio = 5000;
    const k = P.maxBuy(s, 'ribosome'), price = P.cost(s, 'ribosome', k); assert.ok(k > 0 && price <= 5000 && P.cost(s, 'ribosome', k + 1) > 5000);
    assert.ok(P.buy(s, 'ribosome', k)); assert.ok(Math.abs(s.bio - (5000 - price)) < 1e-6);
    assert.ok(P.enzymeOpen(s, 'ribosome')); s.bio = 0; assert.equal(P.buyEnzyme(s, 'ribosome'), false); s.bio = P.enzymeCost('ribosome'); const before = P.capacity(s, 'ribosome'); assert.ok(P.buyEnzyme(s, 'ribosome')); assert.ok(Math.abs(P.capacity(s, 'ribosome') / before - 3) < 1e-9); assert.equal(s.bio, 0);
});

test('G1, S, G2, then division; DNA is copied before the cell can divide', () => {
    const s = P.fresh(), order: string[] = []; assert.equal(P.divide(s), null);
    s.total = 1e6; assert.equal(P.phase(s).id, 's', 'protein alone is not enough'); assert.equal(P.canDivide(s), false);
    for (let i = 0; i < 200; i++) for (const e of P.step(s, 0.25)) if (e.type === 'phase') order.push(e.id!);
    assert.deepEqual(order, ['ready']); assert.ok(P.canDivide(s));
    const r = P.divide(s)!; assert.equal(r.score, 0); assert.ok(r.cells >= 1); assert.equal(s.cells, r.cells); assert.equal(s.total, 0);
    for (const id of P.CHAIN) assert.equal(s.n[id], P.part(id).start);
});

test('30 stars in every home, for a newcomer and for a veteran, in a sitting', async () => {
    const { playCell } = await import('../../tools/games/leaf-cell-sim.mjs') as { playCell(s: State, max: number, log?: () => void, stop?: number): { t: number; longest: number } };
    assert.equal(P.MAX_STARS, 30); assert.equal(P.TASKS.length, 13);
    for (const p of P.PLACES) { const s = P.fresh(); s.cells = p.need; P.start(s, p.id); const r = playCell(s, 1500, () => {}, 30); assert.equal(s.stars, 30, p.id); assert.ok(r.t > 60 && r.t < 15 * 60, `${p.id}: ${r.t}`); assert.ok(r.longest < 45, `${p.id} waits ${r.longest}`); }
    const old = P.fresh(); old.cells = 400; P.start(old, 'window'); playCell(old, 1500, () => {}, 30); assert.equal(old.stars, 30, 'a veteran cannot score higher');
});

test('time away: half speed, eight hours at most, nothing lost, a clock set back gives nothing', () => {
    const s = P.fresh(); s.bio = 7; const m = P.mean(s), r = P.away(s, 3600); assert.ok(Math.abs(r.amount - m * 1800) < 1e-6); assert.ok(s.bio > 7);
    assert.ok(P.away(s, 1e9).capped); assert.equal(P.away(s, -50).amount, 0);
});

test('saving: what comes back is the same; broken data starts anew or is made whole', () => {
    const s = P.fresh(); for (let i = 0; i < 400; i++) { P.step(s, 0.25); P.tap(s); P.buy(s, 'ribosome', 1); P.finishTask(s); }
    const back = P.load(P.save(s, 5))! as State & { at: number }; assert.equal(back.at, 5); assert.deepEqual(back.n, s.n); assert.equal(back.stars, s.stars); assert.equal(back.bio, s.bio);
    for (const bad of [null, '', '{', '[]', '{"v":9}', '{"v":1}']) assert.equal(P.load(bad), null);
    const odd = P.load('{"v":1,"n":{"golgi":-4,"ribosome":"x"},"bio":-1,"place":"moon","task":99,"stars":900}')!; assert.equal(odd.place, 'window'); assert.equal(odd.bio, 0); assert.equal(odd.n.golgi, 2); assert.ok(odd.stars <= 30); assert.ok(Number.isFinite(P.rate(odd)));
});

test('dividing by hand cannot fail and has no clock; one button does it for you', () => {
    const js = read(DIR + 'mitosis.js'), game = read(DIR + 'game.js');
    for (const k of ['pro', 'meta', 'ana', 'telo', 'done']) assert.ok(js.includes(`'${k}'`)); assert.match(game, /Để tế bào tự chia/); assert.match(js, /every\(function \(o\) \{ return o\.on; \}\)/, 'nothing parts before every chromosome is in line');
});
