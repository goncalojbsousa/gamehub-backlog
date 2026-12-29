import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { solve as solveBoard } from '../../tools/games/nerve-path-levels.mjs';

// Chip Nối Đường Thần Kinh: nối đường tín hiệu của hệ thần kinh. docs/nghiep-vu/88-nerve-path.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-nerve-path', DIR = 'public/g/nerve-path/', DOC = 'docs/nghiep-vu/88-nerve-path.md', SOURCES = 'docs/nghiep-vu/88b-nguon-he-than-kinh.md';
const FILES = ['index.html', 'game.css', 'levels.js', 'core.js', 'text.js', 'art.js', 'lab.js', 'game.js'].map((f) => DIR + f);

type Pair = [string, string];
type Leg = { from: string; to: string; key: string };
type Board = { cases: string[]; at: Record<string, number>; block: Record<number, true>; legs: Leg[]; lines: (number[] | null)[]; wrap: Record<number, true>; loose: { from: string; cells: number[] } | null; routes: { of: string; via: string[]; legs: number[] }[]; limit: number[]; par: number; sheaths: number; answer: number[][]; goodWrap: number[] };
type State = { day: number; turn: number; got: number[]; best: number[]; turns: number[]; learned: Record<string, string>; lab: Record<string, boolean> };
const require = createRequire(import.meta.url);
const N = require('../../' + DIR + 'core.js') as {
    W: number; H: number; NODES: Record<string, string>; CASES: Record<string, { learned?: boolean; routes: { via: string[]; syn: number }[] }>; CASE_IDS: string[]; DAYS: { id: string; list: string[][] }[]; LAB: [string, number][]; MAX_STARS: number;
    xy(c: number): [number, number]; near(a: number, b: number): boolean; board(d: number, i: number, flip?: boolean): Board; begin(b: Board, c: number): string; move(b: Board, c: number): string; lift(b: Board): void; used(b: Board): number;
    wrap(b: Board, c: number, on?: boolean): string; wrapsLeft(b: Board): number; joined(b: Board): boolean; times(b: Board): (number | null)[]; inTime(b: Board): boolean; stars(b: Board): number; hint(b: Board): string; clear(b: Board): void; snap(b: Board): string; restore(b: Board, t: string): void;
    fresh(): State; score(s: State): number; dayStars(s: State, d: number): number; next(s: State): number; dayDone(s: State): boolean; open(s: State, d: number): boolean; finish(s: State, i: number, n: number, cases: string[], day?: string): { gained: number; first: string[] }; known(s: State): number; labOpen(s: State): string[]; start(s: State, d: number): boolean; endDay(s: State): { score: number; record: boolean; opens: number } | null; save(s: State): string; load(t: string | null): State | null;
    pupilWidth(l: number): number; pitch(x: number): number; cochleaPlace(hz: number): number;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: Pair; NODES: Record<string, Pair>; CASES: Record<string, { title: Pair; ask: Pair; fact: Pair }>; LAB: Record<string, { title: Pair; say: Pair; fact: Pair; scale: Pair }>; CARE: [Pair, string][]; MODEL: Pair[]; DAYS: Record<string, Pair>; SHORT: Record<string, Pair>; AREAS: Record<string, Pair> };
const all = <R>(fn: (d: number, i: number) => R) => N.DAYS.flatMap((day, d) => day.list.map((_, i) => fn(d, i)));
/** Draws the known answer the way a finger does. */
function draw(b: Board, wrap = true) {
    b.legs.forEach((l, k) => { N.begin(b, b.at[l.from]); for (const c of b.answer[k]) assert.equal(N.move(b, c), 'step', `${b.cases} ${l.key} ${c}`); assert.equal(N.move(b, b.at[l.to]), 'joined'); N.lift(b); });
    if (wrap) b.goodWrap.forEach((c) => assert.equal(N.wrap(b, c, true), 'on'));
}

test('in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g); assert.equal(g.title, 'Chip Nối Đường Thần Kinh'); assert.equal(g.title, X.TITLE[0]); assert.equal(g.url, '/g/nerve-path/index.html');
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, g.url); assert.equal(playPath(ID), '/play/g9k-nerve-path');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']); assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse']); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const f of [...FILES, DOC, SOURCES, 'public/g/covers/nerve-path.png', 'public/g/covers/nerve-path.webp', 'public/g/covers/nerve-path-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/nerve-path.png').size < 60_000);
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-nerve-path\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
});

test('one migration: shelf, all ages, score SDK, higher is better', () => {
    const sql = read('prisma/migrations/20261222160800_own_game_nerve_path/migration.sql');
    assert.match(sql, /\('g9k-nerve-path', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/); assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['../g9k.js', '../shell.js', '../fx.js', '../clip.js', 'levels.js', 'core.js', 'text.js', 'art.js', 'lab.js', 'game.js']);
    const fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]); assert.equal(fonts.length, 6);
    const list = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f), gz = list.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 160_000, `${gz} bytes gzip`);
});

test('no network, nothing for sale, no lucky draw, no camera or microphone, no borrowed names, no pressure', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia|mediaDevices/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|\bchest\b|\bcrate\b|\bloot\b|lucky|may mắn|quảng cáo|\bads?\b|crypto|gacha|jackpot|\bufo\b|ma quỷ|alien|nobel|giác quan thứ sáu|sixth sense/i, f);
        assert.doesNotMatch(text, /Chíp|10 ?%|đã kiểm chứng|flow free|mini metro|tập thể dục não/i, f);
        assert.doesNotMatch(text, /['"](?:Nhận|Claim)['"]/, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random/, 'no chance anywhere in the rules');
});

test('thirty boards: real solver agrees with every shown minimum, and the answer earns three stars both ways round', () => {
    assert.equal(all(() => 1).length, 30);
    all((d, i) => {
        for (const flip of [false, true]) {
            const b = N.board(d, i, flip), name = `${d}-${i} ${b.cases}`; draw(b);
            assert.ok(N.joined(b), name); assert.equal(N.used(b), b.par, name); assert.equal(N.wrapsLeft(b), 0, name); assert.equal(N.stars(b), 3, name);
        }
        const b = N.board(d, i), best = solveBoard(b.at, b.legs, Object.keys(b.block).map(Number), { budget: 400_000, cap: 1 });
        assert.equal(best?.total, b.par, `${d}-${i}: fewest cells`);
        const cells = b.answer.flat(); assert.equal(new Set(cells).size, cells.length, 'lines never cross');
        for (const c of cells) assert.ok(!b.block[c] && !Object.values(b.at).includes(c));
    });
});

test('sheaths are a real choice: from the second board on, bare lines are too slow', () => {
    all((d, i) => { if (d + i === 0) return; const b = N.board(d, i); draw(b, false); assert.equal(N.inTime(b), false, `${d}-${i}`); assert.equal(N.stars(b), 2); });
    const later = all((d, i) => N.board(d, i)).slice(4); for (const b of later) assert.ok(b.sheaths < b.par, 'never enough for every piece');
});

test('the body map is kept: brain on top, cord in the middle, senses on one side and muscles on the other', () => {
    all((d, i) => { const b = N.board(d, i); for (const [id, c] of Object.entries(b.at)) { const [x, y] = N.xy(c); if (['see', 'hear', 'feel', 'move'].includes(id)) assert.ok(y <= 1); if (id === 'cord') assert.ok(y >= 4 && x >= 2 && x <= 4); if (N.NODES[id] === 'sense') assert.ok(x <= 2); if (N.NODES[id] === 'act') assert.ok(x >= 4); } });
});

test('real circuits: senses start, the knee jerk has one synapse, withdrawal has more, learned acts go through the brain', () => {
    for (const id of N.CASE_IDS) for (const r of N.CASES[id].routes) { assert.equal(N.NODES[r.via[0]], 'sense', id); assert.ok(r.via.slice(1, -1).every((v) => N.NODES[v] === 'center'), id); assert.notEqual(N.NODES[r.via.at(-1)!], 'sense'); }
    assert.equal(N.CASES.knee.routes[0].syn, 1); assert.ok(N.CASES.hot.routes[0].syn > 1);
    for (const id of ['pupil', 'blink', 'gaze']) assert.ok(N.CASES[id].routes[0].via.includes('stem'), id);
    for (const id of ['hot', 'knee', 'step']) assert.ok(!N.CASES[id].routes[0].via.some((v) => ['see', 'hear', 'feel', 'move'].includes(v)), id);
    for (const id of N.CASE_IDS) assert.equal(!!N.CASES[id].learned, N.CASES[id].routes.some((r) => r.via.includes('move')), id);
    all((d, i) => { const b = N.board(d, i); if (!b.cases.includes('ouch')) return; const k = b.routes.findIndex((r) => r.of === 'ouch'); assert.ok(b.limit[k] < b.limit[k + 1], 'the hand moves before the feeling'); });
    assert.deepEqual(new Set(N.DAYS.flatMap((d) => d.list.flat())), new Set(N.CASE_IDS), 'every situation is played');
});

test('drawing: one way only, bones stop it, going back shortens, crossing cuts the other line', () => {
    const b = N.board(0, 1), a = b.answer[0];
    assert.equal(N.begin(b, b.at.arm), 'end');
    N.begin(b, b.at.hand); assert.equal(N.move(b, a[0]), 'step'); assert.equal(N.move(b, a[1]), 'step'); assert.equal(N.move(b, a[0]), 'back'); assert.equal(N.used(b), 1); assert.equal(N.move(b, b.at.hand), 'back'); N.lift(b); assert.equal(b.loose, null);
    N.begin(b, b.at.cord); for (const c of a.slice().reverse()) N.move(b, c); assert.equal(N.move(b, b.at.hand), 'oneway'); assert.equal(b.lines[0], null);
    N.clear(b); draw(b); const keep = N.snap(b), mid = b.lines[1]![1]; N.begin(b, mid); assert.equal(N.snap(b), keep, 'touching a line changes nothing');
    const free = [mid - 1, mid + 1, mid - N.W, mid + N.W].find((c) => c >= 0 && c < N.W * N.H && N.near(mid, c) && !b.block[c] && !Object.values(b.at).includes(c) && !b.lines[1]!.includes(c));
    if (free !== undefined) { N.move(b, free); assert.equal(b.lines[1], null); N.restore(b, keep); assert.ok(N.joined(b)); }
    for (const c of Object.keys(b.block).map(Number)) { const n = [c - 1, c + 1, c - N.W, c + N.W].find((k) => k === b.at.hand && N.near(c, k)); if (n !== undefined) { N.clear(b); N.begin(b, n); assert.equal(N.move(b, c), 'block'); } }
});

test('sheaths: only on finished lines, never more than given, given back when the line goes', () => {
    const b = N.board(1, 4); assert.equal(N.wrap(b, b.answer[0][0]), ''); draw(b); const spare = b.answer.flat().find((c) => !b.wrap[c])!;
    assert.equal(N.wrap(b, spare), 'none'); assert.equal(N.wrap(b, b.goodWrap[0]), 'off'); assert.equal(N.wrap(b, spare), 'on');
    N.clear(b); assert.equal(N.wrapsLeft(b), b.sheaths);
});

test('hints lead to three stars on every board and cost nothing', () => {
    all((d, i) => { const b = N.board(d, i); let n = 0; while (N.stars(b) < 3 && n++ < 9) N.hint(b); assert.equal(N.stars(b), 3, `${d}-${i}`); assert.equal(N.hint(b), ''); });
});

test('a day is a round: 0 to 30 whole stars, trying again never lowers them, a newcomer can reach what anyone can', () => {
    const s = N.fresh(); assert.equal(N.endDay(s), null); for (let i = 0; i < 10; i++) N.finish(s, i, 1, N.DAYS[0].list[i], '2026-12-22');
    assert.equal(N.score(s), 10); assert.ok(N.dayDone(s)); N.finish(s, 3, 3, [], ''); N.finish(s, 3, 1, [], ''); assert.equal(s.got[3], 3); for (let i = 0; i < 10; i++) N.finish(s, i, 3, [], ''); assert.equal(N.score(s), N.MAX_STARS); assert.equal(N.MAX_STARS, 30);
    const known = N.known(s), r = N.endDay(s)!; assert.deepEqual([r.score, r.record, r.opens], [30, true, 1]); assert.equal(N.score(s), 0, 'the new day starts over'); assert.equal(N.known(s), known, 'the notebook stays'); assert.equal(s.best[0], 30); assert.equal(s.day, 1);
    assert.equal(N.open(s, 2), false); assert.equal(N.start(s, 2), false); assert.ok(N.start(s, 0)); assert.equal(s.turn, 1, 'a day played again is mirrored');
});

test('day buttons: the day being played shows its running stars, the others their best, always out of 30', () => {
    const s = N.fresh(); s.day = 1; s.best = [30, 24, 0]; s.got = [3, 3, 2, 3, 0, 0, 0, 0, 0, 0];
    assert.deepEqual([0, 1, 2].map((d) => N.dayStars(s, d)), [30, 11, 0]);
    assert.match(read(DIR + 'game.js'), /star\(got > 0\) \+ got \+ '\/' \+ N\.MAX_STARS/);
});

test('the lab opens by wiring, from the first route on, with nothing to pay', () => {
    const s = N.fresh(); assert.deepEqual(N.labOpen(s), []); N.CASE_IDS.forEach((id) => N.finish(s, 0, 1, [id], '')); assert.equal(N.labOpen(s).length, N.LAB.length); assert.equal(N.LAB[0][1], 1); assert.ok(N.LAB.at(-1)![1] <= N.CASE_IDS.length);
    assert.doesNotMatch(read(DIR + 'core.js') + read(DIR + 'game.js'), /\b(price|cost)\s*[:=]/);
    const seen = new Set(N.DAYS[0].list.flat()); assert.ok(N.LAB.filter((l) => l[1] <= seen.size).length >= 6, 'most rooms open on the first day');
});

test('true numbers in the lab: pupil, pitch and place in the cochlea', () => {
    assert.equal(N.pupilWidth(0), 8); assert.equal(N.pupilWidth(1), 2); assert.equal(N.pitch(0), 20); assert.equal(Math.round(N.pitch(1)), 20_000);
    assert.ok(N.cochleaPlace(20) > .98); assert.ok(N.cochleaPlace(20_000) < .02, 'high notes at the base'); assert.ok(N.cochleaPlace(200) > N.cochleaPlace(2000));
});

test('sound and light stay gentle: a soft short tone, no flashing, reduced motion respected', () => {
    const lab = read(DIR + 'lab.js'), js = read(DIR + 'game.js');
    for (const m of lab.matchAll(/gain\.(?:linearRampToValueAtTime|setValueAtTime)\(([\d.]+)/g)) assert.ok(Number(m[1]) <= .04, m[0]);
    assert.match(lab, /hz < 150 \|\| hz > 8000/); assert.match(js, /prefers-reduced-motion/); assert.match(js, /if \(document\.hidden\)/);
    for (const m of read(DIR + 'game.css').matchAll(/animation: \w+ ([\d.]+)s[^;]*infinite/g)) assert.ok(Number(m[1]) >= 1, 'under one pulse a second');
});

test('one start, one whole score; the score is stars, never the player’s reaction speed', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.match(js, /inRound = false; G9K\.roundEnd\(r\.score\)/); assert.match(js, /G9K\.ready\(\)/); assert.doesNotMatch(read(DIR + 'core.js'), /Date|performance/);
});

test('every word in two languages; every fact has its source in the documents, simplified parts say so', () => {
    const pairs = (v: unknown): Pair[] => Array.isArray(v) ? (v.length === 2 && v.every((x) => typeof x === 'string') ? [v as Pair] : v.flatMap(pairs)) : v && typeof v === 'object' ? Object.values(v).flatMap(pairs) : [];
    for (const [vi, en] of pairs(X)) assert.ok(vi.trim() && en.trim(), vi);
    assert.deepEqual(Object.keys(X.NODES).sort(), Object.keys(N.NODES).sort()); assert.deepEqual(Object.keys(X.CASES).sort(), [...N.CASE_IDS].sort()); assert.deepEqual(Object.keys(X.LAB).sort(), N.LAB.map((l) => l[0]).sort());
    const src = read(SOURCES); for (const t of [...Object.values(X.CASES), ...Object.values(X.LAB)]) assert.ok(src.includes(t.fact[0]), t.fact[0]); for (const c of X.CARE) assert.ok(src.includes(c[0][0]), c[0][0]); for (const m of X.MODEL) assert.ok(src.includes(m[0]), m[0]);
    assert.match(read(DIR + 'text.js'), /Đơn giản hoá, chờ tiến sĩ xác nhận/);
});

test('saving: comes back the same, broken or odd saves never crash or cheat', () => {
    const s = N.fresh(); N.finish(s, 0, 3, ['pupil'], '2026-12-22'); assert.deepEqual(N.load(N.save(s)), s);
    for (const t of [null, '', '{', '[]', '{"v":9}', '5']) assert.equal(N.load(t), null);
    const odd = N.load(JSON.stringify({ v: 1, day: 2, got: [99, -4, 'x'], best: [900], learned: { pupil: 5, nope: 'x' }, turn: 1e99 }))!; assert.deepEqual(odd.got.slice(0, 3), [3, 0, 0]); assert.equal(odd.best[0], 30); assert.equal(odd.day, 0); assert.equal(N.known(odd), 0);
});

test('the business document: ten games, green light of at least 70, gates and what is still open', () => {
    const doc = read(DOC); assert.match(doc, /## 1\. Cổng 1: Vì sao làm game này/); const g = Number(/G = .*= \*\*([\d,]+)\*\*/.exec(doc)?.[1].replace(',', '.')); assert.ok(g >= 70, String(g));
    assert.equal([...doc.matchAll(/^\| (?:[1-9]|10) \| /gm)].length, 10); assert.match(doc, /Cổng 2/); assert.match(doc, /[Cc]hờ tiến sĩ/);
});
