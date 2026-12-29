import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Hoà Cùng Nhịp Đập: tim, phổi và hồng cầu đưa O₂ tới sáu cơ quan. docs/nghiep-vu/87-heart-beat.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-heart-beat', DIR = 'public/g/heart-beat/', DOC = 'docs/nghiep-vu/87-heart-beat.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'scene.js', 'music.js', 'game.js'].map((f) => DIR + f);
const require = createRequire(import.meta.url);
type Num = Record<string, number>;
type State = { bio: number; total: number; act: number; hr: number; br: number; tired: number; n: Num; lv: Num; traits: Num; seen: Num; did: Num; guide: number; stars: number; task: number; stamina: number; day: string; old: number; oldIn: number; trip: number; best: number };
type Core = {
    FLOW: Record<string, number[]>; TOTAL: number[]; ORGANS: { id: string }[]; CREW: { id: string }[]; ACTS: { id: string; hr: number[]; br: number[] }[]; DAYS: { id: string; need: number }[]; TASKS: { id: string; stars: number }[]; TRIP: string[]; HISTORY: string[]; PARTS: string[]; EXTRA: string[];
    MAX_STARS: number; SEEN_TOTAL: number; AWAY_CAP: number; OLD_EVERY: number;
    fresh(): State; rate(s: State): number; demand(s: State): number; supply(s: State): number; serves(s: State, id: string): number; narrow(s: State): string; fed(s: State): number; need(s: State, id: string, act?: number): number; fit(v: number, r: number[]): number; inZone(s: State): boolean;
    cost(s: State, id: string, k: number): number; maxBuy(s: State, id: string): number; buy(s: State, id: string, k: number): boolean; buyTrait(s: State, id: string): boolean; buyGuide(s: State): boolean; preview(s: State, id: string, k: number, t?: boolean): number[];
    tap(s: State, good: boolean): number; setHr(s: State, v: number): void; setBr(s: State, v: number): void; setAct(s: State, i: number): boolean; takeOld(s: State): number; tripStart(s: State): void; tripGo(s: State, p: string): boolean;
    task(s: State): { id: string; done: number; of: number } | null; finishTask(s: State): { id: string } | null; guideTo(s: State): { at: string; id?: string | number } | null; step(s: State, dt: number, held?: boolean): { type: string }[]; away(s: State, sec: number): { seconds: number; amount: number; capped: boolean };
    canEnd(s: State): boolean; endDay(s: State): { score: number; stamina: number } | null; start(s: State, d: string): void; dayOpen(s: State, d: string): boolean; seenAll(s: State): number; historyOpen(s: State): string[]; save(s: State, now: number): string; load(t: string | null): State | null;
};
const P = require('../../' + DIR + 'core.js') as Core;
type Pair = [string, string];
const X = require('../../' + DIR + 'text.js') as { PARTS: Record<string, Record<'name' | 'role' | 'fact' | 'many' | 'trait' | 'traitFact', Pair>>; EXTRA: Record<string, { name: Pair; fact: Pair; how: Pair }>; GENERAL: Pair[]; NOTE: Pair; TASKS: Record<string, Pair>; DAY_TASKS: Record<string, Pair>; DAYS: Record<string, { name: Pair; text: Pair }>; HOW: Record<string, Pair>; TRIP: Record<string, { name: Pair; way: Pair; say: Pair }>; HISTORY: Record<string, { year: string; who: string; did: Pair }> };

test('Chip Hoà Cùng Nhịp Đập is in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Chip Hoà Cùng Nhịp Đập');
    assert.equal(g.url, '/g/heart-beat/index.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-heart-beat');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse', 'space']);
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const f of [...FILES, DOC, 'public/g/covers/heart-beat.png', 'public/g/covers/heart-beat.webp', 'public/g/covers/heart-beat-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/heart-beat.png').size < 60_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-heart-beat\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
});

test('one migration: shelf, all ages, score SDK, higher is better', () => {
    const sql = read('prisma/migrations/20261222160700_own_game_heart_beat/migration.sql');
    assert.match(sql, /\('g9k-heart-beat', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['../g9k.js', '../shell.js', '../fx.js', '../clip.js', 'core.js', 'text.js', 'art.js', 'scene.js', 'music.js', 'game.js']);
    const fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(fonts.length, 6);
    const all = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f);
    assert.ok(all.reduce((n, f) => n + statSync(f).size, 0) < 330_000);
    assert.ok(all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) < 140_000);
});

test('no network, nothing for sale, no lucky draw, no pressure, no gore, no medical advice, no checked label', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|\bloot|\bchest\b|\bcrate\b|lucky|may mắn|quảng cáo|\bads?\b|crypto|gacha|jackpot|\bufo\b|ma quỷ|alien|nobel/i, f);
        assert.doesNotMatch(text, /vết thương|chảy máu|bleed|wound|phẫu thuật|surgery|đau tim|heart attack|nín thở|hold your breath|uống thuốc|medicine/i, f);
        assert.doesNotMatch(text, /Đã kiểm chứng|Chíp|Nhận thưởng|Nhận sao|đếm ngược|ngày mai quay lại|come back tomorrow|hurry/i, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random/, 'nothing in the rules depends on chance');
    assert.match(X.NOTE[0], /Đơn giản hoá, chờ tiến sĩ xác nhận.*không phải lời khuyên y tế/);
    assert.match(read(DIR + 'game.js').match(/function pause\(\).*/)![0], /X\.NOTE/);
});

test('music: made by code, off with the sound button, with its own switch, silent on cards and in a hidden tab', () => {
    const js = read(DIR + 'game.js'), m = read(DIR + 'music.js');
    assert.match(js, /BeatMusic\.tick\(!paused && FX\.soundOn\(\)/); assert.match(js, /BeatMusic\.rest\(\)/); assert.match(js.match(/function pause\(\).*/)![0], /musicButton\(\)/);
    assert.match(js, /function touch\(\) \{ BeatMusic\.begin\(\)/); assert.doesNotMatch(m, /Audio\(|\.mp3|\.ogg|Math\.random/);
});

test('one round per day: starts with the first touch, ends with one whole score, stops with the tab', () => {
    const js = read(DIR + 'game.js');
    assert.match(js, /function touch\(\) \{ BeatMusic\.begin\(\); if \(!inRound\) \{ inRound = true; G9K\.roundStart\(\); \} \}/);
    assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 1);
    assert.match(js, /if \(document\.hidden\) return;/);
    assert.match(js, /G9K\.ready\(\)/);
});

test('blood flow is the textbook table: the rows and "others" add up to the totals', () => {
    const others = [600, 400, 400];
    for (const a of [0, 1, 2]) assert.equal(Object.values(P.FLOW).reduce((n, r) => n + r[a], others[a]), P.TOTAL[a]);
    const s = P.fresh();
    assert.ok(P.need(s, 'muscle', 2) > 10 && P.need(s, 'gut', 2) < 0.5);
    assert.deepEqual(P.FLOW.brain, [750, 750, 750]);
    const max = 220 - 13;
    for (const [i, lo, hi] of [[1, 0.64, 0.76], [2, 0.77, 0.93]] as const) { assert.ok(Math.abs(P.ACTS[i].hr[0] - max * lo) < 1); assert.ok(Math.abs(P.ACTS[i].hr[1] - max * hi) < 1); }
    assert.deepEqual(P.ACTS[0].hr, [60, 100]); assert.deepEqual(P.ACTS[2].br, [40, 60]);
});

test('the narrowest part decides; too slow and too fast both carry less', () => {
    const s = P.fresh(); P.setHr(s, 80);
    s.lv.lung = 5; s.lv.cell = 3; s.lv.pump = 9;
    assert.equal(P.narrow(s), 'cell'); assert.equal(P.supply(s), P.serves(s, 'cell'));
    s.lv.cell = 20; assert.equal(P.narrow(s), 'lung');
    const good = P.serves(s, 'pump');
    P.setHr(s, 190); assert.ok(P.serves(s, 'pump') < good); P.setHr(s, 42); assert.ok(P.serves(s, 'pump') < good);
    assert.equal(P.fit(80, [60, 100]), 1);
    s.n.brain = 100; const all = P.rate(s), one = P.fed(s); assert.ok(one < 1); s.lv.lung = 60; s.lv.cell = 60; s.lv.pump = 60; P.setHr(s, 80); assert.equal(P.fed(s), 1); assert.ok(P.rate(s) > all);
});

test('hard play tires, rest restores, and nothing is ever lost', () => {
    const s = P.fresh(); s.n.muscle = 10; P.setAct(s, 2); P.setHr(s, 176); P.setBr(s, 50);
    const r = P.rate(s); for (let i = 0; i < 300; i++) P.step(s, 0.25); assert.ok(s.tired > 0.999); assert.ok(P.rate(s) < r && P.rate(s) > 0);
    P.setAct(s, 0); for (let i = 0; i < 120; i++) P.step(s, 0.25); assert.equal(s.tired, 0); assert.equal(s.n.muscle, 10);
});

test('the medulla brings both dials into the green by itself, but not while a finger holds one', () => {
    const s = P.fresh(); s.bio = 1e5; assert.ok(P.buyGuide(s)); P.setHr(s, 200); P.setBr(s, 60);
    P.step(s, 1, true); assert.equal(s.hr, 200);
    for (let i = 0; i < 80; i++) P.step(s, 0.25); assert.ok(P.inZone(s));
});

test('buying: the shown price is paid, the most one can buy is affordable, before and after are true', () => {
    const s = P.fresh(); assert.equal(P.buy(s, 'gut', 1), false); s.bio = 5000;
    for (const id of ['gut', 'cell']) { s.bio = 5000; const k = P.maxBuy(s, id); assert.ok(P.cost(s, id, k) <= 5000 && P.cost(s, id, k + 1) > 5000); const c = P.cost(s, id, k), [, then] = P.preview(s, id, k); assert.ok(P.buy(s, id, k)); assert.equal(s.bio, 5000 - c); assert.equal(id === 'cell' ? P.serves(s, id) : P.rate(s), then); }
    assert.equal(P.buyTrait(s, 'muscle'), false, 'needs ten nets');
});

test('old red cells come at a fixed pace and wait until they are tapped', () => {
    const s = P.fresh(); let came = 0; for (let i = 0; i < 400; i++) came += P.step(s, 0.25).length; assert.equal(came, 1); assert.equal(s.old, 1);
    assert.ok(P.takeOld(s) > 0); assert.equal(P.takeOld(s), 0); let t = 0; while (!s.old) { P.step(s, 0.25); t += 0.25; } assert.ok(Math.abs(t - P.OLD_EVERY) <= 0.25);
});

test('the trip follows the real way of blood; a wrong door costs nothing', () => {
    assert.deepEqual(P.TRIP, ['la', 'lv', 'organ', 'ra', 'rv', 'lung']);
    const s = P.fresh(); P.tripStart(s); assert.equal(P.tripGo(s, 'rv'), false); assert.equal(s.trip, 0);
    for (const p of P.TRIP) assert.ok(P.tripGo(s, p), p); assert.equal(s.did.trip, 6); assert.equal(s.seen.platelet, 1);
});

test('away: half speed at rest, at most eight hours, a clock set back gives nothing', () => {
    const s = P.fresh(); s.n.brain = 5; P.setHr(s, 80); const r = P.rate(s);
    assert.ok(Math.abs(P.away(s, 3600).amount - r * 1800) < 1e-6);
    P.setAct(s, 2); P.setHr(s, 200); assert.ok(Math.abs(P.away(s, 3600).amount - r * 1800) < 1e-6, 'the body rests on its own');
    const far = P.away(s, 9e9); assert.equal(far.seconds, P.AWAY_CAP); assert.ok(far.capped); assert.equal(P.away(s, -5).amount, 0);
});

test('score is the stars of finished tasks only; 30 at most; spending never lowers them', () => {
    assert.equal(P.MAX_STARS, 30); const s = P.fresh(); s.total = 1e30; s.stamina = 9999; assert.equal(s.stars, 0);
    for (let i = 0; i < 15; i++) P.tap(s, false); assert.equal(P.finishTask(s)!.id, 'beat'); assert.equal(P.finishTask(s), null); assert.equal(s.stars, 1);
    s.bio = 1e6; P.buy(s, 'brain', 5); assert.equal(s.stars, 1);
    for (const o of P.ORGANS) s.n[o.id] = 3; s.stars = 12; const r = P.endDay(s)!; assert.equal(r.score, 12); assert.ok(r.stamina > 0);
    P.start(s, 'nope'); assert.equal(s.day, 'school'); assert.equal(s.stars, 0); assert.ok(s.stamina > 9999); assert.equal(s.best, 12);
});

test('go to: following it finishes every task on every kind of day', () => {
    for (const d of P.DAYS) {
        const s = P.fresh(); s.stamina = 100; P.start(s, d.id); assert.equal(s.day, d.id);
        for (let k = 0; P.task(s) && k < 6000; k++) {
            if (P.finishTask(s)) continue; const g = P.guideTo(s)!; s.bio = 1e60; const a = P.ACTS[s.act];
            if (g.at === 'scene') P.tap(s, true); else if (g.at === 'dials') { P.setHr(s, a.hr[0] + 5); P.setBr(s, a.br[0] + 3); P.step(s, 0.5); } else if (g.at === 'acts') assert.ok(P.setAct(s, Number(g.id)));
            else if (g.at === 'old') { P.step(s, 1); P.takeOld(s); } else if (g.at === 'trip') { P.tripStart(s); P.TRIP.forEach((p) => P.tripGo(s, p)); }
            else if (g.at === 'up') assert.ok(P.buyTrait(s, String(g.id))); else { assert.ok(P.buy(s, String(g.id), 1), String(g.id)); P.step(s, 0.5); }
        }
        assert.equal(P.task(s), null, `${d.id}: stuck at ${P.task(s)?.id}`); assert.equal(s.stars, 30);
    }
});

test('fair for newcomers: a first day reaches all stars in 5–15 minutes, later days have no more stars', async () => {
    const { playDay } = await import('../../tools/games/heart-beat-sim.mjs');
    for (const [stamina, day] of [[0, 'school'], [4, 'bike'], [12, 'feast'], [30, 'hill']] as const) {
        const s = P.fresh(); s.stamina = stamina; P.start(s, day); const r = playDay(s, 1500, 30) as { t: number; tasks: { id: string; t: number }[] };
        assert.equal(s.stars, 30, day); if (!stamina) { assert.ok(r.t > 300 && r.t < 900, `${r.t} s`); assert.ok(r.tasks[2].t < 60); }
    }
});

test('notebook: every part has text in two languages and a place in the document; history in order', () => {
    const doc = read(DOC); assert.equal(P.SEEN_TOTAL, 31);
    for (const p of P.PARTS) for (const k of ['name', 'role', 'fact', 'many', 'trait', 'traitFact'] as const) { const t = X.PARTS[p][k]; assert.ok(t[0] && t[1], `${p}.${k}`); assert.ok(t[0].length < 190, `${p}.${k} too long`); }
    for (const p of P.PARTS) assert.ok(doc.includes(X.PARTS[p].name[0]) && doc.includes(X.PARTS[p].trait[0]), p);
    for (const p of P.EXTRA) assert.ok(X.EXTRA[p].fact[1] && X.EXTRA[p].how[1] && doc.includes(X.EXTRA[p].name[0]), p);
    for (const q of P.TASKS) { assert.ok(X.HOW[q.id][1]); assert.ok(q.id === 'day' || X.TASKS[q.id][1], q.id); } for (const d of P.DAYS) assert.ok(X.DAYS[d.id].text[1] && X.DAY_TASKS[d.id][1]);
    for (const k of P.TRIP) assert.ok(X.TRIP[k].say[1] && X.TRIP[k].way[1]);
    const years = P.HISTORY.map((h) => Number(X.HISTORY[h].year)); assert.deepEqual(years, [...years].sort((a, b) => a - b));
    assert.match(X.GENERAL[0][0], /Máu người luôn màu đỏ/); const s = P.fresh(); s.bio = 1e200; assert.deepEqual(P.historyOpen(s), []);
});

test('saving: a round trip keeps everything; broken or cheating saves do no harm', () => {
    const s = P.fresh(); s.n.gut = 12; s.lv.cell = 9; s.stamina = 5; s.did.old = 1; s.traits.gut = 1; s.act = 1; const b = P.load(P.save(s, 77))!;
    assert.equal(b.n.gut, 12); assert.equal(b.lv.cell, 9); assert.equal(b.act, 1); assert.equal(b.did.old, 1);
    for (const bad of [null, '', '{', '{"v":9}', '[]']) assert.equal(P.load(bad), null);
    const odd = P.load('{"v":1,"bio":-5,"task":999,"stars":999,"n":{"gut":"x","muscle":-3},"hr":"a","day":"hill"}')!; assert.equal(odd.bio, 0); assert.equal(odd.stars, 30); assert.equal(odd.n.muscle, 0); assert.equal(odd.hr, 40); assert.equal(odd.day, 'school'); assert.ok(P.rate(odd) > 0);
});
