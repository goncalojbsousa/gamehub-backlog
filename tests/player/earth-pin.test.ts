import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { EDUCATION_GAMES } from '../../src/data/education';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Thả Ghim Trái Đất: bản đồ, điểm theo khoảng cách, đề chung mỗi ngày. docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-earth-pin', DIR = 'public/g/earth-pin/', DOC = 'docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md', SOURCES = 'docs/nghiep-vu/106b-nguon-chip-tha-ghim.md';
const CODE = ['index.html', 'game.css', 'places.js', 'notes.js', 'core.js', 'art.js', 'map.js', 'game.js', 'map/coast.js'].map((f) => DIR + f);
type Pair = [string, string];
type Place = { at: [number, number]; r: number; name: Pair; where: Pair; land: Pair; life: Pair; fact: Pair };
type Round = { i: number; total: number; clues: number; seen: boolean; kind: string; deck: string[]; phase?: string; log: { id: string; clues: number; res: { pin: number[]; pts: number }[] }[] };
type Kept = { v: 1; plays: number; now: unknown; stars: Record<string, number>; best: Record<string, number>; seen: Record<string, number>; day: { n: number; first: number; best: number; marks: number[] } };
const require = createRequire(import.meta.url);
const D = require('../../' + DIR + 'places.js') as { PLACES: Record<string, Place>; JOURNEYS: { id: string; name: Pair; list: string[]; far?: number }[]; IDS: string[] };
const C = require('../../' + DIR + 'core.js') as {
    ROUND: number; FULL: number; km(a: number[], b: number[]): number; way(a: number[], b: number[], n: number): number[][]; off(id: string, pin: number[]): number; points(away: number, clues: number, far?: number): number; grade(away: number, far?: number): number; stars(n: number): number;
    dayOf(ms: number): number; daily(day: number): string[]; free(seed: number): string[]; clean(o: unknown): Kept; keep(s: Kept, kind: string, id: string | undefined, total: number, marks: number[], day: number): Kept; saw(s: Kept, id: string, pts: number): void; nextJourney(s: Kept): { id: string };
    resume(o: unknown, today: number): Round | null; pack(s: Round): unknown; reached(s: unknown): number; again(s: Kept): Kept;
};
const A = require('../../' + DIR + 'art.js') as { card(id: string, full: boolean): string; IDS: string[] };
const N = require('../../' + DIR + 'notes.js') as { tips: Record<string, { title: Pair; text: Pair }>; found: Record<string, { title: Pair; text: Pair }>; tipFor(id: string): string; SAY: Record<string, Pair> };
const EarthMap = require('../../' + DIR + 'map/coast.js') as { land: string; lakes: string; rivers: string };

/** The packed coast back to rings of [longitude, latitude]. */
function rings(text: string): number[][][] {
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    return text.split(' ').map((s) => { let k = 0, x = 0, y = 0; const out: number[][] = []; const n = () => { let v = 0, b = 0, d; do { d = ABC.indexOf(s[k++]); v |= (d & 31) << b; b += 5; } while (d & 32); return v & 1 ? -(v + 1) / 2 : v / 2; }; while (k < s.length) { x += n(); y += n(); out.push([x / 100, y / 100]); } return out; });
}
const inside = (r: number[][], x: number, y: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

test('the game is in the catalogue with its files, cover, skill, subject, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/earth-pin/index.html');
    for (const f of [...CODE, DIR + 'chip.svg', DIR + 'friend.svg', DOC, SOURCES, 'public/g/covers/earth-pin.png', 'public/g/covers/earth-pin.webp', 'public/g/covers/earth-pin-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(read(DIR + 'game.js').includes(`'${g.title}'`)); assert.ok(statSync('public/g/covers/earth-pin.png').size < 160_000);
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['MEMORY', 'LOGIC']); assert.ok(EDUCATION_GAMES.geography.includes(ID)); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270127020000_own_game_earth_pin/migration.sql'), /\('g9k-earth-pin', 'SHELF', 'ALL', 'MEMORY', 'LOGIC', 'DESC', true\)/);
});

test('weight: the first screen under 350 kB, the whole map under 470 kB', () => {
    const scripts = [...read(CODE[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js');
    const zip = (f: string) => gzipSync(readFileSync(DIR + f)).length, ground = statSync(DIR + 'map/ground.webp').size, fine = statSync(DIR + 'map/ground-fine.webp').size;
    const first = ['index.html', 'game.css', '../shell.css', 'chip.svg', ...scripts, ...fonts].reduce((n, f) => n + zip(f), 0) + ground;
    assert.ok(first < 350_000, `${first} bytes`); assert.ok(zip('map/coast.js') + ground + fine < 470_000, 'map budget');
    assert.doesNotMatch(read(CODE[0]), /ground-fine/, 'the fine ground waits until the player zooms in');
});

test('no network, no ads, nothing Game9K does not allow', () => {
    for (const f of CODE) {
        const text = read(f).replaceAll('http://www.w3.org/2000/svg', '');
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        if (f.endsWith('coast.js')) continue;
        assert.doesNotMatch(text, /quỷ|demon|\bghosts?\b|(?<![\p{L}])ma(?![\p{L}])|(?<![\p{L}])giết|\bkill|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|chỉ còn|nobel|UFO|bí ẩn|Đã kiểm chứng|geoguessr/iu, f);
    }
});

test('the map has no country borders, and Hoàng Sa and Trường Sa carry the name of Viet Nam', () => {
    const build = read('tools/games/earth-pin-map.mjs'), js = read(DIR + 'map.js');
    assert.doesNotMatch(build, /load\('[^']*(admin|boundary|disputed|country|countries)/i);
    assert.deepEqual([...build.matchAll(/load\('([^']+)'\)/g)].map((m) => m[1]).sort(), ['ne_10m_land', 'ne_10m_minor_islands', 'ne_50m_lakes', 'ne_50m_rivers_lake_centerlines']);
    for (const s of ['Quần đảo Hoàng Sa (Việt Nam)', 'Quần đảo Trường Sa (Việt Nam)', 'Hoàng Sa (Việt Nam)', 'Trường Sa (Việt Nam)', 'Biển Đông', 'East Sea']) assert.ok(js.includes(s), s);
    for (const f of CODE) assert.doesNotMatch(read(f), /South China Sea|Biển Nam Trung Hoa|Nam Hải|Paracel|Spratly|Tây Sa|Nam Sa/i, f);
    const land = rings(EarthMap.land), near = (b: number[]) => land.filter((r) => r[0][0] > b[0] && r[0][0] < b[2] && r[0][1] > b[1] && r[0][1] < b[3]).length;
    assert.ok(near([110.9, 15.6, 113.1, 17.3]) >= 5, 'islets of Hoàng Sa'); assert.ok(near([111.3, 6.8, 116.2, 12.1]) >= 5, 'islets of Trường Sa');
});

test('fifty places, each in one journey, each with a drawing and words in two languages', () => {
    assert.equal(D.IDS.length, 50); assert.equal(D.JOURNEYS.length, 10); for (const j of D.JOURNEYS) assert.equal(j.list.length, C.ROUND);
    assert.deepEqual(D.JOURNEYS.flatMap((j) => j.list).sort(), [...D.IDS].sort()); assert.deepEqual([...A.IDS].sort(), [...D.IDS].sort());
    const sources = read(SOURCES);
    for (const id of D.IDS) {
        const p = D.PLACES[id]; assert.ok(Math.abs(p.at[0]) < 84 && Math.abs(p.at[1]) <= 180 && p.r > 0, id);
        for (const k of ['name', 'where', 'land', 'life', 'fact'] as const) for (const i of [0, 1]) { assert.ok(p[k][i].length > 3 && p[k][i].length <= 170, `${id} ${k}: ${p[k][i].length}`); }
        // The first two clues do not say the answer, nor its country.
        for (const i of [0, 1]) { const said = (p.land[i] + ' ' + p.life[i]).toLowerCase(), name = p.name[i].toLowerCase().replace(/^(đỉnh|núi lửa|núi đá|núi|đảo|hồ|sa mạc|vịnh hẹp|vịnh|thác|rãnh|kênh đào|quần đảo|hẻm núi) /, ''); assert.ok(!said.includes(name), `${id} tells its name`); }
        assert.notEqual(A.card(id, false), A.card(id, true), `${id}: the second clue shows something new`); assert.doesNotMatch(A.card(id, true), /undefined|NaN/);
        assert.ok(sources.includes(p.name[0].replace(/^(Đỉnh|Hẻm núi|Núi lửa|Núi đá|Núi|Cánh đồng muối|Sông băng|Rừng mưa|Rạn san hô|Kim tự tháp|Cối xay gió|Kênh đào|Rãnh|Đầm lầy|Đồng cỏ|Đồng bằng|Rừng ngập mặn|Vùng núi|Đảo|Hồ|Quần đảo|Sa mạc|Thác|Vườn quốc gia|Vịnh hẹp|Thị trấn|Rừng|Dãy|Vùng) /, '').split(/[,(]/)[0].trim()), `${id} has no source row`);
    }
});

test('places on land are on the drawn land, those at sea are not', () => {
    const land = rings(EarthMap.land), on = (id: string) => { const [y, x] = D.PLACES[id].at; return land.reduce((n, r) => n + (inside(r, x, y) ? 1 : 0), 0) % 2 === 1; };
    for (const id of ['everest', 'gobi', 'fuji', 'borneo', 'sahara', 'serengeti', 'victoria', 'madagascar', 'namib', 'iceland', 'alps', 'grand-canyon', 'yellowstone', 'denali', 'amazon', 'machu-picchu', 'uyuni', 'uluru', 'new-zealand', 'new-guinea', 'giza', 'eiffel', 'angkor', 'saola', 'panda', 'okapi', 'monarch', 'fansipan', 'phong-nha', 'tram-chim', 'okavango']) assert.ok(on(id), id);
    for (const id of ['mariana', 'barrier-reef']) assert.ok(!on(id), id);
});

test('distance and points', () => {
    assert.ok(Math.abs(C.km([21.03, 105.85], [48.86, 2.35]) - 9195) < 30, 'Hà Nội to Paris'); assert.ok(C.km([0, 179], [0, -179]) < 223, 'over the date line');
    const w = C.way([10, 170], [10, -170], 20); assert.ok(w.every((p, i) => !i || Math.abs(p[1] - w[i - 1][1]) < 5)); assert.ok(w.at(-1)![1] > 180);
    assert.equal(C.off('sahara', [25, 5]), 0); assert.equal(C.points(0, 1), 1000); assert.equal(C.points(0, 2), 900); assert.equal(C.points(0, 3), 750);
    let last = 1001; for (let k = 0; k <= 20000; k += 250) { const p = C.points(k, 1); assert.ok(Number.isInteger(p) && p < last || p <= 10 && p <= last, String(k)); last = p; }
    assert.deepEqual([C.grade(0), C.grade(300), C.grade(1500), C.grade(9000)], [0, 1, 2, 3]); assert.deepEqual([5000, 3000, 1500, 400].map(C.stars), [3, 2, 1, 0]);
});

test('the deck of the day is the same for everybody, changes at midnight in Viet Nam, and brings every place once in ten days', () => {
    for (let t = 2080; t < 2110; t++) { const all: string[] = []; for (let k = 0; k < 10; k++) { const d = C.daily(t * 10 + k); assert.equal(new Set(d).size, 5); assert.deepEqual(d, C.daily(t * 10 + k)); all.push(...d); } assert.equal(new Set(all).size, 50); }
    assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17, 0)));
    for (let i = 0; i < 200; i++) assert.equal(new Set(C.free(i * 77)).size, 5);
});

test('what is kept is one small object, survives nonsense, and the first score of the day stays', () => {
    for (const bad of [null, 4, 'x', [], { v: 2 }, { v: 1, best: 3, seen: 'a', day: { marks: 'q' } }, { v: 1, best: { nowhere: 9 }, seen: { everest: 1e9 } }]) { const s = C.clean(bad); assert.equal(s.v, 1); assert.deepEqual(s.best, {}); }
    const s = C.clean(null); C.keep(s, 'day', undefined, 3000, [0, 1, 2, 3, 1], 20810); C.keep(s, 'day', undefined, 4500, [0, 0, 0, 0, 0], 20810); assert.deepEqual(s.day, { n: 20810, first: 3000, best: 4500, marks: [0, 1, 2, 3, 1] });
    C.keep(s, 'journey', 'asia', 4000, [], 20810); C.keep(s, 'journey', 'asia', 10, [], 20810); assert.equal(s.best.asia, 4000); D.IDS.forEach((id) => C.saw(s, id, 500)); assert.deepEqual(C.clean(JSON.parse(JSON.stringify(s))), s); assert.ok(JSON.stringify(s).length < 2500); assert.equal(C.nextJourney(s).id, 'viet-nam');
});

test('a round half played comes back from its pins, counted again by the rules; anything odd is left out', () => {
    const day = 20810, deck = C.daily(day), pins = [[12.5, 40, 1], [-70, 179.5, 3]], r = C.resume({ kind: 'day', day, clues: 2, seen: false, pins }, day)!;
    assert.deepEqual([r.i, r.clues, r.seen, r.log.map((l) => l.id)], [2, 2, false, deck.slice(0, 2)]); assert.equal(r.total, pins.reduce((n, [a, b, c], i) => n + C.points(C.off(deck[i], [a, b]), c), 0));
    assert.deepEqual(C.resume(JSON.parse(JSON.stringify(C.pack({ ...r, phase: 'look' }))), day), r, 'kept and opened again it is the same round');
    const shown = C.resume({ kind: 'journey', id: 'asia', clues: 1, seen: true, pins: [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]] }, day)!; assert.equal(shown.i, 4, 'the last answer is on the screen');
    for (const bad of [null, 3, {}, { kind: 'day', day: day - 1, clues: 1, pins: [] }, { kind: 'two', clues: 1, pins: [] }, { kind: 'journey', id: 'moon', clues: 1, pins: [] }, { kind: 'journey', id: 'asia', clues: 9, pins: [] }, { kind: 'journey', id: 'asia', clues: 1, pins: [[999, 0, 1]] }, { kind: 'journey', id: 'asia', clues: 1, pins: ['x'] }, { kind: 'journey', id: 'asia', clues: 1, seen: true, pins: [] }, { kind: 'journey', id: 'asia', clues: 1, pins: [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]] }]) assert.equal(C.resume(bad, day), null, JSON.stringify(bad));
});

test('the save says how far the player is, takes the old one in, and starting over keeps bests and notebook', () => {
    const old = { v: 1, plays: 9, best: { asia: 4100, africa: 1600 }, seen: { fuji: 700, everest: 0 }, day: { n: 20810, first: 3000, best: 3100, marks: [1, 2] } }, s = C.clean(old);
    assert.deepEqual(s.stars, { asia: 3, africa: 1 }); assert.equal(C.reached(old), 402); assert.equal(C.reached(null), 0);
    const f = C.again(s); assert.deepEqual([f.stars, f.best, f.seen, f.day.first, f.now], [{}, old.best, old.seen, 3000, null]); assert.deepEqual(C.clean(JSON.parse(JSON.stringify(f))).stars, {}, 'the stars do not come back from the bests'); assert.equal(C.nextJourney(f).id, 'viet-nam');
    const js = read(DIR + 'game.js'); assert.match(js, /G9K\.load\(\{ old: 'g9k_earth_pin_v1', progress: EarthCore\.reached \}\)/); assert.doesNotMatch(js, /localStorage|document\.cookie/);
});

test('notes fit the study notebook: at most sixty, each place and each tip', () => {
    const all = { ...N.tips, ...N.found }; assert.equal(Object.keys(all).length, Object.keys(N.tips).length + 50); assert.ok(Object.keys(all).length <= 60);
    for (const [id, n] of Object.entries(all)) { assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); for (const i of [0, 1]) { assert.ok(n.title[i].length <= 80, id); assert.ok(n.text[i].length <= 500, id); } }
    for (const id of D.IDS) { assert.ok(N.tips[N.tipFor(id)], id); assert.ok(N.SAY[N.tipFor(id)], id); }
});

test('a round is told once, with a score only for one player who finished', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(s\.total\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 2, 'leaving early; two players'); assert.match(js, /function drop\(at\) \{[^}]*begin\(\)/, 'a round opened again starts with the first pin'); assert.match(js, /G9K\.ready\(\)/);
});
