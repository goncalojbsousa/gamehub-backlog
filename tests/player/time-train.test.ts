import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Đoàn Tàu Thời Gian: thứ tự toa, chuyến của ngày, điểm và nguồn của từng năm. docs/nghiep-vu/110-doan-tau-thoi-gian.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-time-train', DIR = 'public/g/time-train/', DOC = 'docs/nghiep-vu/110-doan-tau-thoi-gian.md', SOURCES = 'docs/nghiep-vu/110b-nguon-doan-tau-thoi-gian.md';
const FILES = ['index.html', 'game.css', 'facts.js', 'notes.js', 'core.js', 'text.js', 'art.js', 'game.js'].map((f) => DIR + f);
type Fact = { id: string; route: string; y: number; about: boolean; name: string[]; clue: string[]; text: string[] };
type Ref = { mode: string; route?: string; n?: number };
type Game = { ref: Ref; train: string[]; cur: string | null; pool: string[]; marks: boolean[]; score: number; lives: number; total: number; leg: number; turn: number; right: number[]; hinted: boolean; done: boolean };
const require = createRequire(import.meta.url);
const D = require('../../' + DIR + 'facts.js') as { FACTS: Record<string, Fact>; IDS: string[]; ROUTES: string[] };
const C = require('../../' + DIR + 'core.js') as {
    FULL: number; KEEP: number; LIVES: number; LEVELS: Record<string, string[][]>; dayOf(ms: number): number; dayDeck(n: number): string[]; sorted(ids: string[]): string[]; placesOf(t: string[], id: string): number[]; near(t: string[], id: string): number;
    create(r: Ref, seed?: number): Game; place(g: Game, i: number): { id: string; ok: boolean; at: number; points: number; early: boolean }; full(g: Game): boolean; depart(g: Game): string[]; hint(g: Game): number[]; hits(g: Game): number; stars(g: Game): number;
};
const N = require('../../' + DIR + 'notes.js') as Record<'tips' | 'found', Record<string, { title: string[]; text: string[] }>>;
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; STATIONS: Record<string, string[][]>; SIGNS: Record<string, string[]>; HINTS: Record<string, string[]> };
const A = require('../../' + DIR + 'art.js') as { PICS: Record<string, string>; pic(id: string): string };
const inOrder = (t: string[]) => t.every((id, i) => !i || D.FACTS[t[i - 1]].y <= D.FACTS[id].y);
const right = (g: Game) => C.placesOf(g.train, g.cur!)[0];
const wrong = (g: Game) => { const ok = C.placesOf(g.train, g.cur!); return [...Array(g.train.length + 1).keys()].find((i) => !ok.includes(i))!; };

test('the game is in the catalogue with its files, cover, skill and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/time-train/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DIR + 'chip.svg', DOC, SOURCES, 'public/g/covers/time-train.png', 'public/g/covers/time-train.webp', 'public/g/covers/time-train-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/time-train.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MEMORY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261223172000_own_game_time_train/migration.sql'), /\('g9k-time-train', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', '../chip-kit.js', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 190_000, `${gz} bytes gzip`);
});

test('no network, no ads, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /quỷ|demon|\bghosts?\b|(?<![\p{L}])giết|\bkill|\bblood|máu me|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|chỉ còn|nobel|UFO|\balien|Đã kiểm chứng|\bung thư|cancer/iu, f);
    }
});

test('one trip is one round, closed once; the replay of the day sends no score, and two players on one device report nothing', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(g\.score\)/g)?.length, 1); assert.equal(js.match(/G9K\.ready\(\)/g)?.length, 1);
    assert.match(js, /if \(ref\.mode !== 'two'\) \{ inRound = true; G9K\.roundStart\(\); \}/); assert.match(js, /if \(g\.replay\) G9K\.roundEnd\(\); else if \(m !== 'two'\) G9K\.roundEnd\(g\.score\)/);
});

test('54 wagons, 18 on each route, all named, drawn, explained in two languages, with no year in the clue', () => {
    assert.equal(D.IDS.length, 54); for (const r of D.ROUTES) assert.equal(D.IDS.filter((id) => D.FACTS[id].route === r).length, 18, r);
    for (const id of D.IDS) {
        const f = D.FACTS[id]; assert.match(id, /^[a-z0-9-]{1,40}$/); assert.ok(Number.isInteger(f.y) && f.y !== 0 && f.y <= 2026, id); assert.ok(A.PICS[id], `${id} has no picture`);
        for (const i of [0, 1]) { assert.ok(f.name[i].length <= 23, f.name[i]); assert.ok(f.clue[i].length <= 56 && !/\d{3}\b(?! mét| metres)/.test(f.clue[i]), f.clue[i]); assert.ok(f.text[i].length <= 165, `${id}: ${f.text[i].length}`); }
    }
});

test('every year stands in the document of sources, beside its wagon, with a link', () => {
    const rows = read(SOURCES).split('\n');
    for (const id of D.IDS) { const f = D.FACTS[id], row = rows.find((r) => r.includes('`' + id + '`')); assert.ok(row, id); assert.ok(row!.includes(f.y < 0 ? `${-f.y} TCN` : `| ${f.about ? 'khoảng ' : ''}${f.y} |`), `${id}: ${row}`); assert.match(row!, /\]\(https?:\/\//, id); }
});

test('the notebook has a page for every wagon and stays within 60 pages, as the shared notebook asks', () => {
    assert.deepEqual(Object.keys(N.found), D.IDS); assert.ok(D.IDS.length + Object.keys(N.tips).length <= 60);
    for (const n of [...Object.values(N.tips), ...Object.values(N.found)]) for (const i of [0, 1]) { assert.ok(n.title[i].length <= 80); assert.ok(n.text[i].length > 20 && n.text[i].length <= 500); }
    for (const k of Object.keys(X.HINTS)) { assert.ok(N.tips[k], k); assert.match(X.HINTS[k][0], /\?/, 'Chip asks, never tells'); }
});

test('18 stations: each wagon is met, gaps get smaller, and no two wagons of a trip share a year', () => {
    for (const r of D.ROUTES) {
        const levels = C.LEVELS[r]; assert.equal(levels.length, 6); assert.equal(X.STATIONS[r].length, 6); for (const s of X.SIGNS[r]) assert.equal(D.FACTS[s].route, r);
        assert.deepEqual(new Set(levels.flat()), new Set(D.IDS.filter((id) => D.FACTS[id].route === r)));
        for (const l of levels) { assert.ok(l.length >= 5 && l.length <= C.FULL); assert.equal(new Set(l.map((id) => D.FACTS[id].y)).size, l.length); assert.ok(l.every((id) => D.FACTS[id].route === r)); }
        const tight = (l: string[]) => { const s = C.sorted(l); return Math.min(...s.slice(1).map((id, i) => D.FACTS[id].y - D.FACTS[s[i]].y)); };
        assert.ok(tight(levels[5]) < tight(levels[0]), r);
    }
});

test('a wagon in the right place gives more each time in a row; a wrong one rolls to where it belongs', () => {
    const g = C.create({ mode: 'level', route: 'vn', n: 5 }); assert.equal(g.total, 7); let last = 0;
    for (let i = 0; i < 6; i++) { const r = C.place(g, right(g)); assert.ok(r.ok && r.points >= last); last = r.points; assert.ok(inOrder(g.train)); }
    const r = C.place(g, wrong(g)); assert.equal(r.ok, false); assert.equal(r.points, 0); assert.ok(inOrder(g.train)); assert.ok(g.done); assert.equal(C.hits(g), 6); assert.equal(C.stars(g), 2); assert.equal(C.place(g, 0), null);
    const p = C.create({ mode: 'level', route: 'sci', n: 0 }); while (!p.done) C.place(p, right(p)); assert.equal(C.stars(p), 3); assert.equal(p.score, 100 + 120 + 140 + 160);
});

test('two events of one year fit either way round', () => {
    const t = ['us-independence', 'ngoc-hoi', 'long-bien-bridge']; assert.equal(D.FACTS['ngoc-hoi'].y, D.FACTS['french-revolution'].y); assert.deepEqual(C.placesOf(t, 'french-revolution'), [1, 2]);
    assert.deepEqual(C.placesOf(['qin-unification'], 'ancient-olympics'), [0], '776 BC is before 221 BC');
});

test('a hint only crosses out wrong places and costs points', () => {
    for (let s = 0; s < 40; s++) { const g = C.create({ mode: 'long' }, s); for (let k = 0; k < 4; k++) C.place(g, right(g)); const ok = C.placesOf(g.train, g.cur!), out = C.hint(g); assert.ok(out.length > 0); assert.ok(out.every((i) => !ok.includes(i))); assert.deepEqual(C.hint(g), []); assert.equal(C.place(g, ok[0]).points, 50); }
});

test('the long haul keeps going until three lamps are out, never repeats a wagon, and gets harder', () => {
    let near = 0, far = 0;
    for (let s = 1; s <= 60; s++) {
        const g = C.create({ mode: 'long' }, s), met = new Set(g.train); let steps = 0;
        while (!g.done) { if (C.full(g)) { C.depart(g); assert.equal(g.train.length, C.KEEP); assert.ok(inOrder(g.train)); } assert.ok(!met.has(g.cur!)); met.add(g.cur!); const d = C.near(g.train, g.cur!); if (g.leg === 1) far += d; if (g.leg === 7) near += d; C.place(g, right(g)); steps++; }
        assert.equal(steps, 52); assert.equal(g.pool.length, 0); assert.ok(Number.isInteger(g.score));
        const l = C.create({ mode: 'long' }, s); while (!l.done) C.place(l, wrong(l)); assert.equal(l.marks.length, C.LIVES); assert.equal(l.score, 0);
    }
    assert.ok(near < far / 2, `${near} ${far}`);
});

test('two players take turns, six wagons each', () => {
    const g = C.create({ mode: 'two' }, 3), turns: number[] = []; while (!g.done) { if (C.full(g)) C.depart(g); turns.push(g.turn); C.place(g, turns.length % 3 ? right(g) : wrong(g)); }
    assert.deepEqual(turns, [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]); assert.equal(g.right[0] + g.right[1], 8);
});

test('the trip of the day is the same for everybody, mixes the three routes, and changes at midnight in Vietnam', () => {
    let changed = 0;
    for (let d = 20800; d < 20800 + 1500; d++) { const t = C.dayDeck(d); assert.equal(new Set(t).size, C.FULL); assert.equal(new Set(t.map((id) => D.FACTS[id].y)).size, C.FULL); for (const r of D.ROUTES) assert.ok(t.filter((id) => D.FACTS[id].route === r).length >= 2); if (t.join() !== C.dayDeck(d + 1).join()) changed++; }
    assert.ok(changed > 1490); assert.deepEqual(C.dayDeck(20810), C.dayDeck(20810)); assert.deepEqual(C.create({ mode: 'day', n: 20810 }, 1).cur, C.create({ mode: 'day', n: 20810 }, 99).cur);
    assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17, 0)));
});
