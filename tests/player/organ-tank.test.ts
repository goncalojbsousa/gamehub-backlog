import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Và Xe Tăng Tí Hon: lái xe tăng tưởng tượng, bắn và dựng khiên giữ đường tới cơ quan. docs/nghiep-vu/91-organ-tank.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-organ-tank', DIR = 'public/g/organ-tank/', DOC = 'docs/nghiep-vu/91-organ-tank.md', SOURCES = 'docs/nghiep-vu/91b-organ-tank-sources.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'game.js'].map((f) => DIR + f);
type Germ = { type: string; x: number; y: number; hp: number; look?: string };
type Tank = { x: number; y: number; dir: string; stuck: number; shields: number; chain: number };
type State = { organ: number; phase: string; score: number; hearts: number; charge: number; rest: number; t: number; map: string[]; dist: number[][]; gates: number[]; germs: Germ[]; tanks: Tank[]; shields: { x: number; y: number; hp: number }[]; spit: unknown[]; trickle: number; rival: { x: number; y: number; hp: number; away: number } | null; left: number };
type Event = { type: string; points?: number };
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    COLS: number; ROWS: number; HEARTS: number; SHIELDS: number; SHIELD_HP: number; GUARD: number; LINE: number; DUEL_TIME: number; GERMS: Record<string, { hp: number; points: number }>; ORGANS: { id: string; guard: string; germs: string[]; crowd: string; map: string[] }[];
    create(mode: string, organ: number): State; step(s: State, dt: number, inputs?: unknown): Event[]; next(s: State): boolean; putShield(s: State, i: number): boolean; useGuard(s: State): Event[] | null; addGerm(s: State, type: string, x: number, y: number, o?: object): Germ; waves(o: number): unknown; distances(map: string[]): number[][]; bot(s: State, i: number, skill: number, mem: object): { guard?: boolean };
};
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; ORGANS: Record<string, { name: string[]; guard: string[]; does: string[]; fact: string[] }>; GERMS: Record<string, { name: string[]; text: string[] }>; TIPS: Record<string, string[]>; FINE: string[]; SHORT: string[] };
/** A board with nothing coming, so one rule can be looked at alone. */
const quiet = (organ = 0, mode = 'solo') => { const s = P.create(mode, organ); s.rest = 1e9; s.trickle = 1e9; return s; };
const run = (s: State, sec: number, inputs?: unknown) => { const all: Event[] = []; for (let i = 0; i < sec * 60; i++) all.push(...P.step(s, 1 / 60, inputs)); return all; };

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/organ-tank/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DIR + 'chip.svg', DIR + 'friend.svg', DOC, SOURCES, 'public/g/covers/organ-tank.png', 'public/g/covers/organ-tank.webp', 'public/g/covers/organ-tank-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/organ-tank.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'LOGIC']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261222201500_own_game_organ_tank/migration.sql'), /\('g9k-organ-tank', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', 'friend.svg', '../shell.css', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('nothing of the old pages that Game9K does not allow came along', () => {
    for (const f of FILES) {
        const text = read(f).replace('http://www.w3.org/2000/svg', '').replace('hàng rào máu – não', '').replace('blood–brain barrier', ''); // the name of a real thing, in the notebook
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia|mediaDevices|webcam|mediapipe/i, /tailwind|cdn/i, /ethereum|web3|wallet|crypto|\bnft\b|\btoken|affiliate|airdrop/i]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bblood\b|(?<![\p{L}])máu(?![\p{L}])|ung thư|cancer|tử trận|(?<![\p{L}])chết(?![\p{L}])|\bkill|giết|\bdead\b|\bcoins?\b|hộp quà|vòng quay|\bloot\b|lucky|may mắn|quảng cáo|jackpot|Chíp|đừng bỏ lỡ|chỉ còn|battle city|namco|Đã kiểm chứng/iu, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''), /Math\.random/, 'the rules use no chance');
    assert.deepEqual(P.waves(4), P.waves(4));
});

test('the tank is said to be make-believe on the first screen and in the notebook', () => {
    assert.match(X.SHORT[0], /tưởng tượng, không có trong cơ thể thật/); assert.match(X.FINE[0], /tưởng tượng.*không phải lời khuyên y tế/); assert.match(X.FINE[1], /make-believe.*not medical advice/);
    assert.match(read(DIR + 'game.js'), /'fine', tx\(X\.SHORT\)/);
});

test('one round: one start, a score only from the one-player mode', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.match(js, /G9K\.roundEnd\(solo \? s\.score : undefined\)/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /if \(document\.hidden\) \{ last = 0; return; \}/);
});

test('every organ and germ has its words in two languages and its source', () => {
    const src = read(SOURCES); assert.equal(new Set(P.ORGANS.map((o) => o.guard)).size, 6);
    for (const o of P.ORGANS) { const t = X.ORGANS[o.id]; for (const k of ['name', 'guard', 'does', 'fact'] as const) assert.ok(t[k][0] && t[k][1], o.id + k); assert.ok(src.includes(t.guard[0]), o.id); for (const g of [...o.germs, o.crowd]) assert.ok(X.GERMS[g], g); }
    for (const id of Object.keys(X.GERMS)) { assert.ok(P.GERMS[id]); assert.ok(src.includes(X.GERMS[id].name[0]), id); }
});

test('all six boards: right size, every gate leads to the organ, a tank can reach every open tile below its line', () => {
    for (const o of P.ORGANS) {
        assert.equal(o.map.length, P.ROWS); for (const r of o.map) assert.equal(r.length, P.COLS, o.id); assert.equal(o.map[12].slice(4, 7), 'OOO');
        const d = P.distances(o.map); assert.equal([...o.map[0]].filter((c) => c === 'S').length, 3); [...o.map[0]].forEach((c, x) => { if (c === 'S') assert.ok(d[0][x] < 40, `${o.id} gate ${x}`); });
        const start = P.create('solo', P.ORGANS.indexOf(o)).tanks[0], seen = new Set<string>(), todo = [[start.x, start.y]];
        while (todo.length) { const [x, y] = todo.pop()!, k = x + ',' + y; if (x < 0 || y < P.LINE || x >= P.COLS || y >= P.ROWS || seen.has(k) || '#O'.includes(o.map[y][x])) continue; seen.add(k); todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
        o.map.forEach((r, y) => [...r].forEach((c, x) => { if (y >= P.LINE && c === '.') assert.ok(seen.has(x + ',' + y), `${o.id} tile ${x},${y}`); }));
    }
});

test('the tank drives, stops at tissue, never crosses its line, and pops a germ', () => {
    const s = quiet(), t = s.tanks[0]; run(s, 6, [{ dir: 'left' }]); assert.ok(t.x >= 0); run(s, 8, [{ dir: 'up' }]); assert.ok(t.y >= P.LINE - 0.01, String(t.y)); assert.ok(!'#O'.includes(s.map[Math.round(t.y)][Math.round(t.x)]));
    const q = quiet(); q.tanks[0].x = 3; q.tanks[0].y = 9; q.tanks[0].dir = 'right'; P.addGerm(q, 'pneumo', 7, 9); const ev = run(q, 1.5, [{ fire: true }]); assert.equal(ev.find((e) => e.type === 'pop')?.points, 15); assert.equal(q.score, 15);
});

test('a shield holds a germ until it is worn down, and they come back with time', () => {
    const s = quiet(), t = s.tanks[0]; t.x = 0; t.y = 9; t.dir = 'up'; assert.ok(P.putShield(s, 0)); assert.equal(t.shields, P.SHIELDS - 1); assert.equal(P.putShield(s, 0), false, 'one to a tile');
    t.x = 10; const g = P.addGerm(s, 'ecoli', 0, 7); run(s, 3); assert.ok(g.y < 8 && s.shields.length === 1 && s.shields[0].hp < P.SHIELD_HP); run(s, 8); assert.equal(s.shields.length, 0); assert.equal(t.shields, P.SHIELDS);
});

test('a bubble stops the tank for a moment and never harms it', () => {
    const s = quiet(), t = s.tanks[0]; P.addGerm(s, 'staph', t.x, t.y - 0.2); assert.ok(run(s, 0.2).some((e) => e.type === 'stuck')); assert.ok(t.stuck > 0); s.germs = []; run(s, 2); assert.ok(t.stuck <= 0); assert.equal(s.tanks.length, 1);
});

test('a germ that arrives takes one heart, a crowd two; with none left the round is over', () => {
    const s = quiet(); s.tanks[0].x = 0; s.tanks[0].y = 3; P.addGerm(s, 'flu', 5, 11); run(s, 3); assert.equal(s.hearts, P.HEARTS - 1); P.addGerm(s, 'crowd', 5, 11.6, { look: 'pneumo' }); run(s, 6); assert.equal(s.hearts, P.HEARTS - 3);
    for (let i = 0; i < 3; i++) P.addGerm(s, 'flu', 5, 11); assert.ok(run(s, 3).some((e) => e.type === 'over')); assert.equal(s.phase, 'over');
});

test('each organ defends itself in its own way, only when ready', () => {
    const with5 = (organ: number, type: string) => { const s = quiet(organ); s.tanks[0].x = 0; s.tanks[0].y = 9; for (let i = 0; i < 7; i++) P.addGerm(s, type, s.gates[1], 0 + (i % 2) * 0.01); s.charge = P.GUARD; return s; };
    const none = quiet(); assert.equal(P.useGuard(none), null, 'not ready');
    for (const [organ, type] of [[0, 'pneumo'], [2, 'ecoli']] as const) { const s = with5(organ, type); s.germs.forEach((g) => { g.x = 5; g.y = 9; }); const far = s.dist[9][5]; P.useGuard(s); run(s, 1.4); s.germs.forEach((g) => assert.ok(g.y < 0 || s.dist[Math.round(g.y)][Math.round(g.x)] > far, `${organ} carried back`)); }
    const acid = with5(1, 'ecoli'); P.addGerm(acid, 'hpylori', 5, 1); P.useGuard(acid); assert.deepEqual(acid.germs.map((g) => [g.type, g.hp]), [['hpylori', 2]], 'H. pylori is not bothered');
    const liver = with5(3, 'hbv'); P.useGuard(liver); assert.equal(liver.germs.length, 2);
    const slow = with5(4, 'pneumo'), free = with5(4, 'pneumo'); P.useGuard(slow); run(slow, 2); run(free, 2); assert.ok(slow.germs[0].y < free.germs[0].y || slow.dist[0][5] > 0 && slow.germs[0].y <= free.germs[0].y);
    const brain = quiet(5); brain.charge = P.GUARD; P.useGuard(brain); P.addGerm(brain, 'flu', 5, 11.5); run(brain, 2); assert.equal(brain.hearts, P.HEARTS, 'the brain is safe while the barrier holds');
});

test('a machine player clears organs, an idle one loses, and starting later does not earn more', () => {
    const play = (organ: number, skill: number | null) => { const s = P.create('solo', organ), mem = {}; let cleared = 0; for (let i = 0; i < 60 * 1200; i++) { const b = skill === null ? null : P.bot(s, 0, skill, mem); if (b?.guard) P.useGuard(s); P.step(s, 1 / 60, b ? [b] : []); if (s.phase === 'clear') { cleared++; if (!P.next(s)) break; } else if (s.phase !== 'play') break; } return { cleared, score: s.score }; };
    const first = play(0, 0.4), idle = play(0, null), late = play(4, 0.4); assert.ok(first.cleared >= 2, String(first.cleared)); assert.equal(idle.cleared, 0); assert.ok(late.score < first.score);
});

test('two on one device: a team has two tanks, a duel ends on time and the captain can be chased away', () => {
    assert.equal(P.create('coop', 0).tanks.length, 2);
    const d = quiet(0, 'duel'); d.tanks[0].x = 5; d.tanks[0].y = 4; d.tanks[0].dir = 'up'; d.map = d.map.map((r) => r.slice(0, 5) + '.' + r.slice(6)); assert.ok(run(d, 3, [{ fire: true }]).some((e) => e.type === 'chased')); assert.ok(d.rival!.away > 0);
    run(d, P.DUEL_TIME); assert.equal(d.phase, 'held');
});
