import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Chăm Ruộng Lúa: idle nuôi một khóm lúa qua 120 ngày. docs/nghiep-vu/85-rice-field.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-rice-field', DIR = 'public/g/rice-field/', DOC = 'docs/nghiep-vu/85-rice-field.md', SOURCES = 'docs/nghiep-vu/85b-nguon-khoa-hoc-cay-lua.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'lens.js', 'game.js'].map((f) => DIR + f);
type Pair = [string, string];
type State = {
    seeds: number; crops: number; best: number; bestBy: Record<string, number>; seen: Record<string, number>; tools: Record<string, number>; region: string; sugar: number; total: number; time: number; stage: number; level: number;
    n: Record<string, number>; h: Record<string, number>; azolla: number; min: Record<string, number>; sign: string; lean: number; did: { tap: number; water: number; band: number; lens: number; signs: Record<string, number> }; task: number; stars: number;
};
type Event = { type: string; id?: string };
const require = createRequire(import.meta.url);
const R = require('../../' + DIR + 'core.js') as {
    STAGES: { id: string; from: number; to: number; need: number; water: [number, number] }[]; ORGANS: { id: string }[]; HORMONES: { id: string; cost: number }[]; TOOLS: { id: string }[]; REGIONS: { id: string; need: number }[]; TASKS: { id: string; stars: number }[]; HISTORY: string[]; MINERALS: string[]; LENSES: { id: string }[]; SEEN: string[]; MAX_STARS: number; AWAY_CAP: number; SIGN_AT: number;
    fresh(): State; crop(s: State, region: string): State; cap(s: State, id: string): number; weak(s: State): string; rate(s: State): number; rateAfter(s: State, id: string): number; cost(s: State, id: string): number; buy(s: State, id: string): boolean; buyHormone(s: State, id: string): boolean; buyTool(s: State, id: string): boolean; tap(s: State): number; water(s: State, d: number): void; waterFits(s: State): boolean;
    feed(s: State, m: string): { right: boolean; lean: boolean; gain: number }; look(s: State, id: string): boolean; step(s: State, dt: number): Event[]; away(s: State, sec: number): { seconds: number; amount: number; capped: boolean }; ready(s: State): boolean; day(s: State): number; seedsFor(s: State): number; harvest(s: State): { score: number; seeds: number } | null; regionOpen(s: State, id: string): boolean; seenCount(s: State): number; historyOpen(s: State): number;
};
type Fact = { name: Pair; fact: Pair };
const X = require('../../' + DIR + 'text.js') as { STAGES: Record<string, Fact & { tip: Pair }>; ORGANS: Record<string, Fact>; HORMONES: Record<string, Fact>; MINERALS: Record<string, Fact & { sign: Pair }>; LENSES: Record<string, Fact & { act: Pair; acted: Pair }>; TOOLS: Record<string, Fact>; REGIONS: Record<string, { name: Pair; task: Pair }>; TASKS: Record<string, Pair | null>; HISTORY: Record<string, { year: string; did: Pair; means: Pair }>; GENERAL: Pair[]; LABS: Record<string, Fact>; SAFE: Pair; SIMPLE: Pair };

test('the rice game is in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Chip Chăm Ruộng Lúa');
    assert.ok(isOwnGame(ID) && !OWN_GAMES_LOWER_IS_BETTER.has(ID));
    assert.equal(getPlayComboGame(ID)?.url, '/g/rice-field/index.html');
    assert.equal(playPath(ID), '/play/g9k-rice-field');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse', 'space']);
    for (const f of [...FILES, DOC, SOURCES, ...['.png', '.webp', '-320.webp'].map((x) => 'public/g/covers/rice-field' + x)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/rice-field.png').size < 60_000);
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-rice-field\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
});

test('one migration: shelf, all ages, score SDK, higher is better', () => {
    const sql = read('prisma/migrations/20261222185000_own_game_rice_field/migration.sql');
    assert.match(sql, /\('g9k-rice-field', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['../g9k.js', '../shell.js', '../fx.js', '../clip.js', 'core.js', 'text.js', 'art.js', 'lens.js', 'game.js']);
    const fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    const all = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f);
    assert.ok(all.reduce((n, f) => n + statSync(f).size, 0) < 330_000);
    assert.ok(all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) < 150_000);
});

test('no network, nothing for sale, no lucky draw, no pressure, no borrowed names', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|loot|\bchest\b|\bcrate\b|lucky|may mắn|quảng cáo|\bads?\b|crypto|\$\d|gacha|ma quỷ|alien|nobel|đừng bỏ lỡ|sắp mất|chỉ còn|đã kiểm chứng kiến thức|bán lúa|sell/i, f);
        assert.doesNotMatch(text, /stardew|hay day|farmville|grow a garden|Chíp|thuốc trừ sâu|pesticide/i, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random/, 'nothing in the rules is left to chance');
    assert.doesNotMatch(read(DIR + 'game.js'), /T\('Nhận/, 'stars arrive by themselves');
});

test('one round per crop: it starts with the first touch and ends with one whole score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 1);
    assert.match(js, /G9K\.ready\(\)/);
    assert.match(js, /if \(document\.hidden\) return;/, 'stops with the tab');
});

test('the 120 days are 55 to grow, 35 to flower and 30 to ripen', () => {
    const at = (id: string) => R.STAGES.find((x) => x.id === id)!;
    assert.deepEqual([at('tillering').to, at('flowering').to - at('booting').from, at('ripening').to - at('ripening').from], [55, 35, 30]);
    R.STAGES.forEach((g, i) => { if (i) assert.equal(g.from, R.STAGES[i - 1].to); });
    const s = R.fresh(); let last = 0;
    for (let i = 0; i < 60; i++) { s.total = 10 ** (i / 7); s.stage = Math.max(0, R.STAGES.findIndex((g) => s.total < g.need)); if (s.total >= R.STAGES[5].need) s.stage = 5; const d = R.day(s); assert.ok(d >= last && d <= 120, `${d}`); last = d; }
    assert.equal(last, 120);
});

test('the weakest link sets the pace: feeding another one changes nothing', () => {
    const s = R.fresh();
    assert.equal(R.weak(s), 'leaf');
    assert.ok(R.rateAfter(s, 'leaf') > R.rate(s));
    assert.equal(R.rateAfter(s, 'root'), R.rate(s));
    s.n.leaf = 8; s.n.root = 5; s.n.stem = 6;
    assert.equal(R.weak(s), 'root');
});

test('water in the green zone helps; dry or deep never kills', () => {
    const s = R.fresh(); s.stage = 3; s.level = 3;
    const good = R.rate(s); assert.ok(R.waterFits(s));
    s.level = -10; assert.ok(Math.abs(good / R.rate(s) - 1.5) < 1e-9);
    s.h.aba = 1; assert.equal(R.rate(s), good, 'ABA closes the stomata, low water is fine');
    s.level = 10; assert.ok(R.rate(s) < good); s.h.ethylene = 1; assert.equal(R.rate(s), good);
    for (let i = 0; i < 4000; i++) R.step(s, 1);
    assert.ok(s.level >= -15 && R.rate(s) > 0 && Object.values(s.n).every((n) => n >= 0));
});

test('leaf signs: one at a time, the right mineral cures it, a wrong one costs nothing', () => {
    const s = R.fresh(); s.stage = 2; let sign: Event | undefined;
    for (let i = 0; i < 300 && !sign; i++) sign = R.step(s, 1).find((e) => e.type === 'sign');
    assert.ok(sign && s.sign === sign.id);
    const wrong = R.MINERALS.find((m) => m !== s.sign)!, sugar = s.sugar;
    assert.equal(R.feed(s, wrong).right, false);
    assert.ok(s.sign === sign.id && s.sugar === sugar);
    const r = R.feed(s, s.sign); assert.ok(r.right && r.gain > 0 && s.sign === '');
    s.min.N = 100; assert.ok(R.feed(s, 'N').lean, 'too much nitrogen: the plants lean over for a while');
    for (let i = 0; i < 20; i++) R.step(s, 1);
    assert.equal(s.lean, 0);
});

test('stars: 13 tasks, 30 in all, earned by tasks only, never spent', () => {
    assert.equal(R.TASKS.length, 13); assert.equal(R.MAX_STARS, 30);
    const s = R.fresh(); s.stars = 7; s.sugar = 1e9; s.stage = 5;
    for (const o of R.ORGANS) assert.ok(R.buy(s, o.id));
    for (const h of R.HORMONES) assert.ok(R.buyHormone(s, h.id));
    for (const t of R.TOOLS) assert.ok(R.buyTool(s, t.id));
    assert.equal(s.stars, 7);
});

test('a machine player: the first crop takes 7 to 13 minutes, later ones less, everyone can reach 30 stars in every region', async () => {
    const { playCrop } = await import('../../tools/games/rice-field-sim.mjs');
    const s = R.fresh(), first = playCrop(s, 1500);
    assert.equal(s.stars, 30);
    assert.ok(first.seconds > 420 && first.seconds < 780, `${first.seconds}`);
    assert.ok(first.longest < 45, `${first.longest}`);
    for (const g of R.REGIONS) { const x = R.fresh(); x.seeds = g.need; R.crop(x, g.id); const r = playCrop(x, 1500); assert.equal(x.stars, 30, g.id); assert.ok(r.seconds <= first.seconds + 30, g.id); }
});

test('harvest: only when ripe; seeds and the notebook stay, the crop starts over', () => {
    const s = R.fresh(); assert.equal(R.harvest(s), null);
    s.total = R.STAGES[5].need; s.stage = 5; s.stars = 12; s.tools.chart = 1; R.look(s, 'hair');
    const r = R.harvest(s)!; assert.deepEqual([r.score, r.seeds], [12, 4]);
    R.crop(s, 'red');
    assert.deepEqual([s.seeds, s.crops, s.best, s.stars, s.total, s.n.leaf, s.tools.chart, s.seen['lens.hair']], [4, 1, 12, 0, 0, 1, 1, 1]);
    assert.ok(R.regionOpen(s, 'red') && !R.regionOpen(s, 'coast'));
});

test('time away: half speed, at most 8 hours, nothing lost', () => {
    const s = R.fresh(), r = R.rate(s), a = R.away(s, 100_000);
    assert.deepEqual([a.seconds, a.capped], [28_800, true]);
    assert.ok(Math.abs(a.amount - r * 28_800 / 2) < 1e-6);
    assert.equal(R.away(s, -50).amount, 0);
});

test('every fact is in two languages, short, and stands word for word in the sources document', () => {
    const doc = read(SOURCES), all: Pair[] = [...X.GENERAL];
    for (const box of [X.STAGES, X.ORGANS, X.HORMONES, X.MINERALS, X.LENSES, X.TOOLS, X.LABS]) for (const f of Object.values(box)) all.push(f.fact);
    for (const l of Object.values(X.LENSES)) all.push(l.acted);
    for (const h of Object.values(X.HISTORY)) all.push(h.did, h.means);
    for (const [vi, en] of all) { assert.ok(vi && en && vi.length < 330, vi); assert.ok(doc.includes(vi), `missing in ${SOURCES}: ${vi}`); }
    assert.equal(R.SEEN.length, 24); assert.equal(R.HISTORY.length, 8);
    assert.deepEqual(Object.keys(X.HISTORY), R.HISTORY);
    const years = R.HISTORY.map((id) => Number(X.HISTORY[id].year)); assert.deepEqual(years, [...years].sort((a, b) => a - b));
    for (const t of R.TASKS) assert.ok(t.id === 'region' || X.TASKS[t.id], t.id);
    for (const g of R.REGIONS) assert.ok(X.REGIONS[g.id].task[0]);
});

test('minerals always come with the adults-only line, and simplifications are marked on screen', () => {
    assert.match(X.SAFE[0], /chỉ người lớn được dùng/); assert.match(X.SIMPLE[0], /^Đơn giản hoá, chờ tiến sĩ xác nhận/);
    const js = read(DIR + 'game.js');
    assert.ok((js.match(/X\.SAFE/g)?.length ?? 0) >= 3 && (js.match(/X\.SIMPLE/g)?.length ?? 0) >= 2);
});
