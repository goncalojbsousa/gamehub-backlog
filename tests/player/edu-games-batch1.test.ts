import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { EDUCATION_GAMES } from '../../src/data/education';

// Chip Chia Phần và Chip Đoán Con Gì. docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md
const read = (f: string) => readFileSync(f, 'utf8'), require = createRequire(import.meta.url), DOC = 'docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md', SOURCES = 'docs/nghiep-vu/99b-nguon-doan-con-gi.md';
const GAMES = [{ id: 'g9k-fair-slice', dir: 'fair-slice', skills: ['MATH', 'REFLEX'], subject: 'math' }, { id: 'g9k-animal-guess', dir: 'animal-guess', skills: ['LOGIC', 'MEMORY'], subject: 'biology' }] as const;
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'game.js'];
type Cut = { x: number; y: number; a: number };
type Task = { food: string; turn: number; cuts: number; n?: number; num?: number; den?: number; as?: string };
type Piece = { pts: number[][]; part: number };
const S = require('../../public/g/fair-slice/core.js') as {
    FOODS: Record<string, { pts: number[][]; convex?: boolean }>; CUTS: number; area(p: number[][]): number; pieces(f: string, c: Cut[]): Piece[]; round(seed: number): Task[]; dayOf(ms: number): number; target(t: Task): number;
    crosses(f: string, c: Cut): boolean; judge(t: Task, c: Cut[]): { off: number; wrong?: boolean; count?: number; part?: number }; points(off: number): number; grade(off: number): string; random(seed: number): () => number;
};
const ST = require('../../public/g/fair-slice/text.js') as { TITLE: string[]; FOODS: Record<string, string[]>; PAGES: { food: string; cuts: number[][] }[] };
const SA = require('../../public/g/fair-slice/art.js') as { FOOD: Record<string, unknown> };
type Hunt = { secret: number; left: number; asked: string[]; wrong: number; done: boolean; choices: string[] };
const G = require('../../public/g/animal-guess/core.js') as {
    ASK: string[]; ANIMALS: { id: string; kin: string }[]; YES: Record<string, number>; ALL: number; FULL: number; GAMES: number; count(m: number): number; has(i: number, q: string): boolean; worth(l: number, q: string): number; best(l: number, a: string[]): string | null;
    random(seed: number): () => number; secrets(r: () => number, met: string[] | null): number[]; create(i: number, r: () => number): Hunt; ask(s: Hunt, q: string): { yes: boolean; gone: number; best: boolean; lost: number } | null; guess(s: Hunt, i: number): boolean | null; points(s: Hunt): number; why(s: Hunt, i: number): { q: string; yes: boolean } | null;
};
const GT = require('../../public/g/animal-guess/text.js') as { TITLE: string[]; ASK: Record<string, { q: string[]; yes: string[]; no: string[] }>; KIN: Record<string, string[]>; WHO: Record<string, [string[], string, string[]]> };
const GA = require('../../public/g/animal-guess/art.js') as { WHO: Record<string, () => string>; svg(id: string): string };
const at = (id: string) => G.ANIMALS.findIndex((a) => a.id === id);

for (const g of GAMES) {
    const dir = `public/g/${g.dir}/`;
    test(`${g.id} is in the catalogue with its files, cover, skills, controls, subject and curation row`, () => {
        const own = ownGames.find((x) => x.id === g.id)!; assert.ok(isOwnGame(g.id)); assert.equal(getPlayComboGame(g.id)?.url, `/g/${g.dir}/index.html`); assert.equal(own.title, (g.dir === 'fair-slice' ? ST : GT).TITLE[0]);
        for (const f of [...FILES.map((f) => dir + f), dir + 'chip.svg', DOC, SOURCES, ...['.png', '.webp', '-320.webp'].map((e) => `public/g/covers/${g.dir}${e}`)]) assert.ok(existsSync(f), f);
        assert.ok(statSync(`public/g/covers/${g.dir}.png`).size < 80_000); assert.deepEqual(OWN_GAME_SKILLS[g.id], g.skills); assert.ok(OWN_GAME_PLAY[g.id].controls.includes('touch')); assert.ok(EDUCATION_GAMES[g.subject].includes(g.id));
        assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(g.id), false); assert.match(read('prisma/migrations/20261223160000_own_games_edu_batch1/migration.sql'), new RegExp(`\\('${g.id}', 'SHELF', 'ALL', '${g.skills[0]}', '${g.skills[1]}', 'DESC', true\\)`));
    });
    test(`${g.id}: the SDK loads first and everything with its fonts is far under 1 MB`, () => {
        const scripts = [...read(dir + 'index.html').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read('public/g/sheet.css').matchAll(/url\(([^)]+)\)/g)].map((m) => 'public/g/' + m[1]); assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6); for (const f of fonts) assert.ok(existsSync(f), f);
        const gz = [...['index.html', 'game.css', 'chip.svg', '../shell.css', '../sheet.css', ...scripts].map((f) => dir + f), ...fonts].reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0); assert.ok(gz < 150_000, `${gz} bytes gzip`);
    });
    test(`${g.id}: no network, no ads, nothing Game9K does not allow, one round closed once`, () => {
        for (const f of [...FILES.map((f) => dir + f), 'public/g/sheet.js', 'public/g/sheet.css']) { const text = read(f); for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`); assert.doesNotMatch(text, /quỷ|demon|\bghosts?\b|(?<![\p{L}])giết|\bkill|zombie|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|nobel|lá bài|\bcards?\b(?=[^;:(]*[.!?]')|Đã kiểm chứng/iu, f); }
        const js = read(dir + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\((?:duel|g\.duel) \? undefined : g\.sum\)/g)?.length, 1, 'two players send no score'); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1, 'leaving early sends no score'); assert.match(js, /G9K\.ready\(\)/);
    });
}

test('fair slice: pieces always add up to the whole, and known cuts give known parts', () => {
    const r = S.random(9); for (const f of Object.keys(S.FOODS)) { assert.ok(ST.FOODS[f]?.[0] && ST.FOODS[f][1] && SA.FOOD[f], f); for (let i = 0; i < 40; i++) { const list = S.pieces(f, [{ x: r() - 0.5, y: r() - 0.5, a: r() * 6 }, { x: r() - 0.5, y: r() - 0.5, a: r() * 6 }]); assert.ok(Math.abs(list.reduce((n, p) => n + p.part, 0) - 1) < 1e-4, f); } }
    for (const f of ['pizza', 'chung', 'choco', 'cake', 'hexa', 'loaf']) for (const a of [0, 0.4, 1.1, 2.9]) assert.ok(Math.abs(S.pieces(f, [{ x: 0, y: 0, a }])[0].part - 0.5) < 1e-3, `${f}: through the middle is a half`);
    // the area under a chord of a circle, from the textbook formula
    const h = 0.265, exact = (Math.acos(h) - h * Math.sqrt(1 - h * h)) / Math.PI; assert.ok(Math.abs(S.pieces('pizza', [{ x: 0, y: h, a: 0 }])[1].part - exact) < 1e-3); assert.ok(Math.abs(exact - 1 / 3) < 1e-3);
});
test('fair slice: every tip in the book really makes equal or named parts', () => {
    const want = [[0.5, 0.5], [0.25, 0.25, 0.25, 0.25], [0.5, 0.5], [2 / 3, 1 / 3], [2 / 3, 1 / 3]]; ST.PAGES.forEach((p, i) => { const got = S.pieces(p.food, p.cuts.map(([x, y, a]) => ({ x, y, a }))).map((q) => q.part); assert.equal(got.length, want[i].length); got.forEach((v, k) => assert.ok(Math.abs(v - want[i][k]) < 0.004, `tip ${i + 1}: ${v}`)); });
});
/** Slides a line across the food until the part wanted is cut off. */
function solve(t: Task, a: number): Cut { let lo = -1.6, hi = 1.6; const line = (d: number) => ({ x: -Math.sin(a) * d, y: Math.cos(a) * d, a }), area = (d: number) => { const l = S.pieces(t.food, [line(d)]); const below = l.find((p) => p.pts.every((q) => (q[0] - line(d).x) * Math.sin(a) - (q[1] - line(d).y) * Math.cos(a) >= -1e-6)); return below ? below.part : 0; }; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (area(m) < S.target(t)) lo = m; else hi = m; } return line(lo); }
test('fair slice: ten tasks from one number, always the same, all of them possible', () => {
    assert.deepEqual(S.round(20811), S.round(20811)); assert.notDeepEqual(S.round(20811), S.round(20812));
    for (let seed = 1; seed < 120; seed++) { const all = S.round(seed); assert.equal(all.length, S.CUTS); all.forEach((t, i) => { if (i) assert.notEqual(t.food, all[i - 1].food); if (t.n) { assert.ok(S.FOODS[t.food].convex); assert.ok(2 ** t.cuts >= t.n || t.n === 6 && t.cuts === 3); } else if (seed < 12) assert.ok(S.judge(t, [solve(t, 0.3)]).off < 0.1, `${t.food} ${t.num}/${t.den}`); }); }
    assert.equal(S.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, S.dayOf(Date.UTC(2026, 11, 23, 17, 0)), 'the day changes at midnight in Vietnam');
});
test('fair slice: the closer the better, crumbs are forgiven, a wrong number of plates is not', () => {
    assert.equal(S.points(0.3), 100); assert.ok(S.points(2) > S.points(4)); assert.equal(S.points(20), 0); assert.deepEqual([0.5, 2, 5, 9].map(S.grade), ['exact', 'great', 'near', 'far']);
    const six = { food: 'pizza', turn: 0, cuts: 3, n: 6 }, through = (k: number) => [0, 1, 2].map((i) => ({ x: k * i, y: 0, a: i * Math.PI / 3 })); assert.ok(S.judge(six, through(0.01)).off < 2); assert.equal(S.judge(six, [0.1, 0.5, 0.8].map((x) => ({ x, y: 0, a: 1.57 }))).wrong, true);
    assert.equal(S.crosses('pizza', { x: 0, y: 1.4, a: 0 }), false);
});

test('animal guess: 24 drawn, named animals; no two answer every question alike; five good questions always do', () => {
    assert.equal(G.ANIMALS.length, 24); assert.equal(new Set(G.ANIMALS.map((_, i) => G.ASK.map((q) => +G.has(i, q)).join(''))).size, 24); assert.deepEqual(Object.keys(GT.ASK).sort(), [...G.ASK].sort());
    G.ANIMALS.forEach((a, i) => { const w = GT.WHO[a.id]; assert.ok(w[0][0] && w[0][1] && w[2][0] && w[2][1]); assert.match(w[1], /^[A-Z][a-z]+ [a-z]+$/); assert.ok(GT.KIN[a.kin]); assert.ok(GA.svg(a.id).length > 500); let left = G.ALL, n = 0; const asked: string[] = []; while (G.count(left) > 1) { const q = G.best(left, asked)!; asked.push(q); left &= G.has(i, q) ? G.YES[q] : ~G.YES[q]; n++; } assert.ok(n <= 5, `${a.id}: ${n}`); });
});
test('animal guess: the traits agree with one another', () => {
    G.ANIMALS.forEach((a, i) => { const has = (q: string) => G.has(i, q); if (has('milk')) assert.ok(has('warm') && has('spine') && !has('hatch')); if (has('feathers')) assert.ok(has('warm') && has('hatch') && !has('teeth')); if (has('pupa')) assert.ok(has('legs6') && has('hatch')); if (has('fresh')) assert.ok(has('hatch')); if (has('legs6')) assert.ok(!has('spine')); if (has('warm')) assert.ok(!has('gills')); });
    for (const [id, q, v] of [['whale', 'milk', true], ['whale', 'gills', false], ['whale', 'teeth', false], ['pangolin', 'teeth', false], ['bat', 'fly', true], ['bat', 'tail', false], ['penguin', 'fly', false], ['seahorse', 'dad', true], ['seahorse', 'hatch', false], ['whaleshark', 'hatch', false], ['octopus', 'legs6', false], ['octopus', 'venom', true], ['newt', 'gills', false], ['frog', 'tail', false], ['peafowl', 'dad', false]] as const) assert.equal(G.has(at(id), q), v, `${id} ${q}`);
});
test('animal guess: good questions cost nothing, idle ones and wrong names do, and a grey tile says why', () => {
    const s = G.create(at('saola'), G.random(1)); while (G.count(s.left) > 1) { const q = G.best(s.left, s.asked)!; assert.ok(s.choices.includes(q), 'the best question is always offered'); assert.equal(G.ask(s, q)!.lost, 0); } assert.equal(G.guess(s, at('saola')), true); assert.equal(G.points(s), G.FULL);
    const w = G.why(s, at('octopus'))!; assert.equal(w.yes, G.has(at('octopus'), w.q)); assert.notEqual(w.yes, G.has(at('saola'), w.q)); const b = G.create(0, G.random(2)); assert.equal(G.guess(b, 5), false); assert.equal(G.points(b), G.FULL - 50); assert.equal(G.guess(b, 5), null); assert.equal(G.ask(b, 'nothing'), null);
    const r = G.random(5), careless: number[] = []; for (let n = 0; n < 600; n++) { const x = G.create(Math.floor(r() * 24), r); while (G.count(x.left) > 1) G.ask(x, x.choices[Math.floor(r() * x.choices.length)]); G.guess(x, x.secret); careless.push(G.points(x)); } careless.sort((p, q) => p - q); assert.ok(careless[300] < 165, `asking at random scores ${careless[300]}`);
});
test('animal guess: five different animals, the ones not met yet first, so everybody meets all 24', () => {
    const met: string[] = []; for (let n = 0; n < 5; n++) { const five = G.secrets(G.random(n + 1), met); assert.equal(new Set(five).size, G.GAMES); for (const i of five) if (!met.includes(G.ANIMALS[i].id)) met.push(G.ANIMALS[i].id); } assert.equal(met.length, 24);
    const src = read(SOURCES); for (const a of G.ANIMALS) assert.ok(src.includes(GT.WHO[a.id][0][0]), `${a.id} has no source line`);
});
