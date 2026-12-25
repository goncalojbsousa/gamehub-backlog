import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Và Con Nước: a maze the tide redraws. docs/nghiep-vu/130-g-chip-me-cung.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-tide-maze', DIR = 'public/g/tide-maze/', DOC = 'docs/nghiep-vu/130-g-chip-me-cung.md', SOURCES = 'docs/nghiep-vu/130b-nguon-chip-va-con-nuoc.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'notes.js', 'art.js', 'sound.js', 'game.js'].map((f) => DIR + f);
type Item = { kind: 'trash' | 'seed'; look: number; tide: number; cell: number; to: number; state?: string };
type Level = { seed: number; h: number[]; kind: string[]; huts: number[]; mounds: number[]; items: Item[]; spots: number[] };
type Trip = { map: Level; t: number; score: number; over: boolean; cell: number; next: number; p: number; path: number[]; want: number; bag: number[]; raft: number; home: number; caught: number; safe: boolean[]; trash: number; plants: number; items: Item[]; news: { k: string }[] };
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    W: number; H: number; N: number; TIDE: number; TIDES: number; RISE: number; BASKET: number; COMMON: number; MAX: number; PEAK: number[]; LIKE: { low: number; high: number };
    level(t: number): number; wet(h: number, t: number): boolean; far(m: Level, c: number): number[]; map(seed: number): Level; play(m: Level): Trip; step(s: Trip): Trip; go(s: Trip, c: number): boolean; bot(m: Level, care?: number, eye?: number): Trip; daySeed(d: number): number; dayOf(ms: number): number; code(n: number): string; decode(t: string): number;
    route(s: Trip, goal: (c: number) => boolean): { steps: number[] } | null;
};
const N = require('../../' + DIR + 'notes.js') as Record<'tips' | 'found', Record<string, { title: string[]; text: string[] }>>;
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; ASK: Record<string, string[]> };
const DAYS = Array.from({ length: 40 }, (_, i) => C.daySeed(C.dayOf(Date.UTC(2026, 11, 25)) + i));

test('the game is in the catalogue with its files, cover, skills, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/tide-maze/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DIR + 'chip.svg', DOC, SOURCES, 'public/g/covers/tide-maze.png', 'public/g/covers/tide-maze.webp', 'public/g/covers/tide-maze-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/tide-maze.png').size < 90_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'REFLEX']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270202090000_own_game_tide_maze/migration.sql'), /\('g9k-tide-maze', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', '../chip-kit.js', ...scripts, ...fonts].map((f) => DIR + f).reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('no network, no camera or microphone, no player name, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/, /SpeechRecognition/, /type="?file/, /localStorage/, /playerName|displayName|username/i]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /Chíp|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|đừng bỏ lỡ|chỉ còn (?!khô)|\bcoins?\b|Đã kiểm chứng|pac-?man|\bghosts?\b|pellet|bóng ma|\bUFO\b|(?<![\p{L}])(?:ma|chết|thua)(?![\p{L}])/iu, f);
    }
});

test('one trip is one round, closed once; only the shared map and the map of the day send a score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(pts\)/g)?.length, 1); assert.match(js, /if \(counts\) G9K\.roundEnd\(pts\); else G9K\.roundEnd\(\);/); assert.match(js, /if \(inRound\) \{ inRound = false; G9K\.roundEnd\(\); \}/); assert.match(js, /G9K\.ready\(\)/);
});

test('the tide rises and falls three times, each time higher, and never covers a mound', () => {
    for (let n = 0; n < 3; n++) { const top = C.level(n * C.TIDE + C.RISE); assert.ok(Math.abs(top - C.PEAK[n]) < 1e-9); assert.ok(C.wet(n + 1, n * C.TIDE + C.RISE)); assert.ok(!C.wet(n + 2, n * C.TIDE + C.RISE)); assert.ok(C.level(n * C.TIDE) < 1, 'every path is dry between tides'); }
    for (let t = 0; t < 150; t += 0.5) { assert.ok(!C.wet(4, t)); assert.ok(Math.abs(C.level(t + 0.5) - C.level(t)) < 0.2, 'no jump'); }
});

test('forty days of maps: every path is joined, every piece can be reached, no two pieces on one place', () => {
    for (const seed of DAYS) {
        const m = C.map(seed), d = C.far(m, m.huts[1]); assert.equal(m.items.length, 42); assert.equal(new Set(m.spots).size, 6); assert.ok(m.mounds.length >= 3);
        m.h.forEach((h, c) => { if (h > 0) assert.ok(d[c] >= 0, `${seed}: cell ${c} is cut off`); });
        for (const n of [0, 1, 2]) { const here = m.items.filter((i) => i.tide === n); assert.equal(new Set(here.map((i) => i.cell)).size, 14); here.forEach((i) => { assert.ok(m.h[i.cell] > 0 && m.h[i.cell] < 4); assert.ok(m.h[i.to] > 0 && m.h[i.to] < 4); }); }
        for (const i of m.items.filter((q) => q.tide === 0)) assert.ok(C.route(C.play(m), (c) => c === i.cell), `${seed}: ${i.cell} cannot be reached in the first tide`);
    }
});

test('one day is as hard as another: a careful player gets within 10% of the shared map, and nobody clears it all', () => {
    const base = C.bot(C.map(C.COMMON)).score; assert.ok(base >= C.LIKE.low && base <= C.LIKE.high);
    const scores = DAYS.map((d) => C.bot(C.map(d)).score).sort((a, b) => a - b), mid = scores[20];
    assert.ok(Math.abs(mid / base - 1) <= 0.1, `${mid} against ${base}`); assert.ok(scores[0] >= C.LIKE.low && scores.at(-1)! <= C.LIKE.high); assert.ok(scores.at(-1)! < 6900, 'there is always something left to try');
});

test('the same seed is the same trip, step for step, and nothing while playing is left to chance', () => {
    const a = C.bot(C.map(DAYS[3])); C.map(1); const b = C.bot(C.map(DAYS[3])); assert.deepEqual([a.score, a.trash, a.plants, a.cell], [b.score, b.trash, b.plants, b.cell]);
    assert.doesNotMatch(read(DIR + 'core.js').replace(/\/\*[\s\S]*?\*\//g, ''), /Math\.random|Date\.now|Math\.(sin|cos|pow|exp)/);
});

test('standing still earns only the three high tides; caught by the water nothing already earned is lost and the basket stays in play', () => {
    const still = C.play(C.map(C.COMMON)); while (!still.over) C.step(still); assert.equal(still.score, 600); assert.equal(still.caught, 0);
    const m = C.map(C.COMMON), s = C.play(m), low = m.items.find((i) => i.tide === 0 && i.kind === 'trash' && m.h[i.cell] === 1)!; assert.ok(C.go(s, low.cell)); for (let i = 0; i < 60 * 10 && !s.bag.length; i++) C.step(s); assert.ok(s.bag.length > 0);
    s.path = []; const had = s.score, held = s.bag.slice(); while (!s.caught && s.t < 40) C.step(s); assert.equal(s.caught, 1); assert.equal(s.score, had); assert.equal(s.bag.length, 0);
    held.forEach((i) => assert.equal(s.items[i].state, 'float')); while (s.raft) C.step(s); assert.equal(m.h[s.cell], 4, 'the float ends on high ground');
});

test('carrying more at once pays more; the basket holds six', () => {
    const m = C.map(C.COMMON), sum = (n: number) => { const s = C.play(m); s.cell = m.huts[1]; const junk = s.items.map((it, i) => (it.kind === 'trash' ? i : -1)).filter((i) => i >= 0).slice(0, n); junk.forEach((i) => { s.items[i].state = 'bag'; }); s.bag = junk; const w = m.h.findIndex((h, c) => h > 0 && C.far(m, m.huts[1])[c] === 1); s.cell = w; s.path = [m.huts[1]]; for (let i = 0; i < 40; i++) C.step(s); return s.score; };
    assert.deepEqual([1, 2, 6].map(sum), [100, 220, 900]);
});

test('a map code is seven letters, comes back as the same map, and one wrong letter is noticed', () => {
    let missed = 0, tried = 0; for (const n of [0, 1, C.COMMON, DAYS[0], C.MAX - 1, 123456789]) { const k = C.code(n); assert.match(k, /^[2-9A-HJ-NP-Z]{7}$/); assert.equal(C.decode(k.toLowerCase()), n); for (let i = 0; i < 7; i++) for (const x of 'AK27') if (x !== k[i]) { tried++; if (C.decode(k.slice(0, i) + x + k.slice(i + 1)) >= 0) missed++; } }
    assert.ok(missed / tried < 0.05, `${missed} of ${tried} slips not noticed`); for (const bad of ['', 'ABC', '0000000', '!!!!!!!', 'AAAAAAAA']) assert.equal(C.decode(bad), -1);
});

test('the notebook: both languages, ids for G9K.learn, and a row in the sources for each page', () => {
    const src = read(SOURCES), js = read(DIR + 'game.js');
    for (const [id, n] of [...Object.entries(N.tips), ...Object.entries(N.found)]) { assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); assert.ok(src.includes(n.title[0]), id); assert.ok(js.includes(`'${id}'`), `${id} is never given`); for (const i of [0, 1]) { assert.ok(n.title[i].length <= 80); assert.ok(n.text[i].length <= 500); } for (const y of n.text[0].match(/\d[\d.]*\d/g) ?? []) assert.ok(src.includes(y), y); }
});

test('Chip helps with a question and never a reproach', () => {
    assert.match(read(DIR + 'index.html'), /chip-coach\.js/); for (const q of Object.values(X.ASK)) { assert.match(q[0], /\?$/); assert.match(q[1], /\?$/); }
});
