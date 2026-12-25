import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { ASTRONOMY_PATH } from '../../src/data/education';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { FACTS } from '../../src/lib/journey/ephemeris';

// Chip Phóng Tàu: Newton's gravity, 24 missions and a flight a day. docs/nghiep-vu/108-chip-phong-tau.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-orbit-launch', DIR = 'public/g/orbit-launch/', DOC = 'docs/nghiep-vu/108-chip-phong-tau.md', SOURCES = 'docs/nghiep-vu/108b-orbit-launch-sources.md';
const FILES = ['index.html', 'game.css', 'core.js', 'levels.js', 'daily.js', 'text.js', 'notes.js', 'art.js', 'sound.js', 'game.js'].map((f) => DIR + f);
type Body = { b: string; x?: number; y?: number; cx?: number; cy?: number; R?: number; a?: number; w?: number };
type Level = { id?: string; n?: number; bodies: Body[]; from: number; goal: number; via?: number[]; burn?: number; sun?: number; max?: number; T?: number; light?: number[]; par: number; sol: number[] };
type Ship = { x: number; y: number; vx: number; vy: number; t: number; used: number; end: string; hit: number; via: boolean[]; news: { kind: string; i: number; gain?: number; turn?: number }[] };
type Pair = [string, string];
const require = createRequire(import.meta.url), load = (f: string) => require('../../' + DIR + f);
const C = load('core.js') as {
    W: number; H: number; V: number; DT: number; MIN_P: number; MAX_P: number; SUN: { x: number; y: number; g: number }; REAL: Record<string, [number, number]>; pull: Record<string, number>; size: Record<string, number>;
    pos(q: Body, t: number): { x: number; y: number; vx: number; vy: number }; launch(l: Level, deg: number, p: number): Ship; step(l: Level, s: Ship, burn?: boolean): string; fly(l: Level, deg: number, p: number, burns?: number[][] | null, trace?: (s: Ship) => void): Ship;
    speed(s: Ship): number; stars(l: { par: number }, used: number, helped?: boolean): number; points(l: { par: number; n?: number }, used: number, tries: number, helped?: boolean): number; snap(d: number, p: number, l?: Level): { deg: number; power: number }; dayOf(ms: number): number; reached(k: unknown): number; check(k: unknown): { best: Record<string, { used: number; stars: number }>; record: number; plays: number; day: unknown; now: { n: number } | null; pages: string[] };
};
const L = load('levels.js') as Level[], D = load('daily.js') as Level[], N = load('notes.js') as Record<'tips' | 'found', Record<string, { title: Pair; text: Pair }>>;
const X = load('text.js') as { TITLE: Pair; BODY: Record<string, Pair>; MISSION: Record<string, Pair[]>; END: Record<string, Pair[]>; CHAPTERS: unknown[]; SIMPLE: Pair[]; UI: Record<string, Pair> };
const burns = (l: Level) => (l.sol.length > 2 ? [[l.sol[2], l.sol[3]]] : null), answer = (l: Level, trace?: (s: Ship) => void) => C.fly(l, l.sol[0], l.sol[1], burns(l), trace);

test('the game is in the catalogue with its files, cover, skill, controls, curation row and place among learning games', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/orbit-launch/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DIR + 'ship.svg', DOC, SOURCES, 'public/g/covers/orbit-launch.png', 'public/g/covers/orbit-launch.webp', 'public/g/covers/orbit-launch-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/orbit-launch.png').size < 110_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false, 'points, not fuel, are sent');
    assert.match(read('prisma/migrations/20261223153400_own_game_orbit_launch/migration.sql'), /\('g9k-orbit-launch', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/); assert.equal(ASTRONOMY_PATH, playPath(ID));
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); for (const f of [...scripts, ...fonts]) assert.ok(existsSync(DIR + f), f);
    const gz = ['index.html', 'game.css', '../shell.css', 'ship.svg', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0); assert.ok(gz < 200_000, `${gz} bytes gzip`);
});

test('no network, no ads, nothing Game9K does not allow, and only our own drawings', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /planets\/solar|quỷ|\bghosts?\b|zombie|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|chỉ còn|nobel|ngoài hành tinh|\balien|\bUFO|đĩa bay|Fish Orbit|Lẽ Sống|Đã kiểm chứng/iu, f);
    }
});

test('one mission is one round, closed once; a duel ends without a score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundEnd\(pts\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 2, 'left early, and the end of a duel'); assert.match(js, /G9K\.ready\(\)/); assert.doesNotMatch(js, /localStorage|cookie/, 'Game9K keeps the save (doc 100)'); assert.match(js, /G9K\.load\(\{ progress: OrbitCore\.reached, round: \['now'\], show: OrbitCore\.label \}\)/);
});

test('masses are NASA’s, radii are those of the Solar System journey, and the squeezed order is the real one', () => {
    for (const [b, [, km]] of Object.entries(C.REAL)) assert.equal(km, FACTS[b as keyof typeof FACTS].radiusKm, b);
    const by = (f: (b: string) => number) => Object.keys(C.REAL).sort((p, q) => f(p) - f(q));
    assert.deepEqual(by((b) => C.pull[b]), by((b) => C.REAL[b][0])); assert.deepEqual(by((b) => C.size[b]), by((b) => C.REAL[b][1]));
    assert.ok(C.pull.jupiter / C.pull.earth > 5 && C.pull.jupiter / C.pull.earth < 6, 'what the page "What is simplified" says'); assert.equal(Math.round(C.REAL.jupiter[0] / C.REAL.earth[0]), 318);
});

test('gravity is Newton’s: energy is kept, a planet at rest turns the ship but gives no speed, twice as far pulls four times less', () => {
    const l = { bodies: [{ b: 'station', x: 10, y: 10 }, { b: 'pluto', x: 95, y: 145 }, { b: 'jupiter', x: 60, y: 75 }], from: 0, goal: 1, T: 14, par: 0, sol: [] } as Level;
    const energy = (s: Ship) => C.speed(s) ** 2 / 2 - C.pull.jupiter / Math.hypot(s.x - 60, s.y - 75);
    const first = energy(C.launch(l, 70, 60)); let worst = 0; const s = C.fly(l, 70, 60, null, (q) => { worst = Math.max(worst, Math.abs(energy(q) - first)); });
    assert.ok(worst / Math.abs(first) < 0.002, `energy drifts by ${worst}`); const pass = s.news.find((n) => n.kind === 'pass')!; assert.ok(Math.abs(pass.gain!) <= 1, `gain ${pass.gain}`); assert.ok(pass.turn! > 5);
    const pullAt = (d: number) => { const one = { ...l, bodies: [{ b: 'station', x: 60, y: 75 - d }, l.bodies[1], l.bodies[2]] }, a = C.launch(one, 0, 10) as Ship & { ay: number }; return Math.hypot((a as unknown as { ax: number }).ax, a.ay) * Math.hypot(a.x - 60, a.y - 75) ** 2; };
    assert.ok(Math.abs(pullAt(30) - pullAt(60)) < 1e-6 * pullAt(30));
});

test('24 missions in four chapters: named, with a page of the logbook, and Chip’s own way arrives inside the map', () => {
    assert.equal(L.length, 24); assert.equal(X.CHAPTERS.length * 6, 24); assert.deepEqual(L.map((l) => l.n), L.map((_, i) => i + 1)); assert.deepEqual(L.map((l) => l.id).sort(), Object.keys(X.MISSION).sort());
    for (const l of L) {
        let out = false; const s = answer(l, (q) => { if (q.x < 0 || q.x > C.W || q.y < 0 || q.y > C.H) out = true; });
        assert.equal(s.end, 'home', l.id); assert.equal(out, false, `${l.id} leaves the screen`); assert.ok(s.used <= l.par + 0.01, `${l.id} ${s.used} > ${l.par}`); assert.ok(l.sol[1] <= (l.max ?? 100)); assert.ok(l.par <= 82, l.id); assert.equal(C.stars(l, s.used), 3);
        for (const b of l.bodies) assert.ok(X.BODY[b.b]?.[1], b.b); assert.ok(N.found['flight-' + l.id], l.id);
    }
    assert.ok(L.slice(0, 6).every((l) => !l.sun && !l.burn)); assert.ok(L.slice(6).every((l) => l.sun)); assert.ok(L.slice(12).every((l) => l.burn)); assert.ok(L.slice(12, 18).every((l) => l.max));
});

/** Everything between two launches a hand can choose, coarsely. */
function cheapest(l: Level, dA = 2, dP = 2) { for (let p = C.MIN_P; p <= (l.max ?? C.MAX_P); p += dP) for (let a = 0; a < 360; a += dA) if (C.fly(l, a, p).end === 'home') return p; return 999; }
test('borrowing pays: in chapter 2 the same trip past weightless planets costs more fuel', () => {
    for (const l of L.slice(6, 12)) if (l.id !== 'messenger') assert.ok(cheapest({ ...l, light: l.bodies.map((_, i) => i).filter((i) => i !== l.from && i !== l.goal) }) >= l.par + 3, l.id);
    assert.ok(L.slice(6, 12).filter((l) => answer(l).news.some((n) => (n.gain ?? 0) >= 10)).length >= 4, 'planets speed the ship up');
});

test('a weak launch pad really needs the engine', () => { for (const l of L.slice(12, 18)) for (let p = l.max! - 6; p <= l.max!; p += 3) for (let a = 0; a < 360; a++) assert.notEqual(C.fly(l, a, p).end, 'home', `${l.id} ${a} ${p}`); });

test('every day has a flight that can be flown, the same for everybody, and it changes at midnight in Vietnam', () => {
    assert.ok(D.length >= 100, String(D.length)); assert.equal(new Set(D.map((l) => JSON.stringify(l.bodies))).size, D.length);
    for (const [i, l] of D.entries()) assert.equal(answer(l).end, 'home', String(i)); assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17, 0)));
});

test('less fuel gives more points and stars; tries and help cost a little; the aim keeps its limits', () => {
    const l = L[8]; let last = Infinity; for (let u = l.par; u <= 100; u += 5) { const p = C.points(l, u, 1); assert.ok(Number.isInteger(p) && p > 0 && p < last); last = p; }
    assert.ok(C.points(l, l.par, 2) < C.points(l, l.par, 1)); assert.ok(C.points(l, l.par, 1, true) < C.points(l, l.par, 1)); assert.equal(C.points(l, l.par, 50), C.points(l, l.par, 11)); assert.equal(C.stars(l, l.par, true), 2); assert.equal(C.stars(l, 100), 1);
    assert.ok(C.points(L[23], L[23].par, 1) > C.points(L[0], L[0].par, 1)); assert.deepEqual(C.snap(-0.3, 140), { deg: 359.5, power: 100 }); assert.equal(C.snap(10, 99, L[12]).power, L[12].max);
});

test('the engine burns fuel, never more than the tank holds, and chapter 1 has none', () => {
    const l = L[13], s = C.launch(l, 90, l.max!); while (!s.end) C.step(l, s, true); assert.ok(s.used > l.max! && s.used <= 100.0001); const a = C.launch(L[0], 90, 60); for (let i = 0; i < 60; i++) C.step(L[0], a, true); assert.equal(a.used, 60);
});

test('the logbook: two languages, short, plain, sourced; every tip Chip can say has its page', () => {
    const src = read(SOURCES), js = read(DIR + 'game.js');
    for (const [id, n] of [...Object.entries(N.found), ...Object.entries(N.tips)]) { assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); for (const i of [0, 1]) { assert.ok(n.title[i].length <= 80 && n.text[i].length <= 500, id); assert.doesNotMatch(n.text[i], /<|www\./); } }
    for (const id of Object.keys(N.found)) assert.ok(src.includes(`| ${id.replace('flight-', '')} |`), `${id} has no source`); for (const id of Object.keys(N.tips)) assert.ok(src.includes('`' + id + '`'), `${id} has no source`);
    const ask = js.slice(js.indexOf('var ASK'), js.indexOf('function tipFor')); for (const m of ask.matchAll(/(\w+): \[/g)) assert.ok(N.tips[m[1]], m[1]);
    for (const year of ['1974', '1979', '1989', '2004', '2007', '2013', '2014', '2023']) assert.ok(src.includes(year), year);
});

test('a save opens safely whatever is in it, only grows as the player gets further, and is small', () => {
    for (const bad of [null, 'x', 7, [], { best: 'no' }, { best: { moon: { used: 'a', stars: 9 } }, now: { n: 99 }, day: { n: -1 }, pages: [1, '<b>'] }]) { const k = C.check(bad); assert.deepEqual([k.best, k.now, k.day, k.pages, C.reached(k)], [{}, null, null, [], 0]); }
    const full = C.check({ best: Object.fromEntries(L.map((l) => [l.id, { used: l.par, stars: 3 }])), record: 5, plays: 9, now: { n: 3, deg: 90, power: 40 } }); assert.equal(C.reached(full), 72); assert.equal(full.pages.length, 24); assert.deepEqual(C.check(full), full); assert.ok(JSON.stringify(full).length < 3000);
    const again = C.check({ record: full.record, pages: full.pages }); assert.equal(C.reached(again), 72, 'the record stays after "start over"'); assert.equal(again.pages.length, 24);
});
