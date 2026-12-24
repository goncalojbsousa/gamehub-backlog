import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { findWiki } from '../../src/lib/wiki/pages';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip tập gọi tên gia phả 18 đời: tên từng đời, câu hỏi, điểm, bản lưu và 12 ngôn ngữ. docs/nghiep-vu/119-chip-family-tree-18.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-family-tree-18', DIR = 'public/g/chip-family-tree-18/';
const FILES = ['index.html', 'game.css', 'generations.js', 'notes.js', 'core.js', 'text.js', 'art.js', 'game.js'].map((f) => DIR + f);
type Gen = { n: number; hv: string; han: string; day?: string[]; north?: string; south?: string; say: string[] };
type Q = { kind: string; at: number; form: string; name: string; options?: number[]; names?: string[] };
type Game = { q: Q | null; list: Q[]; over: boolean; score: number; lamps: number; lit: number[]; done: number; total: number; slips: number; streak: number };
type Kept = { v: number; stars: number[]; best: number; plays: number; met: number[] };
const require = createRequire(import.meta.url);
const D = require('../../' + DIR + 'generations.js') as { GENS: Gen[]; of(n: number): Gen; id(n: number): string };
const C = require('../../' + DIR + 'core.js') as {
    LAMPS: number; TREE: number; TOP: number; STAGES: Array<{ lo: number; hi: number; list: Array<[string, number, string]> }>;
    create(ref: { mode: string; n?: number }, seed?: number): Game; answer(g: Game, n: number): { ok: boolean; at: number; points: number; again: boolean; side: number } | null; next(g: Game): string; stars(g: Game): number;
    clean(o: unknown): Kept; reached(o: unknown): number; stageOf(k: Kept): number; open(k: Kept, i: number): boolean; label(o: unknown): { level: number; score: number; done: boolean }; restart(k: Kept): Kept;
};
const X = require('../../' + DIR + 'text.js') as { CODES: string[]; TEXT: Record<string, string[]>; make(code: string): (key: string, v?: unknown) => string };
const N = require('../../' + DIR + 'notes.js') as Record<'tips' | 'found', Record<string, { title: string[]; text: string[] }>>;
const right = (g: Game) => C.answer(g, g.q!.at)!;
const wrong = (g: Game) => C.answer(g, g.q!.at > 0 ? g.q!.at - 1 || -1 : g.q!.at + 1 || 1)!;

test('the game is in the catalogue with the name the owner gave it, its files, cover, skill and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.equal(g.title, 'Chip tập gọi tên gia phả 18 đời'); assert.equal(X.TEXT.title[0], g.title);
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/chip-family-tree-18/index.html');
    for (const f of [...FILES, DIR + 'chip.svg', 'docs/nghiep-vu/119-chip-family-tree-18.md', 'public/g/covers/chip-family-tree-18.webp', 'public/g/covers/chip-family-tree-18-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/chip-family-tree-18.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['MEMORY', 'LOGIC']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270129090000_own_game_chip_family_tree_18/migration.sql'), /\('g9k-chip-family-tree-18', 'SHELF', 'ALL', 'MEMORY', 'LOGIC', 'DESC', true\)/);
});

test('the SDK loads first, everything is far under 1 MB, and nothing reaches the network', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js');
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', '../chip-kit.js', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 190_000, `${gz} bytes gzip`);
    for (const f of FILES) for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /setInterval/, /localStorage/, /document\.cookie/]) assert.doesNotMatch(read(f), banned, `${f} has ${banned}`);
    for (const f of FILES) assert.doesNotMatch(read(f).replaceAll('http://www.w3.org/2000/svg', ''), /(?:https?:|wss?:)\/\//i, f);
});

test('nobody is asked for a name, no worship, no pressure, no luck', () => {
    for (const f of FILES) {
        assert.doesNotMatch(read(f), /<input|<textarea|contenteditable|prompt\(/i, `${f}: nothing to type`);
        assert.doesNotMatch(read(f), /thờ|cúng|bàn thờ|thắp hương|giỗ|Lễ |Chúa|Kinh Thánh|worship|\baltar|Chíp|may mắn|\blucky\b|vòng quay|hộp quà|quảng cáo|nhanh lên|hurry|hết giờ|time is up|đừng bỏ lỡ/iu, f);
    }
    assert.match(X.TEXT.both[0], /họ nội lẫn họ ngoại/); assert.match(X.TEXT.both[1], /mother’s side and a father’s side/);
    assert.match(read(DIR + 'game.js'), /say\('both'\)/, 'said on the first screen');
});

test('nineteen steps in order, with the readings and regional words that are often got wrong', () => {
    assert.deepEqual(D.GENS.map((g) => g.n), Array.from({ length: 19 }, (_, i) => 9 - i));
    const name = (n: number) => `${D.of(n).hv} ${D.of(n).han}`;
    assert.deepEqual([9, 8, 7, 6, 5, 4, 3].map(name), ['tị tổ 鼻祖', 'viễn tổ 遠祖', 'thái tổ 太祖', 'liệt tổ 烈祖', 'thiên tổ 天祖', 'cao tổ 高祖', 'tằng tổ 曾祖']);
    assert.deepEqual([-1, -2, -3, -4, -5, -6, -7, -8, -9].map(name), ['tử 子', 'tôn 孫', 'tằng tôn 曾孫', 'huyền tôn 玄孫', 'lai tôn 來孫', 'côn tôn 晜孫', 'nhưng tôn 仍孫', 'vân tôn 雲孫', 'nhĩ tôn 耳孫']);
    // "Ông cố" is the great-grandparent, never the cao tổ.
    assert.deepEqual([D.of(3).north, D.of(3).south, D.of(4).north, D.of(4).south], ['cụ', 'ông cố, bà cố', 'kị', 'ông sơ, bà sơ']);
    for (const f of FILES) assert.doesNotMatch(read(f), /tỷ tổ|tỉ tổ/i, f);
    assert.match(D.of(-4).say[0], /có nơi và có sách gọi là chít/);
});

test('every question has one right answer that the family tree itself gives', () => {
    const from: Record<string, number> = { up1: 1, up2: 2, down1: -1, down2: -2 }, forms = (n: number) => { const g = D.of(n); return [g.hv, g.han, (g.day ?? []).join(', '), g.north, g.south]; };
    const check = (q: Q) => {
        const at = JSON.stringify(q);
        assert.ok(q.at !== 0 && Math.abs(q.at) <= 9 && q.name, at);
        if (q.kind === 'place') return assert.ok(forms(q.at).includes(q.name), at);
        assert.ok(forms(q.kind === 'mirror' ? -q.at : q.at - from[q.kind]).includes(q.name), at);
        assert.equal(q.options!.length, 4, at); assert.equal(new Set(q.names).size, 4, at); assert.equal(q.options!.filter((n) => n === q.at).length, 1, at);
        assert.ok(!(q.names!.includes('chút') && q.names!.includes('chít')), `${at}: books differ on these two`);
    };
    for (let seed = 1; seed <= 60; seed++) {
        C.STAGES.forEach((s, n) => { for (const q of C.create({ mode: 'stage', n }, seed).list) { check(q); if (q.kind === 'place') assert.ok(q.at >= s.lo && q.at <= s.hi); } });
        const g = C.create({ mode: 'climb' }, seed * 7919);
        while (!g.over) { check(g.q!); assert.ok(!g.lit.includes(g.q!.at), 'the answer does not hang on the tree yet'); right(g); C.next(g); }
        assert.equal(g.done, C.TOP);
    }
    assert.deepEqual(new Set(C.STAGES[5].list.map((x) => x[1])).size, 18, 'the last stage asks all eighteen');
});

test('a stage: the first slip may be tried again for fewer points, the second shows the place; three stars without a slip', () => {
    const g = C.create({ mode: 'stage', n: 0 }, 3); let last = 0;
    for (let i = 0; i < 7; i++) { const r = right(g); assert.ok(r.ok && r.points >= last && r.points <= 200); last = r.points; assert.equal(C.answer(g, 1), null, 'one answer a question'); C.next(g); }
    assert.equal(C.stars(g), 3);
    const slip = wrong(g); assert.deepEqual([slip.ok, slip.again, slip.points], [false, true, 0]); assert.equal(C.next(g), ''); assert.equal(g.done, 7, 'no way on without an answer');
    assert.equal(right(g).points, 40); C.next(g); assert.ok(g.over); assert.equal(C.stars(g), 2); assert.ok(Number.isInteger(g.score));
    const h = C.create({ mode: 'stage', n: 2 }, 5), first = wrong(h); assert.equal(first.side, 1, 'below the right place: go higher'); const told = wrong(h); assert.equal(told.again, false); assert.ok(h.lit.includes(told.at), 'its lamp lights up all the same');
});

test('a climb: three lamps, a new tree after six, and it ends at the top', () => {
    const g = C.create({ mode: 'climb' }, 9); let trees = 0; while (!g.over) { right(g); if (C.next(g) === 'fresh') { trees++; assert.deepEqual(g.lit, []); } } assert.equal(trees, C.TOP / C.TREE - 1); assert.equal(g.lamps, C.LAMPS); assert.equal(g.score, 9300);
    const h = C.create({ mode: 'climb' }, 9); while (!h.over) { wrong(h); C.next(h); } assert.equal(h.done, C.LAMPS); assert.equal(h.score, 0);
});

test('one round is opened once and closed once, with a whole score, and leaving sends none', () => {
    const js = read(DIR + 'game.js');
    for (const [call, times] of [[/G9K\.roundStart\(\)/g, 1], [/G9K\.roundEnd\(g\.score\)/g, 1], [/G9K\.roundEnd\(\)/g, 1], [/G9K\.ready\(\)/g, 1]] as const) assert.equal(js.match(call)?.length, times, String(call));
    assert.match(js, /G9K\.load\(\{ progress: C\.reached, show: C\.label \}\)/);
});

test('the save holds stages, record and names met, and nothing foreign; starting over keeps the last two', () => {
    const k = C.clean({ stars: [3, 9, -1, 'x'], best: 4260.7, plays: 3, met: [4, 4, 0, 99, -4], name: 'Lan' });
    assert.deepEqual(k, { v: 1, stars: [3, 3, 0, 0, 0, 0], best: 4260, plays: 3, met: [4, -4] });
    assert.equal(C.stageOf(k), 2); assert.ok(C.open(k, 2) && !C.open(k, 3)); assert.equal(C.reached(k), 602); assert.deepEqual(C.label(k), { level: 3, score: 4260, done: false });
    const f = C.restart(k); assert.deepEqual([C.reached(f), f.best, f.met.length], [2, 4260, 2]);
    for (const bad of [null, 'x', 5, [], { stars: null, met: {} }]) assert.equal(C.reached(bad), 0);
});

test('all twelve languages say everything; the slots stay; Chip keeps its name', () => {
    assert.deepEqual(X.CODES, ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']);
    const js = read(DIR + 'game.js'), slots = (s: string) => (s.match(/\{[nx]\}/g) ?? []).sort().join();
    for (const [key, row] of Object.entries(X.TEXT)) {
        assert.equal(row.length, 12, key);
        row.forEach((s, i) => { assert.ok(s.trim(), `${key} ${X.CODES[i]}`); assert.equal(slots(s), slots(row[0]), `${key} ${X.CODES[i]}`); if (/\bChip\b/.test(row[0])) assert.match(s, /Chip/, `${key} ${X.CODES[i]}`); });
        // Words left in Vietnamese by mistake: short ones may be the same in two languages.
        for (let i = 1; i < 12; i++) if (row[0].length > 9) assert.notEqual(row[i], row[0], `${key} ${X.CODES[i]}`);
    }
    for (const [, key] of js.matchAll(/say\('([a-zA-Z0-9]+)'/g)) if (key !== 's') assert.ok(X.TEXT[key], `say('${key}')`);
    for (const key of ['hUp', 'hDown', 'hSide', 'hWalk']) X.TEXT[key].forEach((s) => assert.match(s, /[?？؟]/, 'Chip asks, never tells'));
    assert.equal(X.make('ja')('stage', 3), 'ステージ 3'); assert.equal(X.make('xx')('next'), 'Tiếp');
    assert.deepEqual(X.TEXT.title, JSON.parse(read('tools/i18n/batches/chip-family-tree-18.json'))[`owngame.${ID}.title`], 'the same name in the game and on the site');
});

test('the notebook has a page for each of the eighteen and four tips', () => {
    assert.deepEqual(Object.keys(N.found), D.GENS.filter((g) => g.n).map((g) => D.id(g.n))); assert.equal(Object.keys(N.tips).length, 4);
    for (const n of [...Object.values(N.tips), ...Object.values(N.found)]) for (const i of [0, 1]) { assert.ok(n.title[i].length <= 80, n.title[i]); assert.ok(n.text[i].length > 20 && n.text[i].length <= 500, n.title[i]); }
});

test('the tables of the wiki page are the names of the game, all eighteen, in both languages', () => {
    const { vi, en } = findWiki('world', 'eighteen-generations')!.text, rows = (body: string) => body.split('\n').filter((l) => /^\| [+−]\d \|/.test(l)).map((l) => l.slice(1, -1).split('|').map((c) => c.trim()));
    const [a, b] = [rows(vi.body), rows(en!.body)], gens = D.GENS.filter((g) => g.n); assert.deepEqual([a.length, b.length], [18, 18]);
    gens.forEach((g, i) => {
        const step = `${g.n > 0 ? '+' : '−'}${Math.abs(g.n)}`, day = (g.day ?? []).join(', ');
        assert.deepEqual(a[i].slice(0, 3), [step, day, g.hv]); assert.deepEqual([b[i][0], b[i][2]], [step, day]);
        for (const c of g.han) assert.ok(a[i][3].includes(c) && b[i][3].includes(c), `${step} ${c}`);
    });
    assert.deepEqual([3, 4, 5, 9, -1, -4, -5].map((n) => b[gens.findIndex((g) => g.n === n)][1]), ['great-grandparent', 'great-great-grandparent', '3 × great-grandparent', '7 × great-grandparent', 'child', 'great-great-grandchild', '3 × great-grandchild']);
    for (const n of [3, 4]) for (const word of [D.of(n).north!, D.of(n).south!]) assert.ok(vi.body.includes(`| ${word}`) && en!.body.includes(`| ${word}`), word);
    assert.doesNotMatch(read('src/data/wiki/world/eighteen-generations.ts'), /^\| [+−]\d/m, 'no name typed into the tables by hand');
});
