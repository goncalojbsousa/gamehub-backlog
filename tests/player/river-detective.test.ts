import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Thám Tử Qua Sông: câu đố qua sông, bộ giải và mã thách bạn. docs/nghiep-vu/92-river-detective.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-river-detective', DIR = 'public/g/river-detective/', DOC = 'docs/nghiep-vu/92-river-detective.md', SOURCES = 'docs/nghiep-vu/92b-river-detective-sources.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'game.js'].map((f) => DIR + f), FACES = ['chip', 'father', 'mother', 'sister', 'brother'].map((f) => DIR + f + '.svg');
type Puzzle = { kind: 'kg' | 'guard' | 'lamp'; cap: number; who: { a: string; v: number }[]; clash?: number[][] };
type State = { p: Puzzle; far: number; side: number; aboard: number; cost: number; trips: number; hints: number; best: number; bestTrips: number; done: boolean; log: unknown[] };
type Ref = { type: string; n: number };
type Answer = { cost: number; path: number[]; seen: number; layers: number[] } | null;
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    SEATS: number; FREE: number; KG: Record<string, [number, number]>; CLASH: string[][]; LEVELS: Record<'kg' | 'guard' | 'lamp', Puzzle[]>;
    solve(p: Puzzle, far?: number, side?: number): Answer; create(p: Puzzle): State; toggle(s: State, i: number): boolean; row(s: State): { why: string; pair?: number[] } | null; undo(s: State): boolean; restart(s: State): void; hint(s: State): number; stars(s: State): number; points(s: State): number;
    make(seed: number): Puzzle; dayOf(ms: number): number; encode(r: Ref, result?: number): string; decode(t: string): { ref: Ref; result: number } | null; puzzle(r: Ref): Puzzle | null; weigh(cap: number, list: string): Puzzle; guard(cap: number, list: string): Puzzle; lamp(list: string): Puzzle;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; NAMES: Record<string, string[]>; CASES: Record<'kg' | 'guard' | 'lamp', string[][]>; BOOK_PAGES: { pic: string[]; text: string[] }[]; MACHINE: { text: string[]; name: string[] } };
const A = require('../../' + DIR + 'art.js') as { WHO: Record<string, () => string>; svg(id: string): string };
const every = [...P.LEVELS.kg, ...P.LEVELS.guard, ...P.LEVELS.lamp];
const send = (s: State, mask: number) => { s.p.who.forEach((_, i) => { if (mask >> i & 1) assert.ok(P.toggle(s, i)); }); return P.row(s); };
const finish = (s: State) => { for (const m of P.solve(s.p, s.far, s.side)!.path) assert.equal(send(s, m), null); };

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/river-detective/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, ...FACES, DOC, SOURCES, 'public/g/covers/river-detective.png', 'public/g/covers/river-detective.webp', 'public/g/covers/river-detective-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/river-detective.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false, 'points, not trips, are sent: higher is better');
    assert.match(read('prisma/migrations/20261223030000_own_game_river_detective/migration.sql'), /\('g9k-river-detective', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f).concat(FACES).reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('every level is a case with its own name in two languages, and Chip carries a magnifying glass', () => {
    const names = (['kg', 'guard', 'lamp'] as const).flatMap((k) => { assert.equal(X.CASES[k].length, P.LEVELS[k].length); return X.CASES[k]; });
    for (const i of [0, 1]) assert.equal(new Set(names.map((n) => n[i])).size, 28);
    assert.ok(A.svg('chip').includes('#D8F2FF'));
});

test('no network, no ads, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bmonks?\b|nhà sư|quỷ|demon|missionar|truyền giáo|cannibal|\bghosts?\b|(?<![\p{L}])ma(?![\p{L}])|(?<![\p{L}])giết|\bkill|zombie|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|chỉ còn|nobel|tội phạm|cảnh sát|nạn nhân|phá án|bắt giữ|police|\bcrim|victim|suspect|nghi phạm|Lẽ Sống|Đã kiểm chứng/iu, f);
    }
});

test('one puzzle opened is one round, closed once, with points only when everybody is across', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(pts\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1); assert.match(js, /G9K\.ready\(\)/);
});

test('28 levels, all solvable, getting longer, with everybody drawn and named', () => {
    assert.deepEqual([P.LEVELS.kg.length, P.LEVELS.guard.length, P.LEVELS.lamp.length], [12, 8, 8]);
    assert.deepEqual(P.LEVELS.kg.map((p) => P.solve(p)!.cost), [3, 5, 7, 9, 5, 7, 7, 9, 11, 9, 13, 17]);
    assert.deepEqual(P.LEVELS.guard.map((p) => P.solve(p)!.cost), [3, 7, 7, 5, 7, 9, 7, 13]);
    assert.deepEqual(P.LEVELS.lamp.map((p) => P.solve(p)!.cost), [8, 16, 18, 20, 22, 24, 36, 28]);
    for (const p of every) { assert.ok(p.who.length <= 6); for (const w of p.who) { assert.ok(X.NAMES[w.a]?.[0] && X.NAMES[w.a][1], w.a); assert.ok(A.svg(w.a).length > 300, w.a); } }
    for (const p of P.LEVELS.kg) assert.ok(p.who.slice(-P.SEATS - 1).length <= P.SEATS || p.who.slice(-P.SEATS - 1).reduce((n, w) => n + w.v, 0) > p.cap, 'nobody light enough is left without a seat');
});

/** A second solver written another way, level by level over plain sets, to check the first. */
function slowBest(p: Puzzle): number {
    const all = (1 << p.who.length) - 1, bad = (m: number) => (p.clash ?? []).some(([a, b]) => m >> a & 1 && m >> b & 1);
    let edge = new Set([0]); const seen = new Set([0]);
    for (let n = 1; n < 40; n++) {
        const next = new Set<number>();
        for (const at of edge) { const far = at >> 1, side = at & 1, here = side ? far : all ^ far; for (let g = here; ; g = (g - 1) & here) { const w = p.who.reduce((t, x, i) => t + (g >> i & 1 ? (p.kind === 'kg' ? x.v : 1) : 0), 0); if ((g || p.kind === 'guard') && w <= p.cap && !(p.kind === 'guard' && bad(here ^ g))) { const to = (far ^ g) * 2 + 1 - side; if (to === all * 2 + 1) return n; if (!seen.has(to)) { seen.add(to); next.add(to); } } if (!g) break; } }
        edge = next;
    }
    return -1;
}
test('the solver agrees with a second one, with the classics, and with the pairing rule on the bridge', () => {
    for (const p of [...P.LEVELS.kg, ...P.LEVELS.guard]) assert.equal(P.solve(p)!.cost, slowBest(p));
    assert.equal(P.solve(P.guard(1, 'wolf goat cabbage'))!.cost, 7);
    assert.equal(P.solve(P.weigh(80, 'a:80 b:50 c:40 d:30 e:20'))!.cost, 9, 'the puzzle in the owner’s picture');
    for (const p of P.LEVELS.lamp) { // known best plan: the two slowest go together, or the fastest takes them one by one
        const v = p.who.map((w) => w.v).sort((a, b) => a - b); let t = 0; while (v.length > 3) { const n = v.length; t += Math.min(v[0] + 2 * v[1] + v[n - 1], 2 * v[0] + v[n - 2] + v[n - 1]); v.length = n - 2; } t += v.length === 3 ? v[0] + v[1] + v[2] : v[1]; assert.equal(P.solve(p)!.cost, t);
    }
    assert.equal(P.solve(P.weigh(50, 'a:80 b:50')), null, 'no way across is said, not guessed');
});

test('the boat needs somebody, keeps its limit, and leaves no scared pair behind', () => {
    const s = P.create(P.LEVELS.kg[3]); assert.equal(P.row(s)!.why, 'empty'); assert.equal(send(s, 0b0011)!.why, 'heavy'); assert.equal(s.trips, 0); assert.ok(P.undo(s)); assert.equal(send(s, 0b1100), null); assert.equal(P.toggle(s, 0), false, 'still on the near bank');
    const g = P.create(P.LEVELS.guard[1]); assert.deepEqual(P.row(g), { why: 'clash', pair: [0, 1] }); assert.equal(g.trips, 0); assert.ok(P.toggle(g, 1)); assert.equal(P.toggle(g, 2), false, 'one place'); assert.equal(P.row(g), null); assert.equal(P.row(g), null, 'Chip may row alone');
    const l = P.create(P.LEVELS.lamp[1]); assert.equal(send(l, 0b1001), null); assert.equal(l.cost, 9, 'the slower one sets the pace');
});

test('undo and restart bring everything back', () => {
    const s = P.create(P.LEVELS.kg[5]), [a] = P.solve(s.p)!.path; send(s, a); assert.equal(s.trips, 1); P.undo(s); assert.deepEqual([s.trips, s.cost, s.far, s.side], [0, 0, 0, 0]); send(s, a); P.restart(s); assert.deepEqual([s.trips, s.far, s.log.length], [0, 0, 0]); finish(s); assert.ok(s.done); assert.equal(P.undo(s), false);
});

test('fewer trips give more points and more stars; a hint costs a little and always leads home', () => {
    for (const p of every) { const s = P.create(p); finish(s); assert.equal(P.stars(s), 3); assert.equal(P.points(s), s.bestTrips * 100); let last = P.points(s); for (let i = 0; i < 4; i++) { s.cost += 2; assert.ok(P.points(s) < last || last === 10); last = P.points(s); } assert.ok(P.stars(s) < 3); assert.ok(Number.isInteger(last)); }
    const h = P.create(P.LEVELS.kg[7]); send(h, 0b10000); for (let i = 0; i < 40 && !h.done; i++) assert.equal(send(h, P.hint(h)), null); assert.ok(h.done); assert.ok(P.stars(h) < 3);
});

test('every day has a puzzle that can be solved, the same for everybody, and it changes at midnight in Vietnam', () => {
    let changed = 0;
    for (let d = 20800; d < 20800 + 3650; d++) { const p = P.make(d), c = P.solve(p)!.cost; assert.ok(c >= 7 && c <= 13, `${d}: ${c}`); for (const w of p.who) assert.ok(w.v >= P.KG[w.a][0] && w.v <= P.KG[w.a][1], w.a + w.v); if (JSON.stringify(p) !== JSON.stringify(P.make(d + 1))) changed++; }
    assert.ok(changed > 3600); assert.deepEqual(P.make(20810), P.make(20810));
    assert.equal(P.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, P.dayOf(Date.UTC(2026, 11, 23, 17, 0)));
});

test('a code carries the puzzle and the friend’s result, and a wrong letter is noticed', () => {
    for (const [type, n] of [['kg', 11], ['guard', 0], ['lamp', 7], ['day', 20811], ['free', P.FREE - 1]] as const) { const c = P.encode({ type, n }, 13); assert.match(c, /^[2-9A-Z]{7}$/); assert.deepEqual(P.decode(c.slice(0, 3).toLowerCase() + ' ' + c.slice(3)), { ref: { type, n }, result: 13 }); for (let i = 0; i < 7; i++) { const w = c.slice(0, i) + (c[i] === 'A' ? 'B' : 'A') + c.slice(i + 1); assert.equal(P.decode(w), null, `${c} ${w}`); } }
    for (const t of ['', 'ABC', '0000000', null as unknown as string]) assert.equal(P.decode(t), null);
});

test('what the notebook says has its source and its years', () => {
    const src = read(SOURCES); for (const y of ['804', '1945', '1959', '1981']) { assert.ok(src.includes(y), y); assert.ok((JSON.stringify(X.BOOK_PAGES) + JSON.stringify(X.MACHINE)).includes(y), y); }
    for (const a of Object.keys(P.KG)) assert.ok(src.includes(X.NAMES[a][0]), a);
});
