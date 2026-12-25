import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { wrongChipNames } from '../../tools/i18n/chip-name.mjs';

// Chip Xây Làng Xanh: đặt nhà, đường, cây, xưởng rồi cho 30 ngày trôi. docs/nghiep-vu/131-cham-cong-1-chip-xay-lang-xanh.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-green-village', DIR = 'public/g/green-village/', DOC = 'docs/nghiep-vu/131-cham-cong-1-chip-xay-lang-xanh.md';
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'notes.js', 'art.js', 'sound.js', 'game.js', ...LANGS.map((l) => `locales/${l}.js`)].map((f) => DIR + f);
const require = createRequire(import.meta.url), load = (f: string) => require('../../' + DIR + f);
/* eslint-disable @typescript-eslint/no-explicit-any */
const C = load('core.js') as any, words = Object.fromEntries(LANGS.map((l) => [l, load(`locales/${l}.js`) as Record<string, string>]));
const KEYS = [...Array(12).keys()].map((i) => `v${i + 1}`), DAY = C.dayOf(Date.parse('2026-12-24T03:00:00Z')) as number;
const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
/** Một làng thử: đường thẳng từ cổng lên, bỏ sông và đồi khỏi đường tính. */
const at = (x: number, y: number) => y * C.COLS + x;
function lay(list: [string, number][], key = 'v1') { const g = C.fresh(key); g.bricks = 2000; for (const [is, k] of list) assert.equal(C.put(g, is, k), '', `${is} ${k}`); return g; }
/** Ô cỏ trống cạnh đường vào làng. */
const beside = (key: string) => { const m = C.mapOf(key); return [...new Set<number>(m.roads.flatMap((r: number) => C.SIDE[r]))].filter((k) => m.land[k] === '.' && !m.roads.includes(k)); };

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/green-village/index.html'); assert.equal(g.title, 'Chip Xây Làng Xanh'); assert.equal(words.vi.title, g.title);
    for (const f of [...FILES, DOC, DIR + 'chip.svg', ...['.png', '.webp', '-320.webp'].map((e) => 'public/g/covers/green-village' + e)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/green-village.png').size < 100_000, 'cover too heavy for a card'); assert.deepEqual(readdirSync(DIR + 'locales').sort(), LANGS.map((l) => `${l}.js`).sort());
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'CREATIVITY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270205090000_own_game_green_village/migration.sql'), /\('g9k-green-village', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true\)/);
});

test('the SDK loads first and the whole game is far under 1 MB', () => {
    const html = read(FILES[0]), scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\((\.\.[^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.ok(!scripts.some((s) => /three|react/.test(s)));
    const all = ['index.html', 'game.css', 'chip.svg', '../shell.css', 'locales/hi.js', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0); assert.ok(all < 250_000, `${all} bytes`);
});

test('no network, no AI, no ads, no money, no chance while playing, nobody’s name', () => {
    for (const f of FILES) {
        const text = read(f).replace("url(\"data:image/svg+xml,%3Csvg xmlns='http:%2F%2Fwww.w3.org/2000/svg'", ''); for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/, /setTimeout/, /getUserMedia/, /Math\.random/, /localStorage/, /gemini|genai/i, /\$\s?\d/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /quỷ|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|\bUFO\b|metropolis|ammaar/iu, f);
    }
});

test('twelve languages say the same things, keep every hole and the name Chip', () => {
    const keys = Object.keys(words.en), holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const l of LANGS) {
        assert.deepEqual(Object.keys(words[l]).sort(), [...keys].sort(), l); assert.match(words[l].title, /Chip/, l);
        for (const k of keys) { assert.deepEqual(holes(words[l][k]), holes(words.en[k]), `${l}.${k}`); assert.ok(words[l][k].trim(), `${l}.${k}`); assert.deepEqual(wrongChipNames(words[l][k]), [], `${l}.${k}`); }
        if (l !== 'en') assert.deepEqual(keys.filter((k) => words[l][k] === words.en[k] && words.en[k].replace(/\{\w+\}/g, '').length > 12), [], `${l}: a sentence is still English`);
    }
    const js = read(DIR + 'game.js'); for (const m of js.matchAll(/\bX\('(\w+)'/g)) assert.ok(m[1] in words.en || /_$/.test(m[1]), `game.js asks for ${m[1]}`);
    for (const k of [...C.ITEMS, ...C.ITEMS.map((i: string) => i + 'Say'), ...['house', 'road', 'smoke', 'jam', 'pay', 'hot', 'grow', 'good'].map((a) => 'a_' + a), ...C.GOALS.map((g: { k: string }) => 'g_' + g.k), 'w_taken', 'w_river', 'w_hill', 'w_bricks']) assert.ok(k in words.en, k);
});

test('the notebook says only what its sources say, and names them in the document', () => {
    const { PAGES } = load('notes.js') as { PAGES: { id: string; k: string; source: string }[] }, doc = read(DOC), notes = JSON.parse(read(`src/data/learn/${ID}.json`)) as { notes: unknown[] };
    assert.equal(PAGES.length, 7); assert.equal(notes.notes.length, 7); for (const p of PAGES) for (const code of p.source.match(/PMC\d+|w\d{5}/g)!) assert.ok(doc.includes(code), `${p.k}: ${code}`);
    assert.match(words.vi.f_leaves, /^Không\..*1%/); assert.match(words.vi.f_roads, /khó hết kẹt xe/); assert.match(words.vi.bookSay, /chờ nhà khoa học/); assert.doesNotMatch(PAGES.map((p) => p.source).join(), /wikipedia|PMC6716115|PMC8910066/i);
});

test('every village: the same amount of river, hills and road, a way over, the same map for everyone', () => {
    for (const key of [...KEYS, ...[...Array(60).keys()].map((i) => `d${DAY + i}`)]) {
        const m = C.mapOf(key), n = (c: string) => m.land.filter((x: string) => x === c).length; assert.equal(m.land.length, 72); assert.deepEqual([n('~'), n('^')], [9, 5], key); assert.equal(m.roads.length, 3); for (const r of m.roads) assert.equal(m.land[r], '.', key); assert.ok(beside(key).length >= 5, key);
        // Sông liền một dải từ mép này sang mép kia
        const river = m.land.flatMap((c: string, k: number) => (c === '~' ? [k] : [])), seen = [river.find((k: number) => k % 8 === 0)!]; for (const k of seen) for (const q of C.SIDE[k]) if (m.land[q] === '~' && !seen.includes(q)) seen.push(q); assert.equal(seen.length, 9, key);
    }
    assert.notDeepEqual(C.mapOf(`d${DAY}`).land, C.mapOf(`d${DAY + 1}`).land); assert.equal(C.dayOf(Date.parse('2026-12-24T16:59:00Z')), DAY); assert.equal(C.dayOf(Date.parse('2026-12-24T17:00:00Z')), DAY + 1);
    for (const bad of ['v0', 'v13', 'd', 'v01', 'x1', '', null, 5]) assert.equal(C.isKey(bad), false, String(bad));
});

test('homes fill up only by a road to the gate; shade and a shop make room, smoke and traffic take it', () => {
    const [near] = beside('v1'), g = lay([['house', near]]); C.step(g); assert.equal(g.cells[near].n, 2); assert.equal(C.look(g).room[near], 10);
    const far = [...Array(72).keys()].find((k) => C.mapOf('v1').land[k] === '.' && !C.SIDE[k].some((q: number) => g.cells[q]))!, lone = lay([['house', far]]); C.step(lone); assert.equal(lone.cells[far].n, 0); assert.deepEqual(C.look(lone).noRoad, [far]); assert.deepEqual(C.advise(lone), ['road', far]);
    const spot = C.RING[near].find((k: number) => C.mapOf('v1').land[k] === '.' && !g.cells[k])!; const shady = lay([['house', near], ['tree', spot]]); assert.equal(C.look(shady).room[near], 14);
    const other = beside('v1').find((k) => k !== near && C.REACH[near].includes(k))!; assert.equal(C.look(lay([['house', near], ['shop', other]])).room[near], 13);
    const smoky = lay([['house', near], ['work', other]]); for (let i = 0; i < 8; i++) C.step(smoky); const o = C.look(smoky); assert.equal(o.room[near], 4); assert.equal(smoky.cells[near].n, 4, 'people move, the village never falls to nothing'); assert.equal(o.clean, 0); assert.equal(smoky.score, 0); assert.equal(C.advise(smoky)[0], 'smoke');
    const trees = clone(smoky); C.put(trees, 'tree', spot); assert.ok(C.look(trees).smoke[near], 'trees do not clear smoke');
});

test('a busy road spoils the air beside it, and a bus stop halves the cars', () => {
    const list = beside('v1').map((k): [string, number] => ['house', k]), g = lay(list); for (const k of list) g.cells[k[1]].n = 17; const o = C.look(g), mid = C.mapOf('v1').roads[1]; assert.ok(o.load[mid] > C.BUSY && o.busy[mid]); assert.ok(o.jammed.length > 0);
    const stop = C.REACH[mid].find((k: number) => C.mapOf('v1').land[k] === '.' && !g.cells[k])!, road = C.SIDE[stop].some((q: number) => g.cells[q]?.is === 'road'); if (!road) { delete g.cells[list[0][1]]; C.put(g, 'bus', list[0][1]); } else C.put(g, 'bus', stop); assert.ok(C.look(g).load[mid] <= Math.ceil(o.load[mid] / 2));
});

test('bricks: every item is paid for, a full refund the same day and half later, and rules of the land', () => {
    const g = C.fresh('v1'), m = C.mapOf('v1'), [near] = beside('v1'), river = m.land.indexOf('~'), hill = m.land.indexOf('^'); assert.equal(C.put(g, 'house', near), ''); assert.equal(g.bricks, C.START - 8); assert.ok(C.take(g, near)); assert.equal(g.bricks, C.START);
    C.put(g, 'house', near); C.step(g); const had = g.bricks; C.take(g, near); assert.equal(g.bricks, had + 4); assert.equal(C.why(g, 'house', river), 'river'); assert.equal(C.why(g, 'house', hill), 'hill'); assert.equal(C.why(g, 'tree', hill), ''); assert.equal(C.why(g, 'road', m.gate), 'taken'); assert.equal(C.take(g, m.gate), false); assert.equal(C.price(g, 'road', river), C.BRIDGE); g.bricks = 3; assert.equal(C.why(g, 'road', river), 'bricks'); assert.equal(C.why(g, 'nothing', near), 'no'); assert.equal(C.why(g, 'house', 99), 'no');
});

test('30 days, no chance: the same plan always gets the same score, planning beats rushing, stars can be reached', async () => {
    const sim = await import('../../tools/games/green-village-sim.mjs'); let all = 0;
    for (const key of ['v1', 'v5', `d${DAY}`]) {
        const plan = sim.plan(key, C.rng(3), 1500), a = sim.follow(key, plan), b = sim.follow(key, plan); assert.equal(a.day, C.DAYS); assert.equal(C.step(a), null); assert.equal(a.score, b.score); const rush = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => sim.hasty(key, C.rng(s)).score).sort((x: number, y: number) => x - y)[4]; assert.ok(a.score > rush * 1.5, `${key}: ${a.score} against ${rush}`); all = Math.max(all, a.score); assert.ok(a.score >= C.STARS[1], `${key}: ${a.score}`);
    }
    assert.ok(all >= C.STARS[2]); const empty = C.fresh('v1'); while (C.step(empty)); assert.equal(empty.score, 0); assert.deepEqual([0, 999, 1000, 2000, 3000].map(C.stars), [0, 0, 1, 2, 3]);
});

test('one village is one round; the save goes through G9K and only good data comes back', () => {
    const js = read(DIR + 'game.js'); assert.match(js, /if \(live\) \{ live = false; G9K\.roundEnd\(n\); \}/); assert.match(js, /G9K\.load\(\{ progress: VillageCore\.reached, round: VillageCore\.ROUND, show: VillageCore\.label \}\)/); assert.match(js, /restart: true/);
    const g = lay([['house', beside('v3')[0]]], 'v3'); C.step(g); const kept = C.tidy(clone({ v: 1, best: { v3: 900, v99: 4, d5: 80000 }, met: { 'village-trees': 1, 'Bad Id': 1 }, plays: 2, now: g })); assert.deepEqual(kept.now, g); assert.deepEqual(kept.best, { v3: 900 }); assert.deepEqual(kept.met, { 'village-trees': 1 }); assert.equal(C.reached(kept), 202); assert.deepEqual(C.label(kept), { level: 2, score: g.score, done: false });
    for (const bad of [null, 'x', [], { now: { key: 'v3', day: 99 } }, { now: { ...clone(g), bricks: -5 } }, { now: { ...clone(g), cells: 7 } }]) assert.equal(C.tidy(bad).now, null); const m = C.mapOf('v3'), odd = C.tidy({ now: { ...clone(g), cells: { [m.land.indexOf('~')]: { is: 'house', at: 0, n: 9 }, 200: { is: 'tree', at: 0 }, [at(0, 0)]: { is: 'constructor', at: 0 } } } }).now; assert.equal(Object.keys(odd.cells).length, 3, 'only the road in');
    const k = { best: {} as Record<string, number> }; for (let d = 1; d <= 30; d++) C.keepBest(k, `d${d}`, 10); assert.equal(Object.keys(k.best).length, 20); assert.equal(C.keepBest(k, 'd30', 5), false); assert.equal(C.keepBest(k, 'd30', 15), true); assert.ok(JSON.stringify(kept).length < 8000);
});
