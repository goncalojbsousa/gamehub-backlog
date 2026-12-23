import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Thắp Sáng Thành Phố: lưới điện một ngày, mười hai màn và thành phố lớn dần. docs/nghiep-vu/113-chip-thap-sang-thanh-pho.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-light-city', DIR = 'public/g/light-city/', DOC = 'docs/nghiep-vu/113-chip-thap-sang-thanh-pho.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'notes.js', 'art.js', 'sound.js', 'game.js'].map((f) => DIR + f);
type Kind = 'sun' | 'wind' | 'hydro' | 'bat' | 'gas';
type Place = { id: string; is: string; x: number; y: number; mw?: number; k?: number };
type Level = { places: Place[]; inv: Partial<Record<Kind | 'line', number>>; weather: { sky: string; wind: string }; sol: { put: Record<string, Kind>; lines: string[][] }; rest?: Place[] };
type Sum = { need: number; got: number; full: number; all: number; co2: number; gen: Record<string, number>; dark: Record<string, number>; spare: number };
type Step = { h: number; need: number; got: number; spare: number; charge: number; wind: number; by: Record<Kind, number>; ratio: Record<string, number>; make: Record<string, number>; store: Record<string, number>; flow: number[] };
type State = { level: Level; places: Place[]; inv: Record<string, number>; put: Record<string, Kind>; lines: { a: string; b: string }[]; step: number; sum: Sum; store: Record<string, number>; water: Record<string, number>; calm: number; score: number; day: number; grow: number };
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    STEPS: number; DT: number; LINE_MW: number; REACH: number; EFF: number; REST: number; KIT: Record<Kind, { mw: number; g: number; mwh?: number }>; ORDER: Kind[]; LEVELS: Level[];
    create(l: Level): State; put(s: State, k: string, id: string): boolean; take(s: State, id: string): boolean; link(s: State, a: string, b: string): boolean; cut(s: State, a: string, b: string): boolean; whyNot(s: State, a: string, b: string): string; undo(s: State): boolean;
    step(s: State): Step; forecast(s: State): { list: Step[]; sum: Sum }; runDay(s: State): Sum; steady(s: Sum): number; carbon(s: Sum): number; stars(s: Sum): number; points(s: Sum): number; thrift(s: State): number; turbine(v: number): number; sunAt(h: number): number;
    hint(s: State): Record<string, unknown> | null; solve(l: Level): State; dayOf(ms: number): number; startTown(n: number): State; offers(s: State): string[]; closeDay(s: State): boolean; nextDay(s: State, k: string): void;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; LEVELS: string[][] };
const N = require('../../' + DIR + 'notes.js') as { found: Record<string, { title: string[]; text: string[]; source: string }>; tips: Record<string, { title: string[]; text: string[] }> };

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/light-city/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DOC, DIR + 'chip.svg', 'public/g/covers/light-city.png', 'public/g/covers/light-city.webp', 'public/g/covers/light-city-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/light-city.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261223173000_own_game_light_city/migration.sql'), /\('g9k-light-city', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', '../chip-kit.js', ...scripts, ...fonts].map((f) => DIR + f).reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 160_000, `${gz} bytes gzip`);
});

test('no network, no ads, nothing Game9K does not allow, and no scare words', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\/(?!www\.w3\.org\/2000\/svg)/i, /setInterval/, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /quỷ|demon|\bghosts?\b|(?<![\p{L}])giết|\bkill|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|nobel|Đã kiểm chứng|tận thế|cạn kiệt|thảm hoạ|apocalyp|doomsday|\bUFO\b|người ngoài hành tinh|mini metro/iu, f);
    }
});

test('one city is one round: opened once in the code, closed once with points and once without', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(pts\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1); assert.match(js, /G9K\.ready\(\)/);
    assert.doesNotMatch(js, /localStorage/, 'the save goes through G9K only'); assert.match(js, /^G9K\.load\(\{ old: 'g9k_light_city_v1', progress: LightCore\.reached \}\)/m); assert.match(read(FILES[0]), /shell\.js[\s\S]*chip-coach\.js[\s\S]*game\.js/);
});

test('twelve cities, each with a name, room between places and a way to three stars', () => {
    assert.equal(C.LEVELS.length, 12); assert.equal(X.LEVELS.length, 12); for (const i of [0, 1]) assert.equal(new Set(X.LEVELS.map((n) => n[i])).size, 12);
    C.LEVELS.forEach((l, n) => {
        for (const a of l.places) { assert.ok(a.x >= 8 && a.x <= 94 && a.y >= 8 && a.y <= 94, `${n + 1} ${a.id}`); for (const b of l.places) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 16, `${n + 1}: ${a.id} and ${b.id} too close`); }
        const s = C.solve(l); assert.equal(s.lines.length, l.sol.lines.length, `${n + 1}: a line of the answer cannot be drawn`); assert.equal(Object.keys(s.put).length, Object.keys(l.sol.put).length);
        assert.equal(C.stars(C.runDay(s)), 3, `${n + 1}`); assert.equal(C.stars(C.runDay(C.create(l))), 0, 'nothing built, nothing won');
    });
});

test('following the hints from an empty map, or from a wrong start, ends with three stars', () => {
    for (const l of C.LEVELS) {
        const s = C.create(l), wrong = l.places.find((p) => p.is === 'flat'); if (wrong && s.inv.sun && l.sol.put[wrong.id] !== 'sun') C.put(s, 'sun', wrong.id);
        for (let i = 0; i < 60; i++) {
            const h = C.hint(s) as { put?: string; kind?: string; link?: string[]; cut?: string[]; take?: string } | null; if (!h) break;
            if (h.take) assert.ok(C.take(s, h.take)); else if (h.put) assert.ok(C.put(s, h.kind!, h.put)); else if (h.cut) assert.ok(C.cut(s, h.cut[0], h.cut[1])); else assert.ok(C.link(s, h.link![0], h.link![1]));
        }
        assert.equal(C.hint(s), null); assert.equal(C.stars(C.runDay(s)), 3);
    }
});

test('every quarter of an hour: power out equals power in, no line over its limit, stores within bounds', () => {
    for (const l of C.LEVELS) {
        const s = C.solve(l); let lost = 0;
        for (let i = 0; i < C.STEPS; i++) {
            const o = C.step(s), made = C.ORDER.reduce((n, k) => n + o.by[k], 0);
            assert.ok(Math.abs(made - o.got - o.charge) < 1e-6, 'balance'); for (const f of o.flow) assert.ok(Math.abs(f) <= C.LINE_MW + 1e-6);
            for (const v of Object.values(s.store)) assert.ok(v >= 0 && v <= C.KIT.bat.mwh! + 1e-6); for (const v of Object.values(s.water)) assert.ok(v >= -1e-9 && v <= C.KIT.hydro.mwh!); lost += o.charge * C.DT * (1 - C.EFF);
            // At each place: what comes in by the lines plus what it makes is what it uses.
            for (const p of s.places) { const net = s.lines.reduce((n, w, k) => n + (w.b === p.id ? o.flow[k] : w.a === p.id ? -o.flow[k] : 0), 0) + (o.make[p.id] ?? 0); assert.ok(net >= -1e-6, `${p.id} gives away power it does not have`); }
        }
        const stored = Object.values(s.store).reduce((a, b) => a + b, 0), bats = Object.values(s.put).filter((k) => k === 'bat').length, gen = (['sun', 'wind', 'hydro', 'gas'] as Kind[]).reduce((n, k) => n + (s.sum.gen[k] ?? 0), 0);
        assert.ok(Math.abs(gen + bats * C.REST - s.sum.got - lost - stored) < 1e-6, 'energy of the whole day adds up, with the battery loss');
    }
});

test('solar makes nothing at night, turbines start at 3.5 and stop at 25 metres a second', () => {
    for (const h of [0, 3, 5.5, 18, 21, 24]) assert.equal(C.sunAt(h), 0); assert.ok(C.sunAt(11.75) > 0.99);
    assert.equal(C.turbine(3.4), 0); assert.ok(C.turbine(5) > 0 && C.turbine(5) < 0.2); assert.equal(C.turbine(12), 1); assert.equal(C.turbine(24.9), 1); assert.equal(C.turbine(25), 0);
    const o = C.forecast(C.solve(C.LEVELS[9])).list, stopped = o.filter((x) => x.wind >= 25); assert.ok(stopped.length > 8); assert.ok(stopped.every((x) => x.by.wind === 0));
});

test('the hospital comes first, and gas is used last', () => {
    const l: Level = { places: [{ id: 'a', is: 'home', x: 40, y: 40, mw: 3 }, { id: 'b', is: 'clinic', x: 60, y: 40, mw: 2 }, { id: 'f', is: 'flat', x: 50, y: 60 }, { id: 'p', is: 'sun', x: 30, y: 60 }], inv: { gas: 1, sun: 1, line: 4 }, weather: { sky: 'clear', wind: 'even' }, sol: { put: {}, lines: [] } };
    const s = C.create(l); C.put(s, 'gas', 'f'); C.link(s, 'f', 'a'); C.link(s, 'a', 'b'); const list = C.forecast(s).list; assert.ok(list.every((o) => o.ratio.b === 1)); assert.ok(list.some((o) => o.ratio.a < 1));
    C.put(s, 'sun', 'p'); C.link(s, 'p', 'a'); const noon = C.forecast(s).list[27]; assert.ok(noon.by.sun > 2); assert.ok(noon.by.gas < 1);
});

test('building rules: right ground, reach, number of lines; undo and take give everything back', () => {
    const s = C.create(C.LEVELS[3]); assert.equal(C.put(s, 'sun', 'r'), false, 'no panels on the river'); assert.equal(C.put(s, 'hydro', 'p'), false); assert.equal(C.whyNot(s, 'p', 'a'), 'empty'); assert.ok(C.put(s, 'hydro', 'r')); assert.ok(C.put(s, 'sun', 'p')); assert.equal(C.whyNot(s, 'r', 'b'), 'far'); assert.equal(C.whyNot(s, 'a', 'a'), 'same');
    assert.ok(C.link(s, 'r', 'a')); assert.equal(C.whyNot(s, 'a', 'r'), 'have'); assert.ok(C.link(s, 'p', 'a')); assert.ok(C.link(s, 'a', 'b')); assert.equal(C.whyNot(s, 'p', 'b') === 'none' || C.whyNot(s, 'p', 'b') === 'far', true);
    assert.ok(C.take(s, 'r')); assert.equal(s.lines.length, 2); assert.deepEqual([s.inv.hydro, s.inv.line], [1, 1]); while (C.undo(s)); assert.deepEqual([s.inv.sun, s.inv.hydro, s.inv.line, s.lines.length, Object.keys(s.put).length], [1, 1, 3, 0, 0]);
});

test('points are whole, grow with hours of light and fall with emissions; the forecast is what happens', () => {
    for (const l of C.LEVELS) { const s = C.solve(l), f = C.forecast(s); assert.equal(s.step, 0, 'looking ahead changes nothing'); assert.deepEqual(C.runDay(s), f.sum); assert.ok(Number.isInteger(C.points(s.sum)) && C.points(s.sum) > 0); assert.ok(C.points({ ...s.sum, co2: s.sum.co2 * 4 }) < C.points(s.sum)); assert.ok(C.points({ ...s.sum, full: s.sum.full / 2 }) < C.points(s.sum)); assert.equal(C.thrift(s) % 25, 0); }
});

test('the growing city: same map for everybody on one day, changes at midnight in Vietnam, and always ends', () => {
    assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17, 0)));
    assert.deepEqual(C.startTown(20811), C.startTown(20811)); assert.notDeepEqual(C.startTown(20811).level, C.startTown(20812).level);
    for (let d = 20800; d < 20830; d++) {
        const s = C.startTown(d); let days = 0; assert.equal(new Set([...s.places, ...s.level.rest!].map((p) => p.id)).size, 20);
        for (;;) { C.runDay(s); days++; if (!C.closeDay(s)) break; const o = C.offers(s); assert.equal(new Set(o).size, 3); C.nextDay(s, o[0]); assert.ok(days < 40); }
        assert.ok(days <= 3, 'with nothing built the grid does not hold'); assert.ok(Number.isInteger(s.score));
    }
    // A plain builder: one source and one line at a time, whatever helps most. The first two days must be within reach.
    const s = C.startTown(20811); for (let i = 0; i < 8; i++) { let best = C.steady(C.forecast(s).sum), go: (() => void) | null = null; const see = (f: () => void) => { const v = C.steady(C.forecast(s).sum); if (v > best + 1e-6) { best = v; go = f; } }; for (const k of C.ORDER) for (const p of s.places) if (C.put(s, k, p.id)) { for (const q of s.places) if (C.link(s, p.id, q.id)) { see(() => { C.put(s, k, p.id); C.link(s, p.id, q.id); }); C.cut(s, p.id, q.id); } C.take(s, p.id); } for (const p of s.places) for (const q of s.places) if (C.link(s, p.id, q.id)) { see(() => C.link(s, p.id, q.id)); C.cut(s, p.id, q.id); } if (!go) break; (go as () => void)(); }
    assert.equal(C.steady(C.runDay(s)), 1);
});

type Kept = { stars: number[]; best: number[]; town: { best: number; days: number }; met: Record<string, number>; plays: number; now: string | null; city: unknown; run: unknown };
const K = C as unknown as { read(o: unknown): Kept; reached(k: unknown): number; again(k: Kept): Kept; pack(s: State): Record<string, unknown>; resume(d: unknown): State | null };
test('a save brings back the very city and the very day, rebuilt by the rules of the game', () => {
    for (const l of C.LEVELS) { const s = C.solve(l), b = K.resume(JSON.parse(JSON.stringify(K.pack(s))))!; assert.deepEqual([b.put, b.lines.map((w) => [w.a, w.b]), b.inv], [s.put, s.lines.map((w) => [w.a, w.b]), s.inv]); assert.deepEqual(C.runDay(b), C.runDay(s)); }
    const t = C.startTown(20811); C.put(t, 'bat', 'f'); C.runDay(t); t.calm = 64; t.score = 1234; C.nextDay(t, C.offers(t)[1]); C.nextDay(t, C.offers(t)[0]); C.put(t, 'sun', 'p');
    const b = K.resume(JSON.parse(JSON.stringify(K.pack(t))))!; assert.deepEqual([b.day, b.calm, b.score, b.inv, b.places, b.level.weather, b.grow, b.put], [2, 64, 1234, t.inv, t.places, t.level.weather, t.grow, t.put]);
    const good = K.pack(t); assert.ok(JSON.stringify(K.read({ run: good, city: K.pack(C.solve(C.LEVELS[11])) })).length < 3000, 'far under 32 KB');
    for (const bad of [null, 5, {}, { ...good, seed: -1 }, { ...good, gifts: ['gold'] }, { ...good, calm: 0 }, { ...good, put: { p: 'constructor' } }, { ...good, put: { r: 'sun' } }, { ...good, lines: [['p', 'zz']] }, { put: {}, lines: [], n: 99 }, { put: {}, lines: [], n: '__proto__' }, { put: {}, lines: [], n: 'length' }, { put: { p: 'sun' }, lines: [['p', 'a'], ['a', 'p']], n: 0 }]) assert.equal(K.resume(bad), null, JSON.stringify(bad));
});

test('how far, a damaged save, the save of the first version, and starting over', () => {
    assert.deepEqual(K.read({ stars: [9, -1, 'x', 2.7], best: [NaN, 5], met: { 'power-sun': 1, '<b>': 1 }, plays: 'a', now: 'town', run: {} }), { ...K.read(null), stars: [3, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0], best: [0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], met: { 'power-sun': 1 } });
    const k = K.read({ v: 1, stars: [3, 2], best: [374, 300], town: { best: 9000, days: 8 }, met: { 'power-wind': 1 }, plays: 14, city: K.pack(C.solve(C.LEVELS[2])) }); assert.equal(K.reached(k), 5); assert.equal(k.now, 'city');
    const a = K.again(k); assert.deepEqual([K.reached(a), a.city, a.now, a.best[0], a.town.best, a.met], [0, null, null, 374, 9000, { 'power-wind': 1 }]); assert.equal(K.reached(null), 0);
});

test('the notebook keeps to the study-notes standard and every figure is in the document', () => {
    const doc = read(DOC), all = { ...N.found, ...N.tips }; assert.equal(Object.keys(N.found).length, 9);
    for (const [id, n] of Object.entries(all)) { assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); for (const i of [0, 1]) { assert.ok(n.title[i].length > 3 && n.title[i].length <= 80, id); assert.ok(n.text[i].length > 20 && n.text[i].length <= 500, `${id} ${n.text[i].length}`); assert.doesNotMatch(n.text[i], /https?:|</); } }
    const approved = JSON.parse(read('src/data/learn/g9k-light-city.json')) as { notes: { id: string }[] }; assert.deepEqual(approved.notes.map((n) => n.id).sort(), Object.keys(all).sort(), 'run tools/learn/build-notes.mts');
    for (const id of [...read(DIR + 'game.js').matchAll(/'(tip-[a-z-]+)'/g)].map((m) => m[1])) assert.ok(N.tips[id], id);
    for (const n of Object.values(N.found)) { assert.ok(n.source); for (const f of n.text[0].match(/\d[\d.,]*\d|\d/g) ?? []) assert.ok(doc.includes(f), `${n.title[0]}: ${f} is not in ${DOC}`); }
    for (const k of ['sun', 'wind', 'hydro', 'gas'] as Kind[]) assert.ok(doc.includes(`| ${C.KIT[k].g} |`), k);
});
