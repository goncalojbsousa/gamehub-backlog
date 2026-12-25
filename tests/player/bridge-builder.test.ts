import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Bắc Cầu: mô phỏng lực, 15 màn, sổ học tập. docs/nghiep-vu/112-chip-bac-cau.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-bridge-builder', DIR = 'public/g/bridge-builder/', DOC = 'docs/nghiep-vu/112-chip-bac-cau.md', SOURCES = 'docs/nghiep-vu/112b-chip-bac-cau-nguon.md';
const FILES = ['index.html', 'game.css', 'core.js', 'levels.js', 'text.js', 'notes.js', 'art.js', 'sound.js', 'game.js'].map((f) => DIR + f);
type Bar = { m: string; x1: number; y1: number; x2: number; y2: number };
type Level = { id: string; gap: number; car: string; mats: string[]; anchors: number[][]; low: number; high: number; budget: number; gold: number; plan: string; water: number; rise?: number; boat?: number[]; pier?: number[]; max?: Record<string, number> };
type Sim = { state: string; broken: number; worst: number; t: number; first: { m: string; pull: boolean; slim: boolean; t: number } | null; bars: { m: string; L: number; F: number; peak: number }[]; nodes: { m: number; x: number; y: number; fix: boolean }[]; step(): Sim };
const require = createRequire(import.meta.url);
const B = require('../../' + DIR + 'core.js') as { G: number; MATS: Record<string, { cap: number; max: number; slim: number; cost: number }>; cost(b: Bar[]): number; parse(t: string): Bar[]; write(b: Bar[]): string; over(a: Bar, b: Bar): boolean; open(l: Level, x: number, y: number): boolean; check(l: Level, all: Bar[], b: Bar): string; Sim(l: Level, b: Bar[], o?: { still: boolean }): Sim; run(l: Level, b: Bar[]): Sim; grade(l: Level, n: number, cost: number, s: { broken: number; worst: number }, helped?: boolean): { stars: number; points: number } };
const L = require('../../' + DIR + 'levels.js') as Level[];
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; LEVELS: Record<string, { name: string[]; say: string[]; note: string }>; FAIL: Record<string, string[][]> };
const N = require('../../' + DIR + 'notes.js') as Record<'tips' | 'found', Record<string, { title: string[]; text: string[] }>>;
const A = require('../../' + DIR + 'art.js') as { PICS: string[]; pic(k: string): string };
const yard: Level = { id: 'yard', gap: 4, low: 3, high: 4, water: -4, anchors: [[0, 0], [4, 0]], mats: ['road', 'wood', 'steel', 'cable'], car: 'mini', budget: 9999, gold: 500, plan: '' };
/** Bridges within the thrifty limit, for the levels whose sample plan is above it. */
const THRIFTY: Record<string, string> = {
    steel: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;w2,2,2,0;w2,0,3,2;w3,2,4,0;w4,0,4,2;w2,2,3,2;w3,2,4,2;s2,2,0,0;s4,2,6,0',
    ramp: 'r0,0,2,1;r2,1,4,1;r4,1,6,1;s0,0,1,1;w1,1,2,1;w2,1,3,2;w3,2,4,1;w4,1,5,2;w5,2,6,1;s1,1,3,2;s3,2,5,2',
    rail: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;r8,0,10,0;s5,-1,4,0;s5,-1,6,0;w0,0,1,1;w1,1,2,0;w2,0,3,1;w3,1,4,0;w1,1,3,1;w10,0,9,1;w9,1,8,0;w8,0,7,1;w7,1,6,0;w9,1,7,1',
    grand: 'r0,0,2,0;r2,0,4,0;r4,0,6,0;r6,0,8,0;r8,0,10,0;r10,0,12,0;s6,-1,6,0;s6,-1,4,0;s6,-1,8,0;w0,0,1,1;w1,1,2,0;c2,0,3,1;w3,1,4,0;w1,1,3,1;w12,0,11,1;w11,1,10,0;c10,0,9,1;w9,1,8,0;w11,1,9,1;w6,0,6,1;w6,1,4,0;w6,1,8,0',
};

test('the game is in the catalogue with its files, cover, skills, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/bridge-builder/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DIR + 'chip.svg', DOC, SOURCES, 'public/g/covers/bridge-builder.png', 'public/g/covers/bridge-builder.webp', 'public/g/covers/bridge-builder-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/bridge-builder.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'CREATIVITY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261223171500_own_game_bridge_builder/migration.sql'), /\('g9k-bridge-builder', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f).reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 160_000, `${gz} bytes gzip`);
});

test('no network, no ads, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /Chíp|nobel|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|đừng bỏ lỡ|chỉ còn|\bcoins?\b|Đã kiểm chứng|stickman|poly ?bridge|\bUFO\b|(?<![\p{L}])ma(?![\p{L}])/iu, f);
    }
});

test('one level opened is one round, closed once, with points only when the car is across', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(g\.points\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1); assert.match(js, /G9K\.ready\(\)/);
});

test('forces are the ones statics gives: a king post truss under its own weight', () => {
    const s = B.Sim(yard, B.parse('r0,0,2,0;r2,0,4,0;s0,0,2,2;s2,2,4,0;s2,2,2,0'), { still: true }); for (let i = 0; i < 300; i++) s.step();
    const low = s.nodes.find((n) => n.x === 2 && n.y < 1 || Math.abs(n.x - 2) < 0.1 && n.y < 1)!, top = s.nodes.find((n) => n.y > 1)!;
    const hanger = low.m * B.G, leg = -(low.m + top.m) * B.G / (2 * Math.SQRT1_2), near = (a: number, b: number) => assert.ok(Math.abs(a - b) < Math.abs(b) * 0.02, `${a} is not ${b}`);
    near(s.bars[4].F, hanger); near(s.bars[2].F, leg); near(s.bars[3].F, leg);
});

test('a bar twice as long takes a quarter of the push, a cable takes none', () => {
    const push = (m: string, h: number) => (B.Sim({ ...yard, anchors: [[1, 0]] }, [{ m, x1: 1, y1: 0, x2: 1, y2: h }], { still: true }).bars[0] as unknown as { push: number }).push;
    assert.ok(Math.abs(push('wood', 4) / push('wood', 2) - 0.25) < 1e-9); assert.equal(push('wood', 1), B.MATS.wood.cap);
    const hang = B.Sim({ ...yard, anchors: [[2, 0]] }, B.parse('c2,0,2,2'), { still: true }); for (let i = 0; i < 60; i++) hang.step(); assert.ok(hang.nodes[1].y < 2, 'a cable does not stand'); assert.ok(hang.bars[0].F >= -1);
});

test('without triangles the road folds, and the same bridge always gives the same result', () => {
    const l = L[1], bare = l.plan.split(';').filter((b) => b[0] === 'r').join(';'); assert.equal(B.run(l, B.parse(bare)).state, 'fall'); assert.equal(B.run(l, []).state, 'fall');
    const a = B.run(l, B.parse(l.plan)), b = B.run(l, B.parse(l.plan)); assert.deepEqual([a.state, a.worst, a.t], [b.state, b.worst, b.t]);
});

test('15 levels: every sample plan can be built and holds; three stars can be reached; the bare road never does', () => {
    assert.equal(L.length, 15); assert.equal(new Set(L.map((l) => l.id)).size, 15);
    L.forEach((l, i) => {
        for (const text of [l.plan, THRIFTY[l.id]].filter(Boolean)) {
            const bars = B.parse(text); assert.equal(B.write(bars), text); bars.forEach((b, k) => assert.equal(B.check(l, bars.slice(0, k), b), '', `${l.id} bar ${k}`));
            const s = B.run(l, bars); assert.equal(s.state, 'pass', l.id); assert.equal(s.broken, 0, l.id);
        }
        const best = B.parse(THRIFTY[l.id] ?? l.plan); assert.equal(B.grade(l, i + 1, B.cost(best), B.run(l, best)).stars, 3, l.id);
        if (i) { const s = B.run(l, B.parse(l.plan).filter((b) => b.m === 'road')); assert.ok(s.state !== 'pass' || s.broken, `${l.id} needs more than a road`); }
        const x = X.LEVELS[l.id]; for (const p of [x.name, x.say]) assert.ok(p[0] && p[1]); assert.ok(N.found[x.note] && A.PICS.includes(x.note), x.note); assert.ok(A.pic(x.note).startsWith('<svg'));
    });
    assert.equal(new Set(L.map((l) => X.LEVELS[l.id].note)).size, 15, 'each level opens its own page');
});

test('the rules of building: length, ground, boats, budget and no bar on top of another', () => {
    const w = (x1: number, y1: number, x2: number, y2: number, m = 'wood') => ({ m, x1, y1, x2, y2 });
    assert.equal(B.check(L[3], [], w(0, 0, 3, 1)), 'long'); assert.equal(B.check(L[1], [], w(0, -2, 1, -1)), 'ground'); assert.equal(B.check(L[4], [], w(1, -2, 3, -1)), 'boat'); assert.equal(B.check(L[1], [w(0, -1, 2, 0)], w(2, 0, 0, -1)), 'same');
    assert.ok(B.over(w(0, 0, 2, 0), w(1, 0, 2, 0))); assert.ok(!B.over(w(0, 0, 2, 0), w(2, 0, 4, 0))); assert.equal(B.check({ ...L[1], budget: 10 }, [], w(0, -1, 2, 0)), 'money'); assert.equal(B.check(L[0], [], w(0, 0, 1, 1)), 'mat');
});

test('points are whole, a cheaper or stronger bridge gets more, a broken one gets one star', () => {
    const l = L[3], p = (cost: number, worst: number, broken = 0) => B.grade(l, 4, cost, { broken, worst });
    assert.ok(p(240, 0.8).points > p(300, 0.8).points); assert.ok(p(300, 0.5).points > p(300, 0.8).points); assert.equal(p(240, 1, 1).stars, 1); assert.equal(p(l.gold, 0.9).stars, 3); assert.equal(p(l.gold + 1, 0.9).stars, 2);
    for (const q of [p(255, 0.77), p(380, 1, 3)]) assert.ok(Number.isInteger(q.points) && q.points >= 10); assert.equal(p(260, 0.8).points - B.grade(l, 4, 260, { broken: 0, worst: 0.8 }, true).points, 100);
});

test('the notebook: both languages, ids for G9K.learn, and every number is in the sources', () => {
    const src = read(SOURCES);
    for (const [id, n] of [...Object.entries(N.tips), ...Object.entries(N.found)]) {
        assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); for (const i of [0, 1]) { assert.ok(n.title[i].length <= 80, id); assert.ok(n.text[i].length <= 500, `${id} ${n.text[i].length}`); } assert.ok(src.includes(n.title[0]), `${id} has no row in the sources`);
        for (const y of n.text[0].match(/\d[\d./]*\d/g) ?? []) assert.ok(src.includes(y), `${id}: ${y}`);
    }
    for (const id of Object.keys(X.FAIL)) assert.ok(N.tips[id], id); assert.equal(Object.keys(N.tips).length, Object.keys(X.FAIL).length);
});

test('a save is checked before it is used, grows with the stars, and is small even with every bridge drawn', () => {
    const C = B as unknown as { tidy(raw: unknown, ids: string[], tips: string[]): { v: number; at: number; lv: Record<string, { s: number; p: number; c: number; d: string }>; tips: Record<string, number> }; reached(s: unknown): number };
    const ids = L.map((l) => l.id), tips = Object.keys(N.tips), tidy = (raw: unknown) => C.tidy(raw, ids, tips), empty = { v: 1, at: 0, lv: {}, tips: {} };
    for (const bad of [null, 5, 'x', [], {}, { v: 2, lv: { plank: { s: 3 } } }, { v: 1, lv: 7, tips: 'x' }]) assert.deepEqual(tidy(bad), empty);
    const good = tidy({ v: 1, at: 9, tips: { 'long-bends': 5, 'not-a-tip': 1 }, lv: { plank: { s: 3, p: 829, c: 40, d: 'r0,0,2,0' }, strut: { s: 99, p: '1', c: -4, d: 'q1,2;<b>;w0,-1,2,0' }, __proto__: { s: 3 }, nowhere: { s: 3 } } });
    assert.deepEqual(good.lv, { plank: { s: 3, p: 829, c: 40, d: 'r0,0,2,0' }, strut: { s: 3, p: 0, c: 0, d: 'w0,-1,2,0' } }); assert.deepEqual(good.tips, { 'long-bends': 5 }); assert.equal(C.reached(good), 6); assert.equal(C.reached(empty), 0);
    const full = tidy({ v: 1, at: Date.now(), tips: {}, lv: Object.fromEntries(L.map((l) => [l.id, { s: 3, p: 2000, c: 900, d: `${l.plan};${l.plan}` }])) }); assert.equal(C.reached(full), 45); assert.ok(JSON.stringify(full).length < 32_768 / 2);
    const js = read(DIR + 'game.js'); assert.match(js, /G9K\.load\(\{ old: 'g9k_bridge_builder'/); assert.doesNotMatch(js, /localStorage/, 'only the SDK keeps things');
});

test('Chip helps after a second slip of the same kind, with a question and never a reproach', () => {
    assert.match(read(DIR + 'index.html'), /chip-coach\.js/); assert.match(read(DIR + 'game.js'), /coach\.miss\(why, hint\(why\)\)/);
    for (const [id, f] of Object.entries(X.FAIL)) { assert.match(f[2][0], /\?$/, id); assert.match(f[2][1], /\?$/, id); assert.doesNotMatch(f.flat().join(' '), /sai rồi|kém|thua|wrong|failed/i, id); }
});
