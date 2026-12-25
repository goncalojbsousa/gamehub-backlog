// Chip Tô Màu Giữ Bóng (docs/nghiep-vu/137-g-chip-to-mau-giu-bong.md), a trial of one picture: the light, the score, the colours,
// the rules every own game keeps, and that it is not on the shelves yet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ownGames } from '../../src/data/own-games';

type Plate = { at: number[][]; n: number[] };
type Core = {
    TONES: number; SHAPES: Record<'turtle' | 'crate', Plate[]>; EDGES: Record<string, [number, number][]>; SUNS: [number, number][]; HUES: number[][];
    sunAt(turn: number, up: number): number[]; light(n: number[], sun: number[]): number; lights(shape: string, sun: number[]): number[];
    pickSun(r: number, last?: number[] | null): [number, number]; verdict(tone: number, c: number): number;
    score(shape: string, sun: number[], tones: number[]): { score: number; right: number; of: number }; tone(hue: number, t: number): number[]; tidy(s: unknown): Record<string, unknown>;
};
const DIR = 'public/g/chip-gloss-paint/', C = createRequire(import.meta.url)('../../public/g/chip-gloss-paint/core.js') as Core;
const read = (f: string) => readFileSync(f, 'utf8'), FILES = readdirSync(DIR).filter((f) => /\.(js|css|html)$/.test(f)), CODE = FILES.map((f) => read(DIR + f)).join('\n');
const suns = C.SUNS.map((s) => C.sunAt(...s)), near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** A fixed list of numbers in [0, 1), so a run can be repeated. */
function dice(seed: number) { let x = seed; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; }

test('the light follows the cosine of the angle, and a side turned away gets none', () => {
    const up = [0, 0, 1];
    assert.ok(near(C.light(up, C.sunAt(0, 90)), 4)); assert.ok(near(C.light(up, C.sunAt(70, 30)), 2), 'cos 60° = 1/2'); assert.equal(C.light([0, 0, -1], C.sunAt(0, 40)), 0);
    for (const s of suns) assert.ok(near(Math.hypot(...s), 1));
});

test('the shell has 13 plates, alike left and right, all facing up and out; the crate three sides', () => {
    const t = C.SHAPES.turtle; assert.equal(t.length, 13); assert.equal(C.SHAPES.crate.length, 3); assert.equal(C.EDGES.turtle.length, 26);
    for (const p of t) { assert.ok(near(Math.hypot(...p.n), 1)); assert.ok(p.n[2] > 0.6); assert.ok(p.at.length >= 5); }
    for (let i = 0; i < 4; i++) { const a = t[5 + i].n, b = t[9 + i].n; assert.ok(near(a[0], -b[0]) && near(a[1], b[1]) && near(a[2], b[2])); assert.ok(a[0] > 0.4); }
});

test('every sun a round may have shows all five tones, and the same sun does not come twice in a row', () => {
    assert.ok(C.SUNS.length >= 30, `${C.SUNS.length} suns`);
    for (const s of suns) assert.deepEqual([...new Set(C.lights('turtle', s).map(Math.round))].sort(), [0, 1, 2, 3, 4]);
    for (const s of C.SUNS) for (const r of [0, 0.5, 0.999999]) assert.notEqual(C.pickSun(r, s)[0], s[0]);
    // The practice crate: three sides, three clearly different tones.
    const c = C.lights('crate', C.sunAt(25, 35)).map(Math.round); assert.equal(new Set(c).size, 3);
});

test('the score: 1000 for the right light, more for closer, little for guessing or one tone everywhere', () => {
    const r = dice(9), mean = (f: (sun: number[]) => number[]) => { let n = 0; for (let i = 0; i < 1500; i++) { const s = suns[Math.floor(r() * suns.length)]; n += C.score('turtle', s, f(s)).score; } return n / 1500; };
    for (const s of suns) {
        const right = C.lights('turtle', s).map(Math.round), all = C.score('turtle', s, right); assert.deepEqual(all, { score: 1000, right: 13, of: 13 });
        const off = right.slice(); off[0] = off[0] > 1 ? off[0] - 2 : off[0] + 2; const less = C.score('turtle', s, off); assert.equal(less.right, 12); assert.ok(less.score < 1000);
        assert.ok(Number.isInteger(less.score) && less.score >= 0);
    }
    const guess = mean(() => C.SHAPES.turtle.map(() => Math.floor(r() * 5)));
    assert.ok(guess > 300 && guess < 450, `guessing gives ${guess}`);
    for (let t = 0; t < 5; t++) assert.ok(mean(() => C.SHAPES.turtle.map(() => t)) < 400, `tone ${t} everywhere`);
});

test('on the border of two tones both are right, elsewhere the arrow points the right way', () => {
    assert.equal(C.verdict(2, 2.5), 0); assert.equal(C.verdict(3, 2.5), 0); assert.equal(C.verdict(3, 2.1), -1); assert.equal(C.verdict(1, 2.1), 1);
});

test('five tones of every colour stay clearly apart by lightness alone', () => {
    const y = (c: number[]) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    C.HUES.forEach((_, h) => { for (let t = 0; t < 4; t++) assert.ok((y(C.tone(h, t + 1)) + 0.05) / (y(C.tone(h, t)) + 0.05) >= 1.5, `colour ${h}, tone ${t}`); });
});

test('an odd save becomes a clean one', () => {
    const start = { v: 1, hue: 3, best: 0, plays: 0, taught: false };
    for (const bad of [null, 'x', [], {}, { best: 5000, plays: -1, taught: 'yes' }]) assert.deepEqual(C.tidy(bad), start);
    assert.deepEqual(C.tidy({ hue: 6, best: 870, plays: 3, taught: true }), { v: 1, hue: 6, best: 870, plays: 3, taught: true });
});

test('own code only: no network, no camera, no lucky draw, nothing of Chip’s garage, and light to load', () => {
    assert.doesNotMatch(CODE.replace(/http:\/\/www\.w3\.org\/\S+/g, ''), /https?:\/\/|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|getUserMedia|mediapipe|localStorage|document\.cookie/i);
    assert.doesNotMatch(CODE, /9kship|9kcar|9kplow|garage|chip-items/i);
    assert.equal((CODE.match(/Math\.random/g) ?? []).length, 1, 'chance picks the sun and nothing else');
    const html = read(DIR + 'index.html'), scripts = [...html.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.match(html, /name="robots" content="noindex"/);
    assert.ok(readdirSync(DIR).reduce((n, f) => n + statSync(DIR + f).size, 0) < 90_000);
});

test('the round is opened once and closed once: with a score at the first light, without one when left', () => {
    const js = read(DIR + 'game.js'), count = (r: RegExp) => (js.match(r) ?? []).length;
    assert.equal(count(/G9K\.roundStart\(/g), 1); assert.equal(count(/G9K\.roundEnd\(/g), 2);
    assert.match(js, /inRound = true; G9K\.roundStart\(\);/); assert.match(js, /inRound = false; G9K\.roundEnd\(r\.score\);/); assert.match(js, /if \(inRound\) \{ inRound = false; G9K\.roundEnd\(\); \}/);
    assert.match(js, /G9K\.ready\(\)/);
});

test('a trial: not in the catalogue until the owner says so', () => {
    assert.ok(!ownGames.some((g) => g.id === 'g9k-chip-gloss-paint'));
    assert.match(read('prisma/migrations/20270215090000_own_game_chip_gloss_paint/migration.sql'), /'g9k-chip-gloss-paint', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true/);
});
