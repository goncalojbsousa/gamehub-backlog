import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { EDUCATION_GAMES } from '../../src/data/education';
import { solve as solveJs } from '../../tools/games/command-car-solve.mjs';

// Chip Ra Lệnh: khối lệnh, bộ chạy, 28 màn và số khối ít nhất. docs/nghiep-vu/109-chip-ra-lenh.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-command-car', DIR = 'public/g/command-car/', DOC = 'docs/nghiep-vu/109-chip-ra-lenh.md', SOURCES = 'docs/nghiep-vu/109b-nguon-chip-ra-lenh.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'notes.js', 'art.js', 'blocks.js', 'game.js'].map((f) => DIR + f);
type Block = { t: string; n?: number; c?: string; b?: Block[]; z?: Block[] };
type Prog = { m: Block[]; a: Block[] };
type Level = { w: number; h: number; cells: number[]; samples: { x: number; y: number }[]; start: { x: number; y: number; d: number }; goal: { x: number; y: number }; pal: string; conds: string; sol: string; par: number };
type Save = { v: number; s: Record<string, number[]>; d: { n: number; s: number; b: number } | null; p: number; r: number; now: unknown };
type Run = { end: string; steps: { k: string; x: number; y: number; d: number; hit?: string }[]; got: number; passed: boolean };
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    LEVELS: Level[][]; MAX_BLOCKS: number; LOOP_MAX: number; map(rows: string[]): Level; parse(t: string): Prog; write(p: Prog): string; count(p: Prog): number; run(l: Level, p: Prog): Run;
    MOST: number; reached(k: unknown): number; resume(n: unknown): { r: { c?: number; i?: number; day?: number }; t: string; h: number } | null; tidy(k: unknown): Save; again(k: Save): Save;
    points(par: number, n: number, hints: number): number; stars(par: number, n: number, hints: number): number; dayOf(ms: number): number; make(n: number): Level;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; LEVELS: string[][][]; IDEAS: string[][][]; BLOCK: Record<string, string[]>; COND: Record<string, string[]>; BOOK: { text: string[] }[] };
const N = require('../../' + DIR + 'notes.js') as Record<'tips' | 'found', Record<string, { title: string[]; text: string[] }>>;
const solve = solveJs as (l: Level, most: number) => { blocks: number; text: string } | null;
const end = (l: Level, t: string) => C.run(l, C.parse(t)).end;
const flat = C.LEVELS.flatMap((list, c) => list.map((lv, i) => ({ lv, at: `${c + 1}-${i + 1}` })));

test('the game is in the catalogue with its files, cover, skill, controls, subject and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/command-car/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DOC, SOURCES, 'public/g/covers/command-car.webp', 'public/g/covers/command-car-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/command-car.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.ok(EDUCATION_GAMES.computing.includes(ID));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false, 'points, not blocks, are sent: higher is better');
    assert.match(read('prisma/migrations/20261223170000_own_game_command_car/migration.sql'), /\('g9k-command-car', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    for (const s of scripts) assert.ok(existsSync(DIR + s), s);
    const gz = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f).reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 160_000, `${gz} bytes gzip`);
});

test('no network, no ads, no camera or microphone, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/, /\beval\s*\(/, /new Function/, /setInterval/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /Chíp|Nobel|UFO|người ngoài hành tinh|\balien|quỷ|\bghosts?\b|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|đã kiểm chứng/i, f);
        assert.doesNotMatch(text, /scratch|lightbot|blockly|code\.org/i, `${f} names another product`);
    }
});

test('one level opened is one round, closed once, with points only at the station', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 2, 'a level opened, or the first thing done in one opened from the save'); assert.equal(js.match(/G9K\.roundEnd\(pts\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1); assert.match(js, /G9K\.ready\(\)/);
    assert.equal(js.match(/localStorage\.setItem/g)?.length, 1, 'only the speed of this machine; progress goes through G9K.save'); assert.match(js, /setItem\(FAST/); assert.match(js, /G9K\.load\(\{ old: 'g9k_command_car_v1'/);
});

test('the runner: order, turns, loops, conditions, functions, and every way to stop', () => {
    const line = C.map(['>..G']), yard = C.map(['>.#', 'G.s']);
    assert.equal(end(line, 'FFF'), 'win'); assert.equal(end(line, '3(F)'), 'win'); assert.equal(end(line, 'u(F)'), 'win');
    assert.equal(end(line, 'FF'), 'short'); assert.equal(end(line, '4(F)'), 'edge', 'too many turns of the loop is a mistake'); assert.equal(end(line, ''), 'empty'); assert.equal(end(line, 'u(L)'), 'endless');
    assert.equal(end(yard, 'FF'), 'rock'); assert.equal(end(yard, 'FRFRF'), 'missing'); assert.equal(end(yard, 'FRFLFLLFF'), 'win');
    const past = C.run(C.map(['>G.']), C.parse('FF')); assert.equal(past.end, 'short'); assert.ok(past.passed, 'driving past the station is told apart');
    assert.equal(end(C.map(['>o', '#G']), 'Fi.o(R)F'), 'win'); assert.equal(end(C.map(['>.', '#G']), 'Fi.o(R)F'), 'edge');
    assert.equal(end(C.map(['>.', '#G']), 'u(e.b(R:F))'), 'win'); assert.equal(end(C.map(['>...G']), 'AA|FF'), 'win'); assert.equal(end(line, 'A|A'), 'endless', 'a function calling itself stops');
    assert.ok(C.run(line, C.parse('9(9(9(9(L))))')).steps.length <= 1000, 'no program can freeze the page');
});

test('programs survive being written down, and each block counts once', () => {
    for (const [t, n] of [['3(FRFL)', 5], ['u(Fi.o(R)e.b(L:FR))', 8], ['3(FLAR)A|L3(F)', 9], ['', 0]] as const) { assert.equal(C.write(C.parse(t)), t); assert.equal(C.count(C.parse(t)), t === 'u(Fi.o(R)e.b(L:FR))' ? 8 : n); }
});

test('28 levels: Chip’s program works, uses only the blocks offered, and the board fits a phone', () => {
    assert.deepEqual(C.LEVELS.map((l) => l.length), [7, 7, 7, 7]);
    assert.deepEqual(C.LEVELS.map((l) => l.map((v) => v.par)), [[2, 5, 6, 8, 8, 11, 12], [2, 5, 4, 5, 4, 8, 7], [2, 4, 4, 6, 5, 5, 7], [8, 13, 8, 8, 7, 8, 9]]);
    for (const { lv, at } of flat) {
        assert.equal(end(lv, lv.sol), 'win', at); assert.ok(lv.w <= 7 && lv.h <= 6 && lv.samples.length <= 3 && lv.pal.length <= 5, at);
        const used = lv.sol.replace(/\.[obrl]/g, '').replace(/[2-9]/g, 'n').replace(/[(:)|]/g, ''); for (const k of used) assert.ok(lv.pal.includes(k), `${at} uses ${k}`);
        for (const [, c] of lv.sol.matchAll(/\.([obrl])/g)) assert.ok(lv.conds.includes(c), at); assert.equal(/[ie]/.test(lv.pal), lv.conds.length > 0, at);
    }
});

test('"nothing shorter exists" is proven for every level by a solver of its own', () => {
    for (const { lv, at } of flat) { const best = solve(lv, lv.par); assert.equal(best?.blocks, lv.par, at); assert.equal(end(lv, best!.text), 'win', `${at}: both runners agree`); }
});

test('points and stars: fewer blocks are worth more, a hint costs a star, the score is a whole number', () => {
    assert.equal(C.points(5, 5, 0), 500); assert.equal(C.points(5, 6, 0), 460); assert.equal(C.points(5, 5, 1), 470); assert.equal(C.points(2, 40, 2), 10);
    assert.deepEqual([C.stars(5, 5, 0), C.stars(5, 5, 1), C.stars(5, 7, 0), C.stars(5, 8, 0)], [3, 2, 2, 1]);
});

test('the job of the day: same for everybody, always solvable, never the same two days running, for ten years', () => {
    assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)), C.dayOf(Date.UTC(2026, 11, 23, 0))); assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 17)), C.dayOf(Date.UTC(2026, 11, 23, 0)) + 1, 'the day turns at midnight in Vietnam');
    const from = C.dayOf(Date.UTC(2026, 11, 23)); let before = '';
    for (let n = from; n < from + 3650; n++) { const lv = C.make(n), now = JSON.stringify(lv); assert.equal(end(lv, lv.sol), 'win', String(n)); assert.ok(lv.w <= 7 && lv.h <= 6 && lv.samples.length >= 1 && lv.par >= 5 && lv.par <= 12, String(n)); assert.notEqual(now, before); before = now; }
    assert.deepEqual(C.make(from), C.make(from));
});

test('every level has a name and an idea in two languages, and the notebook keeps to its limits', () => {
    for (const set of [X.LEVELS, X.IDEAS]) { assert.deepEqual(set.map((l) => l.length), [7, 7, 7, 7]); for (const p of set.flat()) assert.ok(p[0] && p[1] && p[0] !== p[1]); }
    assert.equal(new Set(X.LEVELS.flat().map((p) => p[0])).size, 28);
    for (const k of 'FLRnuieA') assert.ok(X.BLOCK[k]?.[1]); for (const k of 'oblr') assert.ok(X.COND[k]?.[1]);
    for (const [id, n] of Object.entries({ ...N.tips, ...N.found })) { assert.match(id, /^[a-z0-9-]{1,40}$/); for (const i of [0, 1]) assert.ok(n.title[i].length <= 80 && n.text[i].length <= 500, id); }
});

test('the save: how far, start over, the open level with its program, and nothing foreign gets in', () => {
    assert.equal(C.MOST, 84);
    const old = { v: 1, s: { '0.0': [3, 2], '1.6': [9, 1], '7.7': [3, 3], '0.1': 'x' }, d: { n: 20811, s: 2, b: 9 }, p: 5, q: true, now: { c: 3, i: 6, t: '3(FLAR)A|L3(F)', h: 1 }, x: '<b>' };
    const k = C.tidy(old); assert.deepEqual(k.s, { '0.0': [3, 2], '1.6': [3, 7] }, 'stars stop at 3, blocks at the fewest there are'); assert.equal(C.reached(k), 6); assert.equal(k.r, 6); assert.deepEqual(k.now, old.now); assert.ok(!('x' in k) && !('q' in k));
    const fresh = C.again(k); assert.equal(C.reached(fresh), 0); assert.equal(fresh.r, 6, 'the record stays'); assert.equal(fresh.now, null); assert.deepEqual(C.tidy(fresh).r, 6);
    for (const { lv, at } of flat) { const [c, i] = at.split('-').map((n) => Number(n) - 1); assert.equal(C.resume({ c, i, t: lv.sol, h: 0 })?.t, lv.sol, at); }
    assert.equal(C.resume({ day: 20811, t: '2(F)', h: 5 })?.h, 2);
    for (const bad of [null, {}, 7, { c: 9, i: 0, t: '' }, { c: '__proto__', i: 0, t: '' }, { c: 0, i: 0.5, t: '' }, { c: 0, i: 0, t: '3(F)' }, { c: 0, i: 0, t: 'F))' }, { c: 1, i: 0, t: '3' }, { c: 1, i: 0, t: 'F'.repeat(41) }, { c: 2, i: 1, t: 'i.b(R)' }, { c: 3, i: 0, t: 'A|A' }, { day: -1, t: '' }, { day: 'x', t: '' }]) assert.equal(C.resume(bad), null, JSON.stringify(bad));
    for (const bad of [null, 'x', [], { v: 2, s: { '0.0': [3, 2] } }]) assert.equal(C.reached(C.tidy(bad)), 0);
    const full = { v: 1, s: Object.fromEntries(flat.map((_, n) => [`${Math.floor(n / 7)}.${n % 7}`, [3, 12]])), d: { n: 20811, s: 3, b: 9 }, p: 999, r: 84, now: { c: 1, i: 0, t: 'F'.repeat(40), h: 2 } };
    assert.equal(C.reached(C.tidy(full)), 84); assert.ok(JSON.stringify(C.tidy(full)).length < 2000);
});
