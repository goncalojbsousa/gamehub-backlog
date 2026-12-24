import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import vm from 'node:vm';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { EDUCATION_GAMES } from '../../src/data/education';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip tìm hiểu Thoát Vị: chăm đĩa đệm L4–L5 qua một ngày. docs/nghiep-vu/120-chip-tim-hieu-thoat-vi.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-spine-disc', DIR = 'public/g/chip-spine-disc/', DOC = 'docs/nghiep-vu/120-chip-tim-hieu-thoat-vi.md', SOURCES = 'docs/nghiep-vu/120b-nguon-thoat-vi.md';
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const FILES = [...['index.html', 'game.css', 'core.js', 'art.js', 'notes.js', 'game.js'], ...LANGS.map((l) => `locales/${l}.js`)].map((f) => DIR + f);
type Case = { who: string; at: string; h: number; kind: 'pose' | 'lift' | 'rest'; opts?: string[]; cells?: number; breaks?: number; night?: boolean };
type Input = string | { knees: number; near: number } | number[];
type Told = { ease: number; wet: number; pts: number; mpa: number; water: number; worst: boolean };
type State = { list: string[]; i: number; water: number; score: number; log: number[] };
type Kept = { stars: number[]; best: number[]; done: number[]; met: Record<string, number>; plays: number };
const require = createRequire(import.meta.url);
const C = require('../../' + DIR + 'core.js') as {
    MPA: Record<string, number>; CASES: Record<string, Case>; DAYS: string[][]; LONG: number; rel(p: string): number; dayOf(ms: number): number; longDay(n: number): string[]; create(d: number, seed?: number): State; now(s: State): Case | null;
    soak(w: number, mpa: number, h: number): number; longest(cells: number, at: number[]): number; ideal(c: Case): number; weigh(c: Case, w: number, i: unknown): Told | null; play(s: State, i: unknown): Told | null; bestInput(c: Case): Input; top(d: number, seed?: number): number; stars(n: number, max: number): number;
    read(o: unknown): Kept; next(k: Kept): number; open(k: Kept, d: number): boolean; reached(o: unknown): number; label(o: unknown): { level: number; score: number; done: boolean }; again(o: unknown): Kept;
};
const A = require('../../' + DIR + 'art.js') as { POSE: Record<string, Record<string, number>>; LOOK: Record<string, unknown>; SKY: Record<string, unknown> };
const N = require('../../' + DIR + 'notes.js') as Record<'found' | 'tips', Record<string, { title: string[]; text: string[]; source?: string; care?: string[] }>>;
type Text = { ui: Record<string, string>; pose: Record<string, string>; days: string[]; cases: Record<string, string>; hints: Record<string, string>; notes?: Record<string, string[]> };
const words = (l: string): Text => { let t: Text | null = null; vm.runInNewContext(read(`${DIR}locales/${l}.js`), { SpineText: (x: Text) => { t = x; } }); return t!; };

test('the game is in the catalogue with its files, cover, skill, subject, controls, name and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/chip-spine-disc/index.html'); assert.equal(g.title, 'Chip tìm hiểu Thoát Vị'); assert.match(g.description, /đĩa đệm/);
    for (const f of [...FILES, DOC, SOURCES, ...['.png', '.webp', '-320.webp'].map((x) => 'public/g/covers/chip-spine-disc' + x)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/chip-spine-disc.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MEMORY']); assert.ok(EDUCATION_GAMES.health.includes(ID)); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const l of LANGS) assert.ok(read(`src/constants/i18n/${l}.ts`).includes(`"owngame.${ID}.title":\n        ${JSON.stringify(words(l).ui.title)}`), l);
    assert.match(read('prisma/migrations/20270128100000_own_game_chip_spine_disc/migration.sql'), /\('g9k-chip-spine-disc', 'SHELF', 'ALL', 'LOGIC', 'MEMORY', 'DESC', true\)/);
});

test('the SDK loads first; the licence of the fonts is there; one language with everything is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6); assert.match(read(FILES[0]), /SIL Open Font License/); assert.match(read('public/g/chip-courier/licenses.txt'), /Baloo 2 - SIL Open Font License 1\.1/); assert.match(read(DOC), /SIL OFL 1\.1/);
    const gz = ['index.html', 'game.css', '../shell.css', '../chip-kit.js', 'locales/hi.js', ...scripts, ...fonts].map((f) => gzipSync(readFileSync(DIR + f)).length).reduce((a, b) => a + b, 0);
    assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('no network, no camera or microphone, no ads, no countdown, nothing left to chance', () => {
    for (const f of FILES) for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\/(?!www\.w3\.org\/2000\/svg)/i, /setInterval/, /getUserMedia/, /mediaDevices/, /localStorage/, /Math\.random/]) assert.doesNotMatch(read(f), banned, `${f} has ${banned}`);
});

test('gentle, honest words: no scare, no medical claim, no illness name outside the rules', () => {
    for (const f of [...FILES, 'src/data/own-games.ts']) assert.doesNotMatch(f.startsWith('src') ? ownGames.find((x) => x.id === ID)!.description : read(f), /chuẩn y khoa|ngay lập tức gây|Đã kiểm chứng|ung thư|\bcancer|40 phút|40 minutes|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|máu|\bblood|đừng bỏ lỡ/iu, f);
    const vi = words('vi').ui.safe, en = words('en').ui.safe;
    assert.equal(vi, 'Game không thay cho bác sĩ. Nếu đau lưng kèm tê hay yếu chân, tê vùng mông hoặc bẹn, hoặc khó đi tiểu, cần đi khám ngay.');
    for (const id of ['herniation', 'see-doctor']) assert.deepEqual(N.found[id].care, [vi, en]);
    const js = read(DIR + 'game.js'); assert.ok((js.match(/'fine safe'/g) ?? []).length >= 3, 'home, pause and result all carry the safety line'); assert.match(js, /free = \{ herniation: 1, 'see-doctor': 1/);
    assert.match(read(SOURCES), /Chờ bác sĩ hoặc tiến sĩ xác nhận/); assert.match(words('vi').ui.about, /một người lớn/);
});

test('all twelve languages say everything, with the same gaps to fill, and Chip keeps its name', () => {
    const vi = words('vi'), keys = (o: object) => Object.keys(o).sort();
    for (const l of LANGS) {
        const t = words(l); for (const k of ['ui', 'pose', 'cases', 'hints'] as const) assert.deepEqual(keys(t[k]), keys(vi[k]), `${l} ${k}`); assert.equal(t.days.length, 5);
        for (const [k, v] of Object.entries(t.ui)) { assert.ok(v.trim(), `${l} ${k}`); assert.equal(v.includes('{0}'), vi.ui[k].includes('{0}'), `${l} ${k}`); }
        assert.match(t.ui.title, /Chip/, l); for (const n of ['460', '340', '360', '220']) assert.ok(t.ui.wLift.includes(n), `${l} ${n}`);
        if (l === 'vi' || l === 'en') assert.equal(t.notes, undefined); else { assert.deepEqual(keys(t.notes!), keys({ ...N.found, ...N.tips }), l); for (const [id, v] of Object.entries(t.notes!)) assert.ok(v.length === 2 && v[0].length > 1 && v[1].length > 15, `${l} ${id}`); }
    }
    assert.deepEqual(keys(vi.cases), keys(C.CASES)); for (const c of Object.values(C.CASES)) for (const p of c.opts ?? []) assert.ok(vi.pose[p] && A.POSE[p], p);
    for (const c of Object.values(C.CASES)) { assert.ok(A.LOOK[c.who], c.who); assert.ok(A.SKY[c.at], c.at); }
});

test('the pressures are the ones of the source table, and the notes quote the same numbers in every language', () => {
    assert.deepEqual(Object.fromEntries(Object.keys(C.MPA).map((p) => [p, C.rel(p)])), { lie: 20, lean: 60, sit: 92, stand: 100, walk: 118, hunch: 166, bend: 220, near: 220, far: 360, knees: 340, round: 460 });
    const doc = read(SOURCES); for (const [p, v] of Object.entries(C.MPA)) assert.match(doc, new RegExp(`\\| ${v.toFixed(2).replace('.', ',')} \\| ${C.rel(p)} \\|`), p);
    const say: Record<string, string[]> = { sitting: ['92', '100', '166', '1999'], 'lift-knees': ['20', '460', '340'], 'hold-close': ['60', '360', '220'], 'one-person': ['1999', 'L4–L5', '100'], height: ['19'], sponge: ['8'], 'tip-bend': ['220'], 'tip-sit': ['60'] };
    for (const [id, list] of Object.entries(say)) { const all = [...(N.found[id] ?? N.tips[id]).text, ...LANGS.slice(2).map((l) => words(l).notes![id][1])]; for (const text of all) for (const n of list) assert.ok(text.includes(n), `${id} ${n}: ${text}`); }
    for (const [id, n] of Object.entries(N.found)) assert.ok(n.source, id);
});

test('a lighter choice always scores more, whole points, and wrong input changes nothing', () => {
    for (const [id, c] of Object.entries(C.CASES)) {
        const best = C.weigh(c, 70, C.bestInput(c))!; assert.equal(best.ease, 100, id); assert.ok(Number.isInteger(best.pts) && best.pts <= 150);
        if (c.kind === 'pose') { const order = [...c.opts!].sort((a, b) => C.MPA[a] - C.MPA[b]).map((o) => C.weigh(c, 70, o)!); for (let i = 1; i < order.length; i++) { assert.ok(order[i].pts < order[i - 1].pts, id); assert.ok(order[i].water <= order[i - 1].water, id); } assert.ok(order.at(-1)!.worst); }
        const s = C.create(0); s.list = [id]; for (const bad of [null, undefined, 'fly', 7, {}, { knees: 2, near: 0 }, { knees: NaN, near: 0 }, [0, 0], [-1], [99], [0.5], [1, 2, 3, 4, 5]]) { assert.equal(C.play(s, bad), null, `${id} ${JSON.stringify(bad)}`); assert.equal(s.i, 0); }
    }
    const lift = C.CASES.fruit; let last = -1; for (const k of [0, 0.25, 0.5, 0.75, 1]) { const r = C.weigh(lift, 80, { knees: k, near: k })!; assert.ok(r.pts > last); last = r.pts; }
});

test('breaks spread out beat breaks side by side', () => {
    const c = C.CASES.lessons; assert.equal(C.longest(8, []), 8); assert.equal(C.longest(8, [2, 5]), 2); assert.equal(C.longest(8, [0, 1]), 6);
    let best = 99; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) best = Math.min(best, C.longest(8, [a, b])); assert.equal(C.ideal(c), best);
    assert.ok(C.weigh(c, 90, [2, 5])!.pts > C.weigh(c, 90, [1, 5])!.pts); assert.ok(C.weigh(c, 90, [1, 5])!.pts > C.weigh(c, 90, [0, 1])!.pts); assert.equal(C.weigh(c, 90, [])!.ease, 0);
});

test('lying down fills the disc with water, loads empty it, always between 0 and 100', () => {
    assert.ok(C.soak(40, C.MPA.lie, 8) > 90); assert.ok(C.soak(90, C.MPA.stand, 2) < 90); assert.ok(C.soak(90, C.MPA.hunch, 2) < C.soak(90, C.MPA.sit, 2));
    for (const w of [0, 50, 100]) for (const p of Object.values(C.MPA)) for (const h of [0.2, 3, 8]) { const v = C.soak(w, p, h); assert.ok(v >= 0 && v <= 100); }
});

test('days: the best way gives three stars, the heaviest gives none, and no way beats top()', () => {
    for (let d = 0; d < 5; d++) {
        const max = C.top(d, 20811), low = C.create(d, 20811), mix = C.create(d, 20811); let n = 0;
        for (let c = C.now(low); c; c = C.now(low)) C.play(low, c.kind === 'pose' ? [...c.opts!].sort((a, b) => C.MPA[b] - C.MPA[a])[0] : c.kind === 'lift' ? { knees: 0, near: 0 } : []);
        for (let c = C.now(mix); c; c = C.now(mix)) C.play(mix, c.kind === 'pose' ? c.opts![n++ % 3] : c.kind === 'lift' ? { knees: 0.5, near: 1 } : [0, 4]);
        assert.equal(C.stars(max, max), 3); assert.equal(C.stars(low.score, max), 0, `day ${d}: ${low.score}/${max}`); assert.ok(low.score < mix.score && mix.score < max, `day ${d}`); assert.equal(C.play(mix, 'sit'), null, 'the day is over');
    }
    for (const list of C.DAYS) { assert.ok(list.length >= 6); assert.ok(C.CASES[list.at(-1)!].night); assert.equal(new Set(list.map((k) => C.CASES[k].kind)).size >= 2, true); }
});

test('the long day: the same for everybody, changes at midnight in Vietnam, ten different jobs that end at night', () => {
    assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17, 0))); assert.deepEqual(C.longDay(20811), C.longDay(20811)); assert.notDeepEqual(C.longDay(20811), C.longDay(20812));
    for (let n = 20800; n < 20900; n++) { const l = C.longDay(n); assert.equal(new Set(l).size, 10); assert.deepEqual(l.map((k) => !!C.CASES[k].night), [...Array(9).fill(false), true]); }
});

test('one day is one round: opened once in the code, closed once with points and once without; saved through the SDK', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(pts\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /G9K\.learn\(id\)/); assert.match(js, /G9K\.load\(\{ progress: C\.reached, show: C\.label \}\)/); assert.match(js, /restart: true/);
    const k = C.read({ stars: [3, 9, 'x'], best: [800, -4, 2.5], done: [1, 1], met: { sponge: 1, 'Bad Id': 1 }, plays: 4 }); assert.deepEqual([k.stars, k.best, k.done, k.met, k.plays], [[3, 0, 0, 0, 0], [800, 0, 0, 0, 0], [1, 1, 0, 0, 0], { sponge: 1 }, 4]);
    for (const bad of [null, 5, 'x', [], { stars: null, met: 3 }]) assert.equal(C.next(C.read(bad)), 0); assert.equal(C.next(k), 2); assert.deepEqual([0, 1, 2, 3].map((d) => C.open(k, d)), [true, true, true, false]);
    assert.ok(C.reached(k) > C.reached(null)); assert.deepEqual(C.label(k), { level: 3, score: 800, done: false }); assert.equal(C.label(null).done, true); assert.equal(C.label({ done: [1, 1, 1, 1, 1] }).done, true); assert.deepEqual([C.again(k).best[0], C.again(k).done[0], C.again(k).met], [800, 0, {}]);
});
