import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Lai Giống Lúa: di truyền, mùa vụ, điểm, bản lưu và nguồn. docs/nghiep-vu/123-chip-lai-giong-lua.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-rice-breeder', DIR = 'public/g/rice-breeder/', DOC = 'docs/nghiep-vu/123-chip-lai-giong-lua.md', SOURCES = 'docs/nghiep-vu/123b-nguon-chip-lai-giong-lua.md';
const FILES = ['index.html', 'game.css', 'notes.js', 'core.js', 'text.js', 'art.js', 'game.js'].map((f) => DIR + f);
type Trait = 'sub' | 'salt' | 'dry';
type Weather = { kind: string; days: number };
type Line = { id: number; dna: string; real: string | null; many: boolean; read: boolean; known: Partial<Record<Trait, 1>> };
type Ref = { mode: string; n?: number };
type Game = { ref: Ref; seed: number; s: number; lines: Line[]; kits: number; crosses: number; pair: { read: boolean; kids: string[]; sure: Partial<Record<Trait, 1>> } | null; plan: { line: number; early: boolean }[]; got: number[]; total: number; store: number; done: boolean; log: number[][] };
type Kept = { v: number; best: number; long: number; met: string[]; now: unknown; sum: number; plays: number; day: { n: number; score: number; got: number[] } };
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    SEASONS: number; REST: number; KEEP: number; FIRST: number; TRAIT: Trait[]; TRAITS: Record<Trait, { at: number; from: string }>; FOUNDERS: Record<string, string>; FOUNDER: string[]; CARDS: string[][]; dayOf(ms: number): number;
    rng(n: number): () => number; pure(f: string): string; has(d: string, t: Trait): boolean; base(d: string): number; share(d: string, f: string): number; brood(a: string, b: string, r: () => number): string[]; weather(g: Game, s: number): Weather[]; crop(d: string, w: Weather, early: boolean): number;
    create(r: Ref, seed?: number): Game; cross(g: Game, a: number, b: number): Game['pair']; readDna(g: Game): boolean; keep(g: Game, i: number): Line | null; put(g: Game, p: number, id: number, early?: boolean): number; sow(g: Game): { sum: number; fields: { crop: number }[] } | null;
    pack(g: Game): { log: number[][]; plan: number[]; mode: string; n: number; seed: number }; resume(o: unknown, today?: number): Game | null; clean(o: unknown, notes?: string[], today?: number): Kept; reached(o: unknown): number; again(o: unknown): Kept; label(o: unknown): { level?: number; done: boolean };
};
const N = require('../../' + DIR + 'notes.js') as Record<'tips' | 'found', Record<string, { title: string[]; text: string[] }>>;
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; KIND: Record<string, unknown>; HINTS: Record<string, string[]>; REAL: Record<string, string>; AFTER: Record<string, string[]> };
const w = (kind: string, days = 0): Weather => ({ kind, days });
/** The donor's stretch put into AS996, nothing else changed. */
const withTrait = (...t: Trait[]) => C.pure('A').split('').map((c, i) => t.map((x) => C.TRAITS[x]).find((x) => x.at === i)?.from ?? c).join('');

test('the game is in the catalogue with its files, cover, skills, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/rice-breeder/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DIR + 'chip.svg', DOC, SOURCES, 'public/g/covers/rice-breeder.png', 'public/g/covers/rice-breeder.webp', 'public/g/covers/rice-breeder-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/rice-breeder.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270131090000_own_game_rice_breeder/migration.sql'), /\('g9k-rice-breeder', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read('public/g/sheet.css').matchAll(/url\(([^)]+)\)/g)].map((m) => '../' + m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', '../sheet.css', '../chip-kit.js', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 190_000, `${gz} bytes gzip`);
});

test('no network, no ads, nothing Game9K does not allow, no frightening words', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /Chíp|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|đừng bỏ lỡ|chỉ còn|\bcoins?\b|Đã kiểm chứng|thảm hoạ|thảm họa|thiên tai|disaster|(?<![\p{L}])chết|\bdead\b|\bdie[sd]?\b/iu, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random/, 'the rules only follow the seed');
});

test('one run is one round; only eight seasons sends a score, so the table holds one kind', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(g\.total\)/g)?.length, 1); assert.equal(js.match(/G9K\.ready\(\)/g)?.length, 1); assert.match(js, /if \(m === 'eight'\) G9K\.roundEnd\(g\.total\); else G9K\.roundEnd\(\);/); assert.match(js, /else play\(\{ mode: 'eight' \}\)/, 'the main button, also after a challenge, opens the mode that counts');
});

test('eight young plants: four take after each side at every place, and each mix of traits is there equally often', () => {
    for (const [a, b] of [['A', 'U'], ['A', 'M'], ['F', 'W'], ['U', 'F']]) for (let s = 0; s < 60; s++) {
        const kids = C.brood(C.pure(a), C.pure(b), C.rng(s)); assert.equal(kids.length, 8);
        for (let i = 0; i < 24; i++) { assert.equal(kids.filter((k) => k[i] === a).length, 4, `${a}${b} ${i}`); assert.ok(kids.every((k) => k[i] === a || k[i] === b)); }
        for (const t of C.TRAIT) assert.equal(kids.filter((k) => C.has(k, t)).length, C.has(C.pure(a), t) !== C.has(C.pure(b), t) ? 4 : 0, t);
    }
    for (let s = 0; s < 60; s++) { const kids = C.brood(withTrait('sub'), withTrait('salt'), C.rng(s)); assert.equal(kids.filter((k) => C.has(k, 'sub') && C.has(k, 'salt')).length, 2); assert.equal(kids.filter((k) => !C.has(k, 'sub') && !C.has(k, 'salt')).length, 2); }
});

test('crossing back halves the donor: about a half, a quarter, an eighth', () => {
    const mean = [0, 0, 0], N0 = 300;
    for (let s = 0; s < N0; s++) { const r = C.rng(s); let line = C.pure('U'); for (let k = 0; k < 3; k++) { const kids = C.brood(line, C.pure('A'), r); mean[k] += kids.reduce((n, d) => n + C.share(d, 'U'), 0) / 8 / N0; line = kids[Math.floor(r() * 8)]; } }
    mean.forEach((m, k) => assert.ok(Math.abs(m - 0.5 ** (k + 1)) < 0.03, `${mean}`));
});

test('the seasons say what the sources say', () => {
    const plain = C.pure('A'), sub = withTrait('sub'), salt = withTrait('salt'), dry = withTrait('dry');
    for (const t of C.TRAIT) assert.equal(C.base(withTrait(t)), C.base(plain), 'a trait costs nothing in a mild season');
    assert.ok(C.crop(sub, w('flash', 14), false) > 2 * C.crop(plain, w('flash', 14), false)); assert.ok(C.crop(sub, w('flash', 17), false) < C.crop(sub, w('flash', 14), false), 'two weeks is the limit');
    assert.ok(C.crop(sub, w('still'), false) < C.crop(plain, w('still'), false), 'Sub1 is worse in water that stays');
    assert.ok(C.crop(salt, w('saltE'), false) > 2 * C.crop(plain, w('saltE'), false)); assert.equal(C.crop(salt, w('saltL'), false), C.crop(plain, w('saltL'), false), 'Saltol does not help at flowering'); assert.ok(C.crop(plain, w('saltL'), true) > 2 * C.crop(plain, w('saltL'), false)); assert.ok(C.crop(plain, w('fair'), true) < C.crop(plain, w('fair'), false));
    assert.ok(C.crop(dry, w('dry'), false) > C.crop(plain, w('dry'), false)); assert.match(N.found['dry-12'].text[0], /chưa tìm thấy giống lúa Việt Nam/);
});

test('every run of eight holds the same cards; the first season is mild; the day is the same for everybody', () => {
    const all = (g: Game) => [0, 1, 2].map((p) => Array.from({ length: 7 }, (_, s) => { const x = C.weather(g, s + 1)[p]; return x.kind + (x.days || ''); }).sort().join());
    const want = C.CARDS.map((c) => c.slice().sort().join()); for (let s = 0; s < 200; s++) { const g = C.create({ mode: 'eight' }, s * 7); assert.deepEqual(all(g), want); assert.ok(C.weather(g, 0).every((x) => x.kind === 'fair')); }
    const d = [1, 99].map((s) => C.create({ mode: 'day', n: 20810 }, s)); assert.deepEqual(d[0], d[1]); assert.notDeepEqual(C.create({ mode: 'day', n: 20811 }, 1).seed, d[0].seed); assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17)));
    const f = C.create({ mode: 'eight' }, C.FIRST); assert.deepEqual(C.weather(f, 1).map((x) => x.kind), ['flash', 'fair', 'fair'], 'the first run brings one new thing first');
});

test('a new line has seed for one field until it is harvested; the same cross on the same farm gives the same plants', () => {
    const a = C.create({ mode: 'eight' }, 5), b = C.create({ mode: 'eight' }, 5); assert.deepEqual(C.cross(a, 0, 2)!.kids, C.cross(b, 0, 2)!.kids); assert.equal(C.cross(a, 0, 3), null, 'one at a time'); assert.equal(C.sow(a), null);
    assert.ok(C.readDna(a)); assert.equal(C.readDna(a), false); const l = C.keep(a, 1)!; assert.equal(C.put(a, 0, l.id), -1); assert.equal(C.put(a, 2, l.id), 0, 'the bag moves'); assert.equal(a.plan.filter((q) => q.line === l.id).length, 1);
    C.sow(a); C.put(a, 0, l.id); C.put(a, 1, l.id); assert.equal(a.plan.filter((q) => q.line === l.id).length, 3); assert.equal(C.cross(a, 0, 0), null);
    C.keep(b, -1); assert.equal(b.lines.length, 5); C.cross(b, 0, 3); C.keep(b, 0); assert.equal(C.cross(b, 0, 2), null, 'two crosses a season');
    const eye = C.create({ mode: 'eight' }, 5); C.cross(eye, 0, 2); const k = C.keep(eye, 0)!; assert.equal(k.known.sub, undefined, 'looking does not show the trait'); assert.equal(k.known.salt, 1); C.put(eye, 0, k.id); while (!k.known.sub && !eye.done) C.sow(eye); assert.equal(k.known.sub, 1, 'a flood does');
});

test('breeding pays: a plan that crosses beats one that does not, and any run ends', async () => {
    const { play } = (await import('../../tools/games/rice-breeder-sim.mjs' as string)) as { play(r: Ref, s: number, o: object): Game };
    const mid = (o: object, mode = 'eight') => Array.from({ length: 21 }, (_, i) => play({ mode }, i * 31 + 7, o).total).sort((a, b) => a - b)[10];
    const same = mid({}), clever = mid({ clever: true }), bred = mid({ clever: true, breed: true, read: true, w: 16 }); assert.ok(clever > same * 1.2 && bred > clever * 1.15, `${same} ${clever} ${bred}`);
    const long = play({ mode: 'long' }, 3, { clever: true, breed: true, read: true, w: 16 }); assert.ok(long.done && long.store < 0 && long.got.length > 8 && long.lines.length <= C.KEEP); assert.ok(Number.isInteger(long.total));
});

test('a save opens where it was, is checked, and stays under 32 KB', async () => {
    const { play } = (await import('../../tools/games/rice-breeder-sim.mjs' as string)) as { play(r: Ref, s: number, o: object): Game };
    const g = C.create({ mode: 'eight' }, 77); C.cross(g, 0, 2); C.readDna(g); C.keep(g, 3); C.put(g, 1, 5); C.sow(g); C.put(g, 2, -1); C.put(g, 0, 5, true); C.cross(g, 5, 0);
    const back = C.resume(JSON.parse(JSON.stringify(C.pack(g))))!; assert.deepEqual(back, g);
    const p = C.pack(g); for (const bad of [null, 7, {}, { ...p, seed: -1 }, { ...p, mode: 'x' }, { ...p, log: [[4, 9, 0, 9, 0, 9, 0]] }, { ...p, log: [[2]] }, { ...p, log: [[1, 0, 2], [3, 99]] }, { ...p, log: 'x' }]) assert.equal(C.resume(bad), null);
    assert.equal(C.resume({ ...C.pack(C.create({ mode: 'day', n: 5 })) }, 6), null, 'yesterday’s fields are closed'); assert.ok(C.resume({ ...p, plan: [99, 0, 0, 0, 0, 0] }), 'a wrong plan falls back');
    const k = C.clean({ v: 1, best: 900.7, long: 'x', met: ['sub1', 'nope', 3], now: C.pack(g), sum: 50, plays: 2 }, Object.keys(N.found), 1); assert.equal(k.best, 900); assert.equal(k.long, 0); assert.deepEqual(k.met, ['sub1']); assert.ok(k.now); assert.equal(C.reached(k), 60); assert.equal(C.again(k).now, null); assert.equal(C.again(k).best, 900); assert.equal(C.label(k).level, 2); assert.equal(C.label(null).done, true);
    let most = 0; for (let s = 0; s < 12; s++) most = Math.max(most, JSON.stringify(C.pack(play({ mode: 'long' }, s, { clever: true, breed: true, read: true, w: 16 }))).length); assert.ok(most < 16_000, `${most}`);
});

test('the notebook: two languages, ids for G9K.learn, every page has a source with a link, and only real varieties are named', () => {
    const rows = read(SOURCES).split('\n');
    for (const [id, n] of [...Object.entries(N.tips), ...Object.entries(N.found)]) {
        assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); for (const i of [0, 1]) { assert.ok(n.title[i].length <= 80, id); assert.ok(n.text[i].length > 20 && n.text[i].length <= 500, `${id} ${n.text[i].length}`); }
        const row = rows.find((r) => r.includes('`' + id + '`')); assert.ok(row, id); if (N.found[id]) { assert.match(row!, /\]\(https?:\/\//, id); assert.match(row!, /\[(Đọc|Trích)\]/, id); assert.doesNotMatch(row!, /wikipedia/i); for (const y of n.text[0].match(/\d+(?:,\d+)?%?/g) ?? []) assert.ok(row!.includes(y), `${id}: ${y}`); }
    }
    for (const k of Object.keys(X.HINTS)) { assert.ok(N.tips[k], k); assert.match(X.HINTS[k][0], /\?/, 'Chip asks, never tells'); }
    assert.deepEqual(Object.values(X.REAL), ['AS996', 'OM6976', 'IR64-Sub1', 'FL478', 'Way Rarem']); assert.deepEqual(Object.keys(X.REAL), C.FOUNDER);
    assert.match(N.found['three-ways'].text[0], /chuyển gen/); assert.doesNotMatch(N.found['three-ways'].text.join(), /nguy hiểm|an toàn hơn|dangerous|safer/i);
});
