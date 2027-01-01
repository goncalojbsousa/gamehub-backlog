import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import vm from 'node:vm';
import { join } from 'node:path';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { EDUCATION_GAMES } from '../../src/data/education';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip soi chỗ sai: mô hình 3D loài có thật, tìm chỗ vẽ sai. docs/nghiep-vu/121-chip-soi-cho-sai.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-spot-the-mistake', DIR = 'public/g/chip-spot-the-mistake/', DOC = 'docs/nghiep-vu/121-chip-soi-cho-sai.md', SOURCES = 'docs/nghiep-vu/121b-nguon-soi-cho-sai.md';
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'], CODE = ['index.html', 'game.css', 'core.js', 'models.js', 'view.js', 'game.js'];
type Round = { mode: string; seed: number; list: [string, string[]][]; i: number; found: string[]; slip: number; slips: number; score: number; log: number[] };
type Kept = { met: Record<string, number>; plays: number; best: Record<string, number>; now: Round | null };
type Tap = { kind: 'none' | 'miss' | 'hit'; pts: number; clean: number; done: boolean; card: string };
type Words = { ui: Record<string, string>; tips: [string, string][]; names: Record<string, string>; cards: Record<string, [string, string]> };
type Part = { name: string; pos: Float32Array; col: Float32Array };
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    SPECIES: Record<string, { sci: string; kin: string; wrong: string[] }>; IDS: string[]; CARDS: string[]; SOURCE: Record<string, [string, string]>; SHAPE: Record<string, number[]>; dayOf(ms: number): number;
    plan(m: string, seed: number, met?: object): [string, string[]][]; create(m: string, seed: number, met?: object): Round; top(m: string): number; now(s: Round): [string, string[]] | null; left(s: Round): string[]; tap(s: Round, p: string): Tap;
    ask(s: Round): string | null; next(s: Round): boolean; stars(n: number, m: string): number; read(o: unknown): Kept; species(k: Kept): number; reached(o: unknown): number; label(o: unknown): { level: number; score: number; done: boolean };
};
const M = require('../../' + DIR + 'models.js') as { IDS: string[]; build(id: string, wrong?: string[]): { theme: string; parts: Part[] } };
const X = Object.fromEntries(LANGS.map((l) => { let t: Words | undefined; vm.runInNewContext(read(`${DIR}locales/${l}.js`), { SpotText: (x: Words) => { t = x; } }); return [l, t!]; })) as Record<string, Words>;

test('the game is in the catalogue with its page, cover, papers, migration and home on the biology shelf', () => {
    const g = ownGames.find((x) => x.id === ID)!; assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/chip-spot-the-mistake/index.html'); assert.equal(g.title, X.vi.ui.title);
    for (const f of [...CODE.map((x) => DIR + x), DOC, SOURCES, ...['.png', '.webp', '-320.webp'].map((x) => 'public/g/covers/chip-spot-the-mistake' + x)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/chip-spot-the-mistake.png').size < 110_000); assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MEMORY']); assert.ok(!OWN_GAMES_LOWER_IS_BETTER.has(ID)); assert.ok(EDUCATION_GAMES.biology.includes(ID)); assert.deepEqual(OWN_GAME_PLAY[ID].controls, ['touch', 'mouse', 'arrows']);
    assert.match(read('prisma/migrations/20270130090000_own_game_chip_spot_the_mistake/migration.sql'), new RegExp(`\\('${ID}', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true\\)`));
});

test('every model is real, closed and light; every mistake is a part of its own that disappears when put right', () => {
    assert.deepEqual(M.IDS, C.IDS); assert.ok(C.IDS.length >= 8 && C.IDS.length <= 12); assert.equal(new Set(C.IDS.map((id) => C.SPECIES[id].kin)).size, 8, 'mammal, bird, reptile, amphibian, fish, insect or spider, plant, fungus');
    for (const id of C.IDS) {
        const { sci, wrong } = C.SPECIES[id], right = M.build(id), names = right.parts.map((p) => p.name); assert.match(sci, /^[A-Z][a-z]+ [a-z]+$/); assert.equal(wrong.length, 3);
        for (const w of wrong) { assert.ok(!names.includes(w), `${id}: the right model has ${w}`); const p = M.build(id, [w]).parts.find((q) => q.name === w); assert.ok(p && p.pos.length > 0, `${id}: no part for ${w}`); }
        const all = M.build(id, wrong); assert.deepEqual(wrong.filter((w) => !all.parts.some((p) => p.name === w)), [], `${id}: the three together`);
        for (const m of [right, all]) {
            const n = m.parts.reduce((a, p) => a + p.col.length / 3, 0); assert.ok(n > 700 && n < 4500, `${id}: ${n} triangles`);
            for (const p of m.parts) {
                assert.equal(p.pos.length, p.col.length * 3); assert.ok(p.pos.every(Number.isFinite) && p.col.every((c) => c >= 0 && c <= 1), `${id}/${p.name}`);
                let v = 0; for (let i = 0; i < p.pos.length; i += 9) { const [a, b, c, d, e, f, g, h, j] = p.pos.slice(i, i + 9); v += a * (e * j - f * h) - b * (d * j - f * g) + c * (d * h - e * g); } assert.ok(v > 0, `${id}/${p.name} is inside out`);
            }
        }
    }
    // Đếm được trên mô hình: chân nhện, chân ong, cánh ong. Mỗi chân cùng số tam giác.
    const size = (id: string, w: string[], part: string) => M.build(id, w).parts.find((p) => p.name === part)!.col.length;
    assert.equal(size('spider', [], 'legs') / 8, size('spider', ['legs6'], 'legs6') / 6); assert.equal(size('bee', [], 'legs') / 6, size('bee', ['legs8'], 'legs8') / 8); assert.equal(size('bee', [], 'wings') / 4, size('bee', ['wings2'], 'wings2') / 2);
});

test('rounds: a fixed number of mistakes, new cards first, the same set for everyone each day', () => {
    for (const mode of ['five', 'daily', 'all']) for (let seed = 0; seed < 60; seed++) {
        const p = C.plan(mode, seed, {}); assert.deepEqual(p.map((q) => q[1].length), C.SHAPE[mode]); assert.equal(new Set(p.map((q) => q[0])).size, p.length); for (const [id, w] of p) assert.ok(w.length <= 3 && new Set(w).size === w.length && w.every((x) => C.SPECIES[id].wrong.includes(x)));
    }
    const met: Record<string, number> = {}; for (let r = 0; r < 2; r++) for (const [id, w] of C.plan('five', 7 + r, met)) for (const x of w) met[`${id}-${x}`] = 1; assert.equal(C.species(C.read({ met })), 10, 'two rounds meet all ten');
    const known = Object.fromEntries(C.CARDS.map((c) => [c, 1])); assert.deepEqual(C.plan('daily', 20800, {}), C.plan('daily', 20800, known)); assert.notDeepEqual(C.plan('daily', 20800), C.plan('daily', 20801));
    assert.equal(C.dayOf(Date.UTC(2026, 11, 24, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 24, 17, 0)), 'the day turns at midnight in Vietnam'); assert.equal(C.plan('five', 99, {})[0][0], 'spider', 'the first model ever is an easy one'); assert.equal(C.plan('five', 99, {})[0][1][0], 'wings');
});

/** Plays a round: `slips` wrong taps before each find, or asks for the hint first. */
function play(mode: string, seed: number, slips = 0, hint = false) {
    const s = C.create(mode, seed); do { while (C.left(s).length) { for (let i = 0; i < slips; i++) assert.equal(C.tap(s, 'body').kind, 'miss'); if (hint) C.ask(s); assert.equal(C.tap(s, C.left(s)[0]).kind, 'hit'); } } while (C.next(s)); return s;
}
test('more found and fewer wrong taps score higher; ground and empty air cost nothing; no clock', () => {
    for (const mode of ['five', 'daily', 'all']) { const best = play(mode, 5).score; assert.equal(best, C.top(mode)); let last = best; for (const n of [1, 2]) { const now = play(mode, 5, n).score; assert.ok(now < last); last = now; } assert.ok(play(mode, 5, 0, true).score < best); assert.ok(play(mode, 5, 50).score > 0); }
    assert.equal(C.top('five'), 1250); assert.equal(C.stars(1250, 'five'), 3); assert.equal(C.stars(play('five', 5, 1).score, 'five'), 1); const s = C.create('five', 3), at = JSON.stringify(s); for (const p of ['ground', '']) assert.equal(C.tap(s, p).kind, 'none'); assert.equal(JSON.stringify(s), at); assert.equal(C.next(s), false, 'no skipping');
    assert.doesNotMatch(read(DIR + 'core.js'), /setTimeout|setInterval|performance/);
});

test('the save survives rubbish, keeps the round in hand and says its line', () => {
    for (const x of [null, 1, 'x', [], { now: { mode: 'five', list: 3 } }, { met: { nope: 1 }, best: { five: 1e9 }, now: { mode: 'all', list: [['cat', ['x']]] } }]) { const k = C.read(x); assert.equal(k.now, null); assert.deepEqual(k.met, {}); assert.ok(k.best.five <= C.top('five')); }
    const s = C.create('five', 11); C.tap(s, C.left(s)[0]); C.next(s); C.tap(s, 'body'); const k = C.read(JSON.parse(JSON.stringify({ met: { 'spider-wings': 1 }, plays: 3, now: s }))); assert.deepEqual(k.now!.list, s.list); assert.equal(k.now!.i, 1); assert.deepEqual(C.label(k), { level: 2, score: 150, done: false }); assert.equal(C.label({}).done, true); assert.ok(C.reached(k) > C.reached({})); assert.ok(JSON.stringify(k).length < 4000);
    assert.equal(C.label({ now: C.create('daily', C.dayOf(Date.now()) - 1) }).done, true, 'yesterday is over'); assert.equal(C.read({ now: { ...s, i: 5 } }).now, null);
});

test('twelve languages carry every button, name and card; Chip stays Chip; every card has a source in the paper', () => {
    const paper = read(SOURCES), keys = Object.keys(X.vi.ui);
    for (const l of LANGS) {
        const t = X[l]; assert.deepEqual(Object.keys(t.ui), keys, l); assert.deepEqual(Object.keys(t.names), C.IDS, l); assert.deepEqual(Object.keys(t.cards).sort(), [...C.CARDS].sort(), l); assert.equal(t.tips.length, 3); assert.match(t.ui.title, /Chip/); assert.ok(t.ui.left.includes('{0}'));
        for (const [a, b] of Object.values(t.cards)) assert.ok(a.length > 3 && a.length < 60 && b.length > 15 && b.length < 190, `${l}: ${a}`);
        if (l !== 'vi') for (const k of keys) if (l !== 'en') assert.ok(t.ui[k] !== X.en.ui[k] || ['source', 'pts'].includes(k), `${l}.${k} is still English`);
    }
    for (const c of C.CARDS) { const [name, url] = C.SOURCE[c]; assert.ok(name && /^https:\/\//.test(url) && !/wikipedia|\.pdf$/i.test(url), `${c}: a web page (Chrome shows no PDF in a tab opened from the game frame)`); assert.ok(paper.includes(url) && paper.includes(X.vi.cards[c][1]), `${c}: sentence or source missing in 121b`); }
    for (const id of C.IDS) assert.ok(paper.includes(C.SPECIES[id].sci));
});

test('nothing from outside is loaded, nothing is lucky, and the first load is under 1 MB', () => {
    const js = CODE.map((f) => read(DIR + f)).join('\n'); assert.doesNotMatch(js, /\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|importScripts|@import|getUserMedia/); assert.deepEqual([...js.matchAll(/https?:\/\/[^'"\s)]+/g)].map((m) => m[0]).filter((u) => !u.startsWith('http://www.w3.org/') && !Object.values(C.SOURCE).some((s) => s[1].startsWith(u))), []);
    assert.doesNotMatch(js, /localStorage|taxon3d|\.glb|\.gltf|\.obj\b/i); assert.equal(js.match(/G9K\.roundStart\(/g)!.length, 1); assert.match(js, /if \(inRound\) \{ inRound = false; G9K\.roundEnd\(\); \}/); assert.match(js, /G9K\.load\(\{ progress: C\.reached, show: C\.label, round: \['now'\] \}\)\.then/); assert.match(js, /G9K\.ready\(\)/);
    const first = [...CODE.map((f) => DIR + f), DIR + 'locales/hi.js', ...['g9k.js', 'shell.js', 'shell.css', 'fx.js', 'chip-coach.js', 'chip-kit.js', 'vendor/three-r128.min.js'].map((f) => 'public/g/' + f)].reduce((a, f) => a + gzipSync(readFileSync(f)).length, 0); assert.ok(first < 300_000, `${first} bytes`);
});

test('3D view: the renderer line declares the scene and camera (a // comment there once silently left the game in 2D)', () => {
    const code = readFileSync(join(process.cwd(), 'public/g/chip-spot-the-mistake/view.js'), 'utf8');
    assert.doesNotThrow(() => new Function(code));
    const line = code.split('\n').find((l) => l.includes('new T.WebGLRenderer('))!;
    const live = line.split('//')[0];
    for (const name of ['scene = new T.Scene()', 'eye = new T.PerspectiveCamera', 'group = new T.Group()', 'meshes = {}']) assert.ok(live.includes(name), name);
});
