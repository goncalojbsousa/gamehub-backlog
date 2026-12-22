import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Tuần Tra Tế Bào: ăn virus, cử tế bào T hay NK đi dọn khối tế bào lạ. docs/nghiep-vu/90-cell-patrol.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-cell-patrol', DIR = 'public/g/cell-patrol/', DOC = 'docs/nghiep-vu/90-cell-patrol.md', SOURCES = 'docs/nghiep-vu/90b-cell-patrol-sources.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'game.js'].map((f) => DIR + f);
type Thing = { id: number; x: number; y: number; r: number; kind: string; hp: number };
type Hero = { x: number; y: number; type: string; safe: number };
type State = { W: number; H: number; top: number; boss: number; stage: number; phase: string; score: number; energy: number; gauge: number; mark: number; chain: number; awake: number; splits: number; puffIn: number; virusIn: number; time: number; core: Thing & { of: number }; units: Thing[]; heroes: Hero[]; puffs: object[]; viruses: object[]; crumbs: object[]; shots: object[] };
type Event = { type: string; points?: number };
type Pair = string[];
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    AREA: number; AWAKE: number; GAUGE: number; VIRUS_PAID: number; REACH: number; BOSSES: { id: string; phases: { r: string[]; core: (string | number)[] }[] }[];
    create(mode: string, boss: number, aspect: number): State; step(s: State, dt: number, inputs?: unknown): Event[]; next(s: State): boolean; swap(s: State): boolean; mark(s: State): boolean; meet(s: State, type: string, o: { kind: string }): string; fit(s: State, a: number): void; unit(s: State, ring: number, slot: number, kind: string): Thing; bot(s: State, i: number, skill: number, mem: object): unknown;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: Pair; HELLO: Pair; BOSSES: Record<string, { name: Pair; fact: Pair }>; TEAM: Record<string, { name: Pair; text: Pair }>; TRICKS: Record<string, { name: Pair; who: Pair; text: Pair }>; TIPS: Record<string, Pair>; TRICK: Pair[]; HISTORY: [string, Pair][]; TRUTH: Pair; FINE: Pair };
/** A field with nothing happening by itself, so one rule can be looked at alone. */
const quiet = (mode = 'solo') => { const s = P.create(mode, 0, 0.55); s.puffIn = s.virusIn = 1e9; s.splits = 0; s.units = []; return s; };
const run = (s: State, sec: number, inputs?: unknown) => { const all: Event[] = []; for (let i = 0; i < sec * 60; i++) all.push(...P.step(s, 1 / 60, inputs)); return all; };

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/cell-patrol/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DOC, SOURCES, 'public/g/covers/cell-patrol.png', 'public/g/covers/cell-patrol.webp', 'public/g/covers/cell-patrol-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/cell-patrol.png').size < 90_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'LOGIC']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261222200000_own_game_cell_patrol/migration.sql'), /\('g9k-cell-patrol', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('nothing Game9K does not allow came along from the old pages', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia|mediaDevices|webcam|mediapipe/i, /tailwind|cdn/i, /ethereum|web3|wallet|crypto|\bnft\b|\btoken|affiliate|airdrop/i]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|\bloot\b|lucky|may mắn|quảng cáo|jackpot|angry|Chíp|đừng bỏ lỡ|chỉ còn|nobel|Đã kiểm chứng/iu, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''), /Math\.random/, 'the rules use no chance: everybody meets the same thing');
});

test('gentle words: the illness is named only in the notebook, nobody dies, nothing promises a cure', () => {
    const field = JSON.stringify([X.TITLE, X.HELLO, X.BOSSES, X.TIPS, X.TRICK]) + read(DIR + 'game.js') + read(FILES[0]);
    assert.doesNotMatch(field, /ung thư|\bcancer|khối u|tumou?r/iu, 'only the notebook uses the medical name');
    const all = JSON.stringify(X) + read(DIR + 'game.js');
    assert.doesNotMatch(all, /(?<!\p{L})(tử trận|chết|máu|đau đớn|bệnh nhân|chữa|khỏi bệnh|thuốc)(?!\p{L})|\b(die[sd]?|death|dead|blood|pain|cure[sd]?|treatment|patient)\b/iu);
    assert.match(X.FINE[0], /Game là kiến thức phổ thông, không phải lời khuyên y tế\./); assert.match(X.FINE[1], /not medical advice/);
    assert.match(read(DIR + 'game.js'), /Game là kiến thức phổ thông, không phải lời khuyên y tế\./, 'said on the first page too'); assert.match(X.TRUTH[0], /vẫn trốn được/, 'honest: the body does not always manage');
});

test('one round: one start, one end, and only the one-player mode sends a score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 1); assert.match(js, /G9K\.roundEnd\(solo \? s\.score : undefined\)/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /if \(document\.hidden\) \{ last = 0; return; \}/);
});

test('every lump, trick, helper and year has its words in two languages and its source', () => {
    const src = read(SOURCES); assert.equal(P.BOSSES.length, 5);
    for (const b of P.BOSSES) { assert.ok(X.BOSSES[b.id].name[1] && X.BOSSES[b.id].fact[1], b.id); assert.ok(src.includes(X.BOSSES[b.id].name[0]), b.id); }
    for (const group of [X.TEAM, X.TRICKS]) for (const [id, t] of Object.entries(group)) { assert.ok(t.text[0].length < 230 && t.text[1], id); assert.ok(src.includes(t.name[0].replace(/ \(là bạn\)/, '')), id); }
    for (const [year] of X.HISTORY) assert.ok(src.includes(year), year);
    assert.doesNotMatch(src, /\| Chưa tra \| Trong game/);
});

test('who recognises whom: T cells read the strange card, NK cells notice the missing one, the brake stops T cells', () => {
    const s = quiet(); s.core.kind = 'self'; const is = (type: string, kind: string) => P.meet(s, type, { kind });
    assert.deepEqual(['card', 'hidden', 'brake', 'self'].map((k) => is('t', k)), ['hit', 'miss', 'sleep', 'pass']);
    assert.deepEqual(['card', 'hidden', 'brake', 'self'].map((k) => is('nk', k)), ['miss', 'hit', 'miss', 'pass']);
    s.gauge = P.GAUGE; assert.ok(P.mark(s)); assert.equal(P.mark(s), false, 'one gauge, one use');
    assert.deepEqual(['card', 'hidden', 'brake', 'self'].map((k) => is('nk', k)), ['hit', 'hit', 'hit', 'pass'], 'antibodies help NK cells and never touch a healthy cell'); assert.equal(is('t', 'brake'), 'sleep');
});

test('the right white cell clears a cell, crumbs fall, healthy cells always stay', () => {
    const s = quiet(); s.core.kind = 'self'; P.unit(s, 0, 2, 'card'); P.unit(s, 0, 7, 'self'); s.energy = 30;
    const ev = run(s, 4); assert.ok(ev.some((e) => e.type === 'gone')); assert.deepEqual(s.units.map((u) => u.kind), ['self']); assert.equal(ev.filter((e) => e.type === 'crumb').length + s.crumbs.length <= 3, true); assert.ok(s.score > 0);
});

test('a white cell with nothing to recognise waits instead of being wasted', () => {
    const s = quiet(); s.core.kind = 'hidden'; const ev = run(s, 2); assert.equal(ev.some((e) => e.type === 'send'), false);
    assert.ok(P.swap(s)); assert.ok(run(s, 2).some((e) => e.type === 'core')); assert.equal(P.swap(quiet('coop')), false, 'in a team everyone keeps their own cell');
});

test('eating viruses calls the team, but standing still to eat is not a way to score', () => {
    const s = quiet(); s.core.kind = 'self'; let paid = 0; for (let i = 0; i < P.VIRUS_PAID + 20; i++) { s.energy = 3; const h = s.heroes[0]; s.viruses.push({ id: 9000 + i, x: h.x, y: h.y, base: h.y, dir: 1, age: 0, r: 3 }); const e = P.step(s, 1 / 60).find((q) => q.type === 'virus')!; assert.ok(s.energy >= 8); if (e.points) paid++; }
    assert.equal(paid, P.VIRUS_PAID);
});

test('a sleepy bubble takes one bit of wakefulness, then there is a moment to breathe; at none the round ends', () => {
    const s = quiet(), h = s.heroes[0]; s.core.kind = 'self';
    for (let i = 1; i <= P.AWAKE; i++) { const put = () => s.puffs.push({ id: 1, x: h.x, y: h.y, vx: 0, vy: 0, r: 2 }); put(); const ev = P.step(s, 1 / 60); assert.equal(s.awake, P.AWAKE - i); assert.equal(ev.some((e) => e.type === 'over'), i === P.AWAKE); if (i < P.AWAKE) { put(); run(s, 1); assert.equal(s.awake, P.AWAKE - i, 'no second bubble at once'); s.puffs = []; h.safe = 0; } }
    assert.equal(s.phase, 'over');
});

test('each lump has three tricks and ends in a sweep, never with a healthy cell gone', () => {
    for (let b = 0; b < P.BOSSES.length; b++) {
        const s = P.create('solo', b, 0.55), mem = {}, seen = new Set<number>(); let healthy = 0;
        for (let i = 0; i < 60 * 400 && s.phase === 'play'; i++) { s.awake = P.AWAKE; P.step(s, 1 / 60, [P.bot(s, 0, 0.7, mem)]); seen.add(s.stage); const n = s.units.filter((u) => u.kind === 'self').length; assert.ok(n >= healthy); healthy = n; }
        assert.equal(s.phase, 'sweep', P.BOSSES[b].id); assert.equal(seen.size, 3); assert.ok(s.units.every((u) => u.kind === 'self'));
        run(s, 4); assert.equal(s.phase, 'clear');
    }
});

test('turning the phone keeps the game fair: the field changes shape, not size, and the lump fits', () => {
    const s = P.create('solo', 0, 0.5), x = s.heroes[0].x / s.W; for (const a of [1.7, 0.46, 2.4, 0.9]) { P.fit(s, a); assert.ok(Math.abs(s.W * s.H - P.AREA) < 1); assert.ok(Math.abs(s.heroes[0].x / s.W - x) < 1e-9); assert.ok(s.top < s.H - 14, 'room to dodge'); assert.ok(s.heroes[0].y >= s.top); }
});

test('a machine player finishes, an idle one does not, starting later never earns more, and it is the same every time', () => {
    const play = (boss: number, skill: number | null, aspect = 0.52) => { const s = P.create('solo', boss, aspect), mem = {}; let cleared = 0; for (let i = 0; i < 60 * 900; i++) { P.step(s, 1 / 60, skill === null ? [] : [P.bot(s, 0, skill, mem)]); if (s.phase === 'clear') { cleared++; if (!P.next(s)) break; } else if (s.phase === 'over') break; } return { cleared, score: s.score, phase: s.phase }; };
    const all = play(0, 0.75); assert.equal(all.phase, 'won'); assert.deepEqual(play(0, 0.75), all); assert.equal(play(0, null).cleared, 0); assert.ok(play(3, 0.75).score < all.score); assert.ok(play(0, 0.5, 1.7).cleared >= 3);
});
