import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { EDUCATION_GAMES } from '../../src/data/education';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Tìm Chip trong vườn thú: tìm Chip trong đám đông, thẻ về loài có thật. docs/nghiep-vu/132-g-tim-chip-vuon-thu.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-zoo', DIR = 'public/g/chip-zoo/', DOC = 'docs/nghiep-vu/132-g-tim-chip-vuon-thu.md', SOURCES = 'docs/nghiep-vu/132b-nguon-tim-chip-vuon-thu.md';
const CODE = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'view.js', 'game.js'];
type Thing = { k: string; x: number; y: number; v?: number; o?: number; hide?: number };
type Box = [number, number, number, number];
type Scene = { area: string; W: number; H: number; pads: { x: number; y: number; w: number; h: number; k: string }[]; list: Thing[]; chip: Thing; cover: Thing; see: Box };
type Round = { mode: string; seed: number; i: number; ms: number; pen: number; slips: number; hints: number; times: number[]; cards: string[]; replay: number; found: number };
type Kept = { met: Record<string, number>; plays: number; best: number; day: number; daySec: number; seen: number[]; now: Round | null };
type Pair = [string, string];
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    SPECIES: Record<string, { sci: string; src: Pair }>; REGIONS: Record<string, string[]>; IDS: string[]; SCENES: number; TOURS: number; SLIP: number; HINT: number;
    make(seed: number, i: number, shape: string): Scene; route(seed: number): string[]; box(e: Thing): Box; meet(a: Box, b: Box, pad?: number): boolean; pick(m: Scene, x: number, y: number, near?: number): Thing | null; shapeFor(w: number, h: number): string;
    dayOf(ms: number): number; daySeed(day: number): number; create(mode: string, seed: number, replay?: boolean): Round; tick(s: Round, ms: number): void; total(s: Round): number; score(s: Round): number; slip(s: Round): void; hint(s: Round): boolean; find(s: Round, met: Record<string, number>): string | null; next(s: Round): boolean; over(s: Round): boolean; stars(n: number): number;
    encode(seed: number, sec: number): string; decode(t: unknown): { seed: number; sec: number } | null; read(o: unknown): Kept; known(k: Kept, seed: number): boolean; mark(k: Kept, seed: number): void; reached(o: unknown): number; label(o: unknown): { level: number; score: number; done: boolean };
};
const X = require('../../' + DIR + 'text.js') as { ui: Record<string, Pair>; area: Record<string, Pair>; tips: Record<string, { title: Pair; text: Pair }>; names: Record<string, Pair>; cards: Record<string, [Pair, Pair]> };
const SHAPES = ['tall', 'square', 'wide'];

test('the game is on the shelf: address, cover, score order, migration, study notes', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/chip-zoo/index.html'); assert.equal(g.title, 'Tìm Chip trong vườn thú');
    for (const f of ['.png', '.webp', '-320.webp']) assert.ok(existsSync(`public/g/covers/chip-zoo${f}`), f);
    assert.ok(statSync('public/g/covers/chip-zoo.png').size < 110_000);
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'MEMORY']); assert.ok(OWN_GAMES_LOWER_IS_BETTER.has(ID), 'the score is a time'); assert.ok(EDUCATION_GAMES.biology.includes(ID)); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch'));
    const sql = read('prisma/migrations/20270202090000_own_game_chip_zoo/migration.sql'); assert.match(sql, /\('g9k-chip-zoo', 'SHELF', 'ALL', 'REFLEX', 'MEMORY', 'ASC', true\)/); assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
    const notes = JSON.parse(read(`src/data/learn/${ID}.json`)).notes as { id: string; kind: string }[]; assert.deepEqual(notes.filter((n) => n.kind === 'found').map((n) => n.id), C.IDS); assert.equal(notes.length, 24);
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) { const line = read(`src/constants/i18n/${code}.ts`).split(`"owngame.${ID}.title":`)[1]?.slice(0, 120); assert.match(line ?? '', /Chip/, code); }
});

test('no network, no camera, no ads, no storage of its own, and small', () => {
    assert.deepEqual(readdirSync(DIR).sort(), [...CODE, 'notes.js'].sort());
    for (const f of [...CODE, 'notes.js']) {
        const t = read(DIR + f);
        assert.doesNotMatch(t, /WebSocket|\bfetch\s*\(|XMLHttpRequest|sendBeacon|EventSource|localStorage|sessionStorage|import\s*\(|getUserMedia|DeviceOrientation|document\.cookie|\beval\(|innerHTML/, f);
        assert.doesNotMatch(t, /gemini|genai|aistudio|waldo|wally|zookeeper|gacha|loot|\bbet\b/i, f);
        assert.doesNotMatch(t, /cdnjs|unpkg|jsdelivr|googleapis|gstatic/i, f);
    }
    // Địa chỉ ngoài chỉ là nguồn của thẻ, mở khi người chơi bấm.
    for (const f of CODE.filter((x) => x !== 'core.js')) assert.doesNotMatch(read(DIR + f).replaceAll('http://www.w3.org/2000/svg', ''), /https?:\/\//, f);
    assert.match(read(DIR + 'game.js'), /noopener noreferrer/);
    assert.ok(gzipSync(CODE.map((f) => read(DIR + f)).join('\n')).length < 46_000);
});

test('21 real animals, each in the region it lives in, with a name, a card and a source', () => {
    assert.equal(C.IDS.length, 21); assert.deepEqual(Object.keys(C.REGIONS), ['savanna', 'asia', 'arctic', 'antarctic', 'amazon']); assert.equal(new Set(C.IDS.map((id) => C.SPECIES[id].sci)).size, 21);
    // Hai cực không lẫn vào nhau; vẹt châu Mỹ không ở cùng gấu trúc.
    assert.ok(!C.REGIONS.arctic.some((k) => ['emperor', 'adelie', 'weddell'].includes(k))); assert.ok(!C.REGIONS.antarctic.includes('polarbear')); assert.ok(!C.REGIONS.asia.includes('macaw'));
    const src = read(SOURCES), doc = read(DOC);
    for (const id of C.IDS) {
        const s = C.SPECIES[id]; assert.match(s.sci, /^[A-Z][a-z]+ [a-z]+$/, id); assert.match(s.src[1], /^https:\/\//, id); assert.doesNotMatch(s.src[1], /wikipedia/i, id); assert.ok(src.includes(s.src[1]) && src.includes(s.sci), `${id}: ${SOURCES}`);
        const [title, text] = X.cards[id]; for (const p of [X.names[id], title, text]) { assert.equal(p.length, 2, id); for (const t of p) assert.ok(t.trim().length > 1 && !/[!?]{2}|undefined/.test(t), id); }
        assert.ok(text[0].length <= 170 && text[1].length <= 170, `${id}: a card is two short sentences`); assert.ok(title[0].length <= 40 && title[1].length <= 40, id); assert.notEqual(text[0], text[1]);
    }
    assert.match(doc, /ngoài ngưỡng/); assert.match(doc, /25\/12\/2026/);
    for (const [k, p] of Object.entries(X.ui)) { assert.equal(p.length, 2, k); assert.equal(p[0].match(/\{\d\}/g)?.sort().join() ?? '', p[1].match(/\{\d\}/g)?.sort().join() ?? '', k); }
});

test('one seed is one zoo: same for everybody, five regions, every species shown', () => {
    for (const seed of [0, 7, 4242, C.TOURS - 1, C.daySeed(20812)]) {
        assert.deepEqual([...C.route(seed)].sort(), Object.keys(C.REGIONS).sort());
        for (const shape of SHAPES) for (let i = 0; i < 5; i++) {
            const m = C.make(seed, i, shape); assert.deepEqual(m, C.make(seed, i, shape)); assert.equal(m.area, C.route(seed)[i]);
            const seen = new Set(m.list.map((e) => e.k)); for (const k of C.REGIONS[m.area]) assert.ok(seen.has(k), `${seed}/${i}/${shape}: no ${k}`);
            for (const k of C.IDS) if (seen.has(k)) assert.ok(C.REGIONS[m.area].includes(k), `${k} does not live in ${m.area}`);
        }
    }
    const spots = new Set(Array.from({ length: 200 }, (_, s) => { const m = C.make(s, 0, 'tall'); return `${Math.round(m.chip.x / 60)}.${Math.round(m.chip.y / 60)}`; })); assert.ok(spots.size > 40, `${spots.size} hiding places`);
});

test('Chip can always be seen and tapped, stands on a path, and is never in a pen', () => {
    for (let seed = 0; seed < 160; seed++) for (const shape of SHAPES) for (let i = 0; i < 5; i++) {
        const m = C.make(seed, i, shape), at = `${seed}/${i}/${shape}`, c = m.chip;
        assert.equal(m.list.filter((e) => e.k === 'chip').length, 1, at); assert.ok(c.x >= 80 && c.x <= m.W - 80 && c.y >= 90 && c.y <= m.H, at);
        for (const p of m.pads) assert.ok(!(c.x > p.x && c.x < p.x + p.w && c.y > p.y + 1 && c.y < p.y + p.h), `${at}: Chip is in the ${p.k} pen`);
        // Ô cửa luôn trống: không vật nào đứng trước Chip chạm vào đó, trừ chính chỗ nấp (đã đo khi vẽ).
        for (const e of m.list) if (e.k !== 'chip' && e !== m.cover && !e.hide && e.y > c.y) assert.ok(!C.meet(C.box(e), m.see), `${at}: ${e.k} covers Chip’s face`);
        assert.equal(C.pick(m, c.x, c.y - 54)?.k, 'chip', at);
        for (const p of m.pads) for (const e of m.list) if (e.k === p.k && e.y > p.y && e.y < p.y + p.h && e.x > p.x && e.x < p.x + p.w) assert.ok(e.x - p.x > 10, at);
    }
});

test('later scenes are more crowded, and every round has the same crowd', () => {
    const people = (s: number, i: number) => C.make(s, i, 'tall').list.filter((e) => ['adult', 'kid', 'hood'].includes(e.k)).length;
    for (const s of [1, 2, 3]) for (let i = 1; i < 5; i++) assert.ok(people(s, i) > people(s, i - 1) - 4 && people(s, 4) > people(s, 0) + 20);
});

test('the score is the time: wrong taps and hints cost seconds, less is better', () => {
    const s = C.create('tour', 5), met: Record<string, number> = {}; C.tick(s, 12_340); assert.equal(C.score(s), 12); C.slip(s); assert.equal(C.score(s), 12 + C.SLIP); assert.ok(C.hint(s)); assert.equal(C.score(s), 12 + C.SLIP + C.HINT);
    const first = C.find(s, met)!; assert.ok(C.REGIONS[C.route(5)[0]].includes(first)); assert.equal(C.find(s, met), null, 'found once'); C.tick(s, 9_000); C.slip(s); assert.equal(C.hint(s), false); assert.equal(C.score(s), 25, 'the clock stops while the card is read'); assert.deepEqual(s.times, [25.3]);
    for (let i = 1; i < 5; i++) { assert.ok(!C.over(s)); assert.ok(C.next(s)); C.tick(s, 1000); C.find(s, met); } assert.ok(C.over(s)); assert.equal(C.next(s), false); assert.equal(s.cards.length, 5); assert.equal(C.score(s), 29);
    assert.equal(C.score(C.create('tour', 1)), 1, 'a time is never 0'); assert.ok(C.stars(20) > C.stars(80) && C.stars(80) > C.stars(300));
});

test('cards come in a fixed order, the ones not met first: nothing is drawn by lot', () => {
    const met: Record<string, number> = {}; let rounds = 0;
    while (Object.keys(met).length < 21 && rounds < 20) { const s = C.create('tour', 100 + rounds++); for (let i = 0; i < 5; i++) { const id = C.find(s, met)!; met[id] = 1; C.next(s); } }
    assert.equal(rounds, 6, 'six rounds meet all 21 (the savanna has six)');
});

test('challenge codes carry the zoo and the time, and refuse a wrong letter', () => {
    for (const [seed, sec] of [[0, 1], [21, 23], [999_999, 999], [123_456, 87]]) { const code = C.encode(seed, sec); assert.match(code, /^[2-9A-HJ-NP-Z]{7}$/); assert.deepEqual(C.decode(code), { seed, sec }); assert.deepEqual(C.decode(` ${code.toLowerCase().slice(0, 3)}-${code.slice(3)} `), { seed, sec }); }
    assert.equal(C.encode(5, 4000), C.encode(5, 999));
    const good = C.encode(4321, 55); let caught = 0; for (const ch of '23456789ABCDEFGHJKLMNPQRSTUVWXYZ') if (ch !== good[2] && !C.decode(good.slice(0, 2) + ch + good.slice(3))) caught++; assert.ok(caught >= 29, `${caught}/31 wrong letters caught`);
    for (const bad of ['', 'ABC', null, 'OOOOOOO', '1111111', good + 'A']) assert.equal(C.decode(bad), null, String(bad));
});

test('the daily zoo changes at midnight in Vietnam and no code opens it', () => {
    assert.equal(C.dayOf(Date.UTC(2026, 11, 24, 17, 0)) - C.dayOf(Date.UTC(2026, 11, 24, 16, 59)), 1); assert.ok(C.daySeed(C.dayOf(Date.now())) >= C.TOURS);
});

test('the save survives nonsense, keeps a half-played round and remembers zoos already played', () => {
    for (const bad of [null, 5, 'x', [], { met: 7, now: { mode: 'x' } }, { now: { mode: 'tour', seed: -1 } }, { now: { mode: 'tour', seed: 1.5 } }, { now: { mode: 'tour', seed: 3, i: 2, times: [], cards: [] } }]) { const k = C.read(bad); assert.equal(k.now, null); assert.deepEqual(k.met, {}); }
    const s = C.create('tour', 77); C.tick(s, 4000); C.find(s, {}); C.next(s); C.tick(s, 2500); const k = C.read(JSON.parse(JSON.stringify({ met: { lion: 1, dragon: 1 }, best: 40, now: s }))); assert.deepEqual(k.met, { lion: 1 }); assert.equal(k.now!.i, 1); assert.equal(C.total(k.now!), 6.5);
    assert.deepEqual(C.label({ now: s }), { level: 2, score: 7, done: false }); assert.equal(C.label(null).done, true); assert.equal(C.label({ now: { ...C.create('daily', C.daySeed(1)) } }).done, true, 'yesterday’s zoo is over');
    assert.equal(C.known(k, 77), false); C.mark(k, 77); assert.ok(C.known(k, 77)); for (let i = 0; i < 100; i++) C.mark(k, 1000 + i); assert.ok(k.seen.length <= 60); assert.ok(JSON.stringify(k).length < 2000);
    assert.ok(C.reached({ met: { lion: 1, tiger: 1 } }) > C.reached({ met: { lion: 1 } }));
});

test('a round is reported once, and a zoo played before is sent without a time', () => {
    const js = read(DIR + 'game.js'), n = (r: RegExp) => js.match(r)?.length ?? 0;
    assert.equal(n(/G9K\.roundStart\(/g), 1); assert.match(js, /inRound = true; G9K\.roundStart\(\)/); assert.match(js, /if \(inRound\) \{ inRound = false; G9K\.roundEnd\(\); \}/); assert.match(js, /if \(counts\) G9K\.roundEnd\(sec\); else G9K\.roundEnd\(\);/); assert.equal(n(/G9K\.roundEnd\(/g), 3);
    assert.match(js, /if \(document\.hidden\) return;/, 'the clock stops with the tab'); assert.match(js, /G9K\.ready\(\)/);
});
