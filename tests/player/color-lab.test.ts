import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Phòng màu của Chip: màu, đề, điểm, mã thách, bản lưu, chữ và nguồn. docs/nghiep-vu/133-phong-mau-cua-chip.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-color-lab', DIR = 'public/g/color-lab/', DOC = 'docs/nghiep-vu/133-phong-mau-cua-chip.md', SOURCES = 'docs/nghiep-vu/133b-nguon-phong-mau.md';
const CODES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const FILES = ['index.html', 'game.css', 'core.js', 'art.js', 'game.js', 'notes.js', ...CODES.map((c) => `locales/${c}.js`)].map((f) => DIR + f);
type Mix = number[];
type Part = 'light' | 'ink';
type Pour = { mix: Mix; off: number; match: number; right: boolean; side: number[]; mark?: { tries: number; pts: number } };
type Game = { mode: string; seed: number; rival: number; replay: boolean; list: { part: Part; mix: Mix }[]; i: number; log: Mix[][]; pours: Pour[]; marks: { tries: number; pts: number }[]; sum: number; done: boolean };
type Kept = { best: number; plays: number; words: boolean; met: string[]; seen: number[]; day: { n: number; score: number; over: boolean }; now: unknown; today: unknown };
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    TRIES: number; COUNT: number; NEAR: number; SEEDS: number; SEEN: number; NOTES: string[]; PARTS: Part[]; POOL: Record<Part, Mix[]>; rgb(p: Part, v: Mix): number[]; oklab(c: number[]): number[]; apart(p: Part, a: Mix, b: Mix): number; match(d: number): number;
    targets(seed: number): { part: Part; mix: Mix }[]; dayOf(ms: number): number; points(tries: number, first: number): number; create(mode: string, seed: number, rival?: number, replay?: boolean): Game; target(g: Game): { part: Part; mix: Mix }; closed(g: Game): boolean; pour(g: Game, v: Mix): Pour | null; next(g: Game): boolean;
    code(seed: number, score: number): string; decode(s: unknown): { seed: number; score: number } | null; pack(g: Game): Record<string, unknown>; resume(o: unknown, today?: number): Game | null; clean(o: unknown, today?: number): Kept; reached(o: unknown): number; label(o: unknown): { level?: number; done: boolean };
};
const N = require('../../' + DIR + 'notes.js') as Record<'tips' | 'found', Record<string, { title: string[]; text: string[] }>>;
type Words = { ui: Record<string, string>; tips: string[][]; notes: string[][] };
const words = Object.fromEntries(CODES.map((c) => { let t!: Words; new Function('ColorText', read(`${DIR}locales/${c}.js`))((x: Words) => { t = x; }); return [c, t]; })) as Record<string, Words>;

test('the game is in the catalogue with its files, cover, skills, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/color-lab/index.html'); assert.equal(g.title, words.vi.ui.title);
    for (const f of [...FILES, DIR + 'chip.svg', DOC, SOURCES, 'public/g/covers/color-lab.png', 'public/g/covers/color-lab.webp', 'public/g/covers/color-lab-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/color-lab.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'CREATIVITY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270203090000_own_game_color_lab/migration.sql'), /\('g9k-color-lab', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true\)/);
});

test('the SDK loads first; one language, the fonts and everything else stay under 125 kB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read('public/g/sheet.css').matchAll(/url\(([^)]+)\)/g)].map((m) => '../' + m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', 'locales/hi.js', '../shell.css', '../sheet.css', '../chip-kit.js', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 125_000, `${gz} bytes gzip`);
});

test('no network, no ads, no camera, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/, /getUserMedia/, /localStorage/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /Chíp|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|đừng bỏ lỡ|\bcoins?\b|điểm thi|Đã kiểm chứng/iu, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random/, 'the rules only follow the seed');
});

test('one run is one round with one whole score; colors met before send none', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(g\.sum\)/g)?.length, 1); assert.equal(js.match(/G9K\.ready\(\)/g)?.length, 1); assert.match(js, /if \(g\.replay\) G9K\.roundEnd\(\); else G9K\.roundEnd\(g\.sum\)/);
});

test('lamps add up, inks take away', () => {
    assert.deepEqual(C.rgb('light', [5, 5, 0]), [255, 255, 0]); assert.deepEqual(C.rgb('light', [5, 5, 5]), [255, 255, 255]); assert.deepEqual(C.rgb('light', [0, 0, 0]), [0, 0, 0]);
    assert.deepEqual(C.rgb('ink', [0, 0, 0]), [255, 255, 255]); const [r, g, b] = C.rgb('ink', [2, 0, 2]); assert.ok(g > r + 60 && g > b + 60, 'cyan and yellow ink make green');
    const L = (p: Part, v: Mix) => C.oklab(C.rgb(p, v).map((c) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }))[0];
    for (const v of C.POOL.light) for (let i = 0; i < 3; i++) if (v[i] < 5) { const up = v.slice(); up[i]++; assert.ok(L('light', up) > L('light', v), 'more lamp is brighter'); }
    for (const v of C.POOL.ink) for (let i = 0; i < 3; i++) if (v[i] < 5) { const up = v.slice(); up[i]++; assert.ok(L('ink', up) < L('ink', v), 'more ink is darker'); }
});

test('the distance is the one of W3C CSS Color 4: white is L 1 without hue, and 90 % means right', () => {
    const [L, a, b] = C.oklab([1, 1, 1]); assert.ok(Math.abs(L - 1) < 1e-4 && Math.abs(a) < 1e-4 && Math.abs(b) < 1e-4);
    const red = C.oklab([1, 0, 0]); [0.62796, 0.22486, 0.12585].forEach((x, i) => assert.ok(Math.abs(red[i] - x) < 1e-3, `${red}`)); // oklab() of sRGB red in CSS Color 4
    for (const p of C.PARTS) for (const x of C.POOL[p]) for (const y of C.POOL[p]) { const d = C.apart(p, x, y); assert.equal(C.match(d) >= 90, d <= C.NEAR); }
});

test('eight colors from one seed: easy ones first, four a room, none too dark, none like another', () => {
    for (let s = 0; s < 1500; s++) {
        const t = C.targets(s * 7919); assert.equal(t.length, C.COUNT); assert.deepEqual(t.map((x) => x.part), ['light', 'light', 'light', 'light', 'ink', 'ink', 'ink', 'ink']);
        for (const k of [0, 4]) { assert.equal(t[k].mix.filter(Boolean).length, 1); assert.equal(t[k + 1].mix.filter(Boolean).length, 2); }
        for (const p of C.PARTS) { const m = t.filter((x) => x.part === p); for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) assert.ok(C.apart(p, m[i].mix, m[j].mix) > 0.15); }
    }
    assert.deepEqual(C.targets(20811), C.targets(20811)); assert.notDeepEqual(C.targets(20811), C.targets(20812)); assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17)));
});

test('points: whole numbers, at most 100 a color, fewer mixes and a closer first mix are worth more', () => {
    assert.equal(C.points(1, 0), 100); assert.equal(C.points(0, 0.9), 0); for (let n = 1; n < 6; n++) { assert.ok(C.points(n, 0.2) > C.points(n + 1, 0.2)); assert.ok(C.points(n, 0.1) > C.points(n, 0.3)); assert.ok(Number.isInteger(C.points(n, 0.123))); }
    const g = C.create('free', 5); while (!g.done) { C.pour(g, C.target(g).mix); assert.ok(C.closed(g)); assert.equal(C.pour(g, [1, 1, 1]), null); C.next(g); } assert.equal(g.sum, 800); assert.equal(C.pour(g, [1, 1, 1]), null);
    const h = C.create('free', 5); let n = 0; while (!C.closed(h)) { C.pour(h, [0, 0, 0]); n++; } assert.equal(n, C.TRIES); assert.equal(h.marks[0].tries, 0); assert.ok(h.marks[0].pts <= 40);
});

test('someone who cannot tell the colors apart finishes with the words alone', () => {
    const tries: number[] = [];
    for (let s = 0; s < 200; s++) {
        const g = C.create('free', s * 101); while (!g.done) {
            const T = C.target(g).mix, lo = T.map((n) => n >> 1 << 1), hi = lo.map((n) => n + 1); let v = lo.slice(); if (!v.some(Boolean)) v = hi.slice(); // "a little / some / a lot"
            while (!C.closed(g)) { const p = C.pour(g, v)!; v = v.map((n, i) => { if (p.side[i] < 0) lo[i] = n + 1; else if (p.side[i] > 0) hi[i] = n - 1; else lo[i] = hi[i] = n; return Math.floor((lo[i] + hi[i]) / 2); }); }
            tries.push(g.marks[g.i].tries); C.next(g);
        }
    }
    assert.ok(tries.every((n) => n >= 1 && n <= 3), `${Math.max(...tries)}`);
});

test('a code carries the colors and the score, one wrong letter is caught, and no name fits in it', () => {
    for (const [s, p] of [[0, 0], [2027, 640], [C.SEEDS - 1, 800], [123456, 799]]) { const k = C.code(s, p); assert.match(k, /^[2-9A-HJ-NP-Z]{8}$/); assert.deepEqual(C.decode(k), { seed: s, score: p }); assert.deepEqual(C.decode(' ' + k.toLowerCase().slice(0, 4) + '-' + k.slice(4)), { seed: s, score: p }); }
    let slipped = 0, all = 0; const k = C.code(2027, 640), abc = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; for (let i = 0; i < 8; i++) for (const a of abc) if (a !== k[i]) { all++; if (C.decode(k.slice(0, i) + a + k.slice(i + 1))) slipped++; }
    assert.ok(slipped / all < 0.08, `${slipped}/${all}`); for (const bad of [null, '', 'ABC', 'OOOOOOOO', 7]) assert.equal(C.decode(bad), null);
});

test('a save opens where it was, is played again to be checked, and is small', () => {
    const g = C.create('code', 77, 512, true); C.pour(g, [1, 2, 3]); C.pour(g, C.target(g).mix); C.next(g); C.pour(g, [4, 0, 1]);
    assert.deepEqual(C.resume(JSON.parse(JSON.stringify(C.pack(g)))), g); const p = C.pack(g);
    for (const bad of [null, 7, {}, { ...p, mode: 'x' }, { ...p, seed: -1 }, { ...p, seed: C.SEEDS }, { ...p, log: 'x' }, { ...p, log: [[[1, 2, 3]]] }, { ...p, pours: [[9, 0, 0]] }, { ...p, pours: [[1, 1]] }]) assert.equal(C.resume(bad), null, JSON.stringify(bad));
    assert.equal(C.resume(C.pack(C.create('day', 5)), 6), null, 'yesterday’s colors are closed');
    const k = C.clean({ best: 9999, plays: 3, words: true, met: ['prism-spread', 'nope'], seen: [1, 'x', 77], day: { n: 4, score: 300, over: true }, now: p, today: C.pack(C.create('day', 9)) }, 9);
    assert.equal(k.best, 800); assert.deepEqual(k.met, ['prism-spread']); assert.deepEqual(k.seen, [1, 77]); assert.deepEqual(k.day, { n: 9, score: 0, over: false }); assert.ok(k.now && k.today); assert.equal(C.clean({ now: C.pack(C.create('day', 9)) }, 9).now, null); assert.deepEqual(C.label(k), { level: 2, done: false }); assert.equal(C.label(null).done, true); assert.equal(C.reached(k), 31);
    const full = C.create('free', 8); while (full.i < 7) { while (!C.closed(full)) C.pour(full, [0, 0, 0]); C.next(full); } assert.ok(JSON.stringify(C.clean({ now: C.pack(full), seen: Array.from({ length: 99 }, (_, i) => 3e7 + i) }, 1)).length < 3000);
});

test('twelve languages: the same keys and slots, Chip written Chip, no English left behind', () => {
    const slots = (s: string) => (s.match(/\{\d\}/g) ?? []).sort().join();
    assert.deepEqual(readdirSync(DIR + 'locales').sort(), CODES.map((c) => c + '.js').sort());
    for (const c of CODES) {
        const t = words[c]; assert.deepEqual(Object.keys(t.ui), Object.keys(words.vi.ui), c); assert.equal(t.tips.length, 3); assert.equal(t.notes.length, C.NOTES.length);
        for (const [k, s] of Object.entries(t.ui)) { assert.ok(s.trim(), `${c} ${k}`); assert.equal(slots(s), slots(words.vi.ui[k]), `${c} ${k}`); if (c !== 'en' && s.length > 12) assert.notEqual(s, words.en.ui[k], `${c} ${k}`); }
        assert.match(t.ui.title, /Chip/); assert.match(t.ui.line, /game9k\.com\/play\/g9k-color-lab/);
    }
    assert.match(words.vi.ui.words, /chữ/); assert.doesNotMatch(Object.values(words.vi.ui).join(), /sơn/i, 'ink, not paint');
});

test('the notebook: every page has a source that was read, and the game says its ink is a simple model', () => {
    const rows = read(SOURCES).split('\n'); assert.deepEqual(Object.keys(N.found), C.NOTES);
    for (const [id, n] of [...Object.entries(N.tips), ...Object.entries(N.found)]) for (const i of [0, 1]) { assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); assert.ok(n.title[i].length <= 80 && n.text[i].length > 20 && n.text[i].length <= 500, id); }
    for (const id of C.NOTES) { const row = rows.find((r) => r.startsWith('| `' + id + '`')); assert.ok(row, id); assert.match(row!, /\]\(https:\/\//, id); assert.match(row!, /\| Đọc \|/, id); assert.doesNotMatch(row!, /wikipedia/i); }
    assert.match(N.found['ink-takes-away'].text[0], /mô hình đơn giản/);
});
