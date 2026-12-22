import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Và Đội Bạch Cầu: kháng thể dán nhãn, đại thực bào ăn, giữ hàng tế bào. docs/nghiep-vu/89-bao-ve-co-the.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-immune-team', DIR = 'public/g/immune-team/', DOC = 'docs/nghiep-vu/89-bao-ve-co-the.md', SOURCES = 'docs/nghiep-vu/89b-nguon-bao-ve-co-the.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'game.js'].map((f) => DIR + f);
type Germ = { id: number; type: string; x: number; y: number; tagged: boolean; tags: number; gen: number };
type Hero = { x: number; y: number; combo: number; stun: number; net: number };
type State = { W: number; H: number; wallY: number; organ: number; phase: string; score: number; signal: number; powerNo: number; rest: number; cells: boolean[]; germs: Germ[]; heroes: Hero[]; powers: { id: string; x: number; y: number }[]; helper: unknown; duel: { left: number } | null };
type Event = { type: string; id?: string; points?: number };
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    CELLS: number; AREA: number; SPLIT_AT: number; SIGNAL: number; DUEL_TIME: number; POWERS: string[]; GERMS: Record<string, { need: number; splits: boolean }>; ORGANS: { id: string; germs: string[]; boss: string }[];
    create(mode: string, organ: number, aspect: number): State; step(s: State, dt: number, inputs?: unknown): Event[]; next(s: State): boolean; awake(s: State): number; castNet(s: State, i: number): boolean; addGerm(s: State, type: string, x: number, y: number, o?: object): Germ; waves(o: number): unknown; fit(s: State, a: number): void; bot(s: State, i: number, skill: number, mem: object): unknown;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; ORGANS: Record<string, { name: string[]; hero: string[]; fact: string[] }>; GERMS: Record<string, { name: string[]; kind: string[]; text: string[] }>; TEAM: Record<string, { name: string[]; text: string[] }>; TIPS: Record<string, string[]>; HISTORY: [string, string[]][]; FINE: string[] };
/** A field with nothing coming, so one rule can be looked at alone. */
const quiet = (mode = 'solo') => { const s = P.create(mode, 0, 0.62); s.rest = 1e9; return s; };
const run = (s: State, sec: number, inputs?: unknown) => { const all: Event[] = []; for (let i = 0; i < sec * 60; i++) all.push(...P.step(s, 1 / 60, inputs)); return all; };

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/immune-team/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DOC, SOURCES, 'public/g/covers/immune-team.png', 'public/g/covers/immune-team.webp', 'public/g/covers/immune-team-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/immune-team.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'LOGIC']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261222193000_own_game_immune_team/migration.sql'), /\('g9k-immune-team', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('nothing of the old pages that Game9K does not allow came along', () => {
    for (const f of FILES) {
        const text = read(f).replace('http://www.w3.org/2000/svg', '');
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia|mediaDevices|webcam|mediapipe/i, /tailwind|cdn/i, /ethereum|web3|wallet|crypto|\bnft\b|\btoken|affiliate|airdrop/i]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bblood\b|(?<![\p{L}])máu(?![\p{L}])|ung thư|cancer|tử trận|\bkill|giết|\bdie[sd]?\b|\bcoins?\b|hộp quà|vòng quay|\bloot\b|lucky|may mắn|quảng cáo|jackpot|angry|Chíp|đừng bỏ lỡ|chỉ còn|nobel|Đã kiểm chứng/iu, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''), /Math\.random/, 'the rules use no chance: everybody meets the same germs');
    assert.deepEqual(P.waves(3), P.waves(3));
});

test('one round: one start, one end, and only the one-player mode sends a score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.match(js, /G9K\.roundEnd\(solo \? s\.score : undefined\)/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /if \(document\.hidden\) \{ last = 0; return; \}/);
});

test('every organ, germ and helper has its words in two languages and its source', () => {
    const src = read(SOURCES); assert.equal(P.ORGANS.length, 6);
    for (const o of P.ORGANS) { const t = X.ORGANS[o.id]; for (const k of ['name', 'hero', 'fact'] as const) assert.ok(t[k][0] && t[k][1], o.id + k); assert.ok(src.includes(t.name[0]), o.id); assert.ok(o.germs.includes(o.boss)); }
    for (const id of Object.keys(P.GERMS)) { const t = X.GERMS[id]; assert.ok(t.text[0].length < 210 && t.text[1], id); assert.equal(t.kind[1] === 'Bacterium', P.GERMS[id].splits, 'bacteria divide, viruses do not'); assert.ok(src.includes(t.name[0]), id); }
    for (const id of Object.keys(X.TEAM)) assert.ok(src.includes(X.TEAM[id].name[0]), id);
    for (const [year] of X.HISTORY) assert.ok(src.includes(year), year);
    assert.match(X.FINE[0], /không phải lời khuyên y tế/); assert.match(X.FINE[1], /not medical advice/);
});

test('a germ is too slippery to eat until antibodies have marked it', () => {
    const s = quiet(), h = s.heroes[0]; h.combo = 5; const g = P.addGerm(s, 'pneumo', h.x, h.y);
    assert.ok(P.step(s, 1 / 60).some((e) => e.type === 'slip')); assert.equal(s.score, 0); assert.equal(h.combo, 0); assert.ok(h.stun > 0);
    g.tagged = true; g.x = h.x; g.y = h.y; assert.ok(P.step(s, 1 / 60).some((e) => e.type === 'eat')); assert.equal(s.score, 10); assert.equal(s.germs.length, 0);
});

test('the plasma cell marks what is near by itself, and a chain is worth up to five times as much', () => {
    const s = quiet(); P.addGerm(s, 'staph', s.W / 2, s.H * 0.4); assert.ok(run(s, 3).some((e) => e.type === 'tagged'));
    const t = quiet(); let last = 0; for (let i = 0; i < 20; i++) { P.addGerm(t, 'flu', t.heroes[0].x, t.heroes[0].y, { tagged: true }); last = P.step(t, 1 / 60).find((e) => e.type === 'eat')!.points!; if (t.powers.length) t.powers = []; }
    assert.equal(last, 50);
});

test('bacteria left alone divide once; viruses never do', () => {
    for (const [type, n] of [['ecoli', 2], ['flu', 1]] as const) { const s = quiet(); s.heroes[0].x = 0; const g = P.addGerm(s, type, s.W - 6, 5); s.heroes[0].y = s.wallY; let most = 1; for (let i = 0; i < 60 * (P.SPLIT_AT + 1); i++) { g.tags = 0; g.tagged = false; g.y = 5; P.step(s, 1 / 60); most = Math.max(most, s.germs.length); } assert.equal(most, n, type); }
});

test('help comes in a fixed order, never by luck, and waits until it is touched', () => {
    const s = quiet(), order: string[] = [];
    for (let k = 0; k < 3; k++) {
        while (!s.powers.length) { P.addGerm(s, 'flu', s.heroes[0].x, s.heroes[0].y, { tagged: true }); P.step(s, 1 / 60); }
        const p = s.powers[0]; s.heroes[0].x = 7; s.heroes[0].y = s.wallY - 8; run(s, 20); assert.equal(s.powers.length, 1, 'it waits');
        order.push(p.id); s.cells[0] = s.cells[1] = false; s.heroes[0].x = p.x; s.heroes[0].y = p.y; P.step(s, 1 / 60); assert.equal(s.powers.length, 0);
    }
    assert.deepEqual(order, P.POWERS); assert.equal(P.awake(s), P.CELLS, 'stem cells wake two cells');
});

test('the net belongs to the neutrophil, not to the macrophage', () => {
    assert.match(X.TIPS.net[0], /bạch cầu trung tính/); assert.match(read(DIR + 'game.js'), /A\.put\(c, 'neutrophil', n\.x/); assert.match(read(SOURCES), /NET do bạch cầu trung tính/);
});

test('a net holds germs still and then rests', () => {
    const s = quiet(), h = s.heroes[0]; const g = P.addGerm(s, 'hbv', h.x + 14, h.y - 20); assert.ok(P.castNet(s, 0)); assert.equal(P.castNet(s, 0), false); P.step(s, 1 / 60); const y = g.y; run(s, 1); assert.ok(!s.germs.includes(g) || Math.abs(g.y - y) < 0.6);
});

test('each germ that gets through puts one cell to sleep; with none awake the round is over', () => {
    const s = quiet(); s.heroes[0].x = 0; for (let i = 1; i <= P.CELLS; i++) { P.addGerm(s, 'staph', s.W * 0.9, s.wallY - 1.9); const ev = run(s, 1); assert.equal(P.awake(s), P.CELLS - i); assert.equal(ev.some((e) => e.type === 'over'), i === P.CELLS); if (i < P.CELLS) assert.equal(s.phase, 'play'); }
    assert.equal(s.phase, 'over');
});

test('turning the phone keeps the game fair: the field changes shape, not size', () => {
    const s = P.create('solo', 0, 0.5), x = s.heroes[0].x / s.W; P.fit(s, 1.6); assert.ok(Math.abs(s.W * s.H - P.AREA) < 1); assert.ok(Math.abs(s.heroes[0].x / s.W - x) < 1e-9);
});

test('a machine player clears organs, an idle one loses, and starting later never earns more', () => {
    const play = (organ: number, skill: number | null) => { const s = P.create('solo', organ, 0.62), mem = {}; let cleared = 0; for (let i = 0; i < 60 * 900; i++) { P.step(s, 1 / 60, skill === null ? [] : [P.bot(s, 0, skill, mem)]); if (s.phase === 'clear') { cleared++; if (!P.next(s)) break; } else if (s.phase !== 'play') break; } return { cleared, score: s.score }; };
    const first = play(0, 0.6), idle = play(0, null), late = play(4, 0.6);
    assert.ok(first.cleared >= 2, String(first.cleared)); assert.equal(idle.cleared, 0); assert.ok(late.score < first.score);
});

test('two on one device: a duel ends on time, a team has two cells', () => {
    const d = quiet('duel'); const ev = run(d, P.DUEL_TIME + 1); assert.ok(ev.some((e) => e.type === 'held')); assert.equal(d.phase, 'held');
    assert.equal(P.create('coop', 0, 0.6).heroes.length, 2);
});
