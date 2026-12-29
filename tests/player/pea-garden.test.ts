import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Trồng Vườn Đậu: lai đậu Hà Lan, đoán tỉ lệ, đọc ô Punnett. docs/nghiep-vu/84-pea-garden.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-pea-garden';
const DIR = 'public/g/pea-garden/';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'scene.js', 'game.js'].map((f) => DIR + f);
const DOC = 'docs/nghiep-vu/84-pea-garden.md';

type Pair = [number, number];
type Line = { id: number; g: Pair[]; open: string[]; m?: number };
type Look = number | 'M';
type Group = { key: string; look: Look[]; p: number; kinds: { g: Pair[]; p: number }[] };
type Task = { id: string; stars: number; kind: string; want?: Record<string, Look>; code?: string };
type State = { season: number; seeds: number; stars: number; task: number; time: number; tools: Record<string, number>; plots: (number | null)[]; lines: Line[]; pures: Record<string, number>; best: Record<string, number>; did: Record<string, number>; right: Record<string, number>; field: { n: number[]; step: number } };
type Question = { key: string; look: Look[]; p: number; options: number[] };
type Rnd = () => number;
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    SEASONS: { id: string; loci: string[]; link?: number; tasks: Task[] }[]; FIELD: { id: string; right: number; options: number[]; act: string; times: number }[]; CODES: Record<string, { from?: string }>; MAX_STARS: number; BED: number; UNLOCK_AT: number; AWAY_CAP: number; LINES_ALL: number;
    amino(c: string): string; partner(b: string, k: string): string; young(a: Pair[], b: Pair[], loci: string[], link?: number): Group[]; gametes(g: Pair[], link?: number): { h: Pair; p: number }[]; share(s: State, l: Line, want: Record<string, Look>): number; geno(g: Pair[]): string; isPure(l: Line): boolean;
    fresh(): State; start(s: State, i: number): void; season(s: State): { id: string }; sow(s: State, a: number, b: number, r: Rnd): { classes: Group[]; n: number[]; learned: number[]; sure: boolean }; picks(s: State, r: unknown, i: number, rnd: Rnd): Line[]; progeny(s: State, l: Line[]): void; question(s: State, a: Line, b: Line): Question | null; answer(s: State, q: Question, p: number): boolean;
    addLine(s: State, g: Pair[], open: string[]): Line; water(s: State, i: number): number; step(s: State, dt: number): void; rate(s: State): number; away(s: State, sec: number): { seconds: number; amount: number; capped: boolean }; buyTool(s: State, t: string): boolean; toolAfter(s: State, t: string): number; toolCost(s: State, t: string): number; plotCost(s: State): number; buyPlot(s: State): boolean; plant(s: State, i: number, id: number | null): boolean; check(s: State): Task | null; canEnd(s: State): boolean; finish(s: State): number; open(s: State, i: number): boolean; fieldAct(s: State): boolean; fieldAnswer(s: State, v: number): boolean; load(t: string): State | null;
};
type Words = [string, string];
const X = require('../../' + DIR + 'text.js') as { LOCI: Record<string, Record<string, unknown>>; TASKS: Record<string, Record<string, { t: Words; how: Words }>>; FIELD: Record<string, Record<string, Words>>; FACTS: { t: Words; src: string }[]; HISTORY: { year: string; who: string; did: Words; src: string }[]; COUNTS: { n: Pair }[]; EXPERT: Words; splitGenes(t: string): string[] };
const sim = async () => (await import('../../tools/games/pea-garden-sim.mjs')) as { playSeason(s: State, limit?: number, r?: Rnd): { log: [string, number][]; minutes: number }; dice(n: number): Rnd };
const near = (a: number, b: number, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
const shares = (g: Group[]) => Object.fromEntries(g.map((x) => [x.key, x.p]));

test('Chip Trồng Vườn Đậu is in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g && isOwnGame(ID));
    assert.equal(g.url, '/g/pea-garden/index.html');
    assert.equal(playPath(ID), '/play/g9k-pea-garden');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse']);
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    for (const f of [...FILES, DOC, 'docs/nghiep-vu/84b-pea-garden-sources.md', ...['.png', '.webp', '-320.webp'].map((x) => 'public/g/covers/pea-garden' + x)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/pea-garden.png').size < 60_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-pea-garden\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
});

test('gene symbols have their own font everywhere, so Tl is never read as TI', () => {
    const genes = (t: string) => X.splitGenes(t).filter((_, i) => i % 2);
    assert.deepEqual(genes('Trồng cây con Rr Tltl'), ['Rr Tltl']); assert.deepEqual(genes('Gene R và Tl nằm gần nhau, A? Le?'), ['R', 'Tl', 'A? Le?']); assert.deepEqual(genes('AA vv.'), ['AA vv']);
    for (const plain of ['lẻ loi, lên giàn leo', 'A pea tendril is a leaflet', 'What is it?', 'Leu, Ile, Val']) assert.deepEqual(genes(plain), [], plain);
    for (const d of P.SEASONS) for (const t of Object.values(X.TASKS[d.id])) for (const w of [...t.t, ...t.how]) { assert.equal(X.splitGenes(w).join(''), w); for (const [i, s] of X.splitGenes(w).entries()) if (i % 2 === 0) assert.doesNotMatch(s, /(?<!\p{L})(Tl|tl|TlTl|Tltl|tltl)(?!\p{L})/u, w); }
    for (const f of FILES) assert.doesNotMatch(read(f), /\(\?<[!=]/, `${f}: lookbehind breaks iPhones before iOS 16.4`);
    const js = read(DIR + 'game.js'), css = read(DIR + 'game.css');
    assert.match(js, /if \(text !== undefined\) put\(e, text\)/); assert.match(js, /e\.seen = v; put\(e, v\)/); assert.match(js, /put\(t, text\)/);
    assert.match(read(DIR + 'scene.js'), /'px Gene, /); assert.match(css, /\.gene, \.square, \.square \.h, \.chroms div \{ font-family: Gene/);
    assert.match(read(DIR + 'fonts/licenses.txt'), /SIL OPEN FONT LICENSE Version 1\.1/);
});

test('one migration: shelf, all ages, score SDK, higher is better', () => {
    const sql = read('prisma/migrations/20270123084000_own_game_pea_garden/migration.sql');
    assert.match(sql, /\('g9k-pea-garden', 'SHELF', 'ALL', 'LOGIC', 'MATH', 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['../g9k.js', '../shell.js', '../fx.js', '../clip.js', 'core.js', 'text.js', 'art.js', 'scene.js', 'game.js']);
    const fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(fonts.length, 7);
    const all = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f);
    assert.ok(all.reduce((n, f) => n + statSync(f).size, 0) < 300_000);
    assert.ok(all.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0) < 140_000);
});

test('no network, nothing for sale, no lucky draw, no rarity, no human genetics, no invented kinds', () => {
    for (const f of FILES) {
        const text = read(f).replace('http://www.w3.org/2000/svg', '');
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /\bcoins?\b|hộp quà|vòng quay|\bloot|\bchest|\bcrate|lucky|may mắn|quảng cáo|\bads?\b|crypto|gacha|jackpot|\bufo\b|ma quỷ|alien|\brare\b|\blegendary\b|(?<!c)hiếm/i, f);
        assert.doesNotMatch(text, /nobel|chủng tộc|ưu sinh|eugenic|crispr|bệnh di truyền|\brace\b|tu sĩ|\bmonk\b|Đã kiểm chứng/i, f);
        assert.doesNotMatch(text, /Chíp/, f);
    }
});

test('one round per season: it starts with the first act and ends with one whole score', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\(n\)/g)?.length, 1);
    for (const d of P.SEASONS) assert.equal(d.tasks.reduce((n, t) => n + t.stars, 0), P.MAX_STARS, d.id);
});

test('Mendel: 3:1, 1:2:1 inside, 1:1, 9:3:3:1 and 1:1:1:1', () => {
    const [H, D, r]: Pair[] = [[1, 0], [1, 1], [0, 0]], L = ['R', 'I'];
    let g = P.young([H, D], [H, D], L);
    near(shares(g)['1,1'], 3 / 4); near(shares(g)['0,1'], 1 / 4);
    assert.deepEqual(g[0].kinds.map((k) => [P.geno(k.g), k.p]), [['12', 0.5], ['22', 0.25]]);
    g = P.young([H, D], [r, D], L); near(shares(g)['1,1'], 1 / 2);
    g = P.young([H, H], [H, H], L); assert.deepEqual(g.map((x) => Math.round(x.p * 16)), [9, 3, 3, 1]);
    g = P.young([H, H], [r, r], L); assert.deepEqual(g.map((x) => x.p), [0.25, 0.25, 0.25, 0.25]);
    g = P.young([D, D], [r, r], L); assert.equal(g.length, 1, 'all young of two pure lines look alike');
});

test('linked genes: parental kinds stay common, both new mixes come from crossing over, and Tl shows its single copy', () => {
    const g = shares(P.young([[1, 0], [1, 0]], [[0, 0], [0, 0]], ['R', 'Tl'], 0.1));
    near(g['1,M'], 0.45); near(g['0,0'], 0.45); near(g['1,0'], 0.05); near(g['0,M'], 0.05);
    const other = shares(P.young([[1, 0], [0, 1]], [[0, 0], [0, 0]], ['R', 'Tl'], 0.1)); near(other['1,0'], 0.45);
    near(P.gametes([[1, 0], [1, 0]], 0.1).reduce((n, x) => n + x.p, 0), 1);
    assert.equal(P.SEASONS.filter((s) => s.link !== undefined).length, 1);
    // Le with V, and R with Gp, share a chromosome in real peas: the game never pairs them as independent.
    for (const s of P.SEASONS) for (const bad of ['Le,V', 'V,Le', 'R,Gp', 'Gp,R']) assert.notEqual(s.loci.join(), bad);
});

test('counts are drawn from the real shares, 160 at a time, and nobody wins or loses by them', async () => {
    const { dice } = await sim(), s = P.fresh(); P.start(s, 1); const f1 = P.addLine(s, [[1, 0], [1, 0]], []), rnd = dice(3), sum = [0, 0, 0, 0];
    for (let i = 0; i < 300; i++) { const r = P.sow(s, f1.id, f1.id, rnd); assert.equal(r.n.reduce((a, b) => a + b), P.BED); r.n.forEach((v, k) => { sum[k] += v; assert.ok(v > 0, 'every kind can be planted, whatever the count'); }); }
    [9, 3, 3, 1].forEach((v, k) => near(sum[k] / 48000, v / 16, 0.01));
    const a = P.fresh(), b = P.fresh(); P.sow(a, 1, 2, () => 0.01); P.sow(b, 1, 2, () => 0.99); assert.equal(a.seeds, b.seeds);
});

test('plants to choose from follow the shares: one pure to two mixed, told apart only by their young', async () => {
    const { dice } = await sim(), s = P.fresh(), f1 = P.addLine(s, [[1, 0], [1, 1]], []);
    for (let seed = 1; seed < 30; seed++) {
        const r = P.sow(s, f1.id, f1.id, dice(seed)), list = P.picks(s, r, r.classes.findIndex((c) => c.look[0] === 1), dice(seed));
        assert.deepEqual(list.map((x) => P.geno(x.g)).sort(), ['12', '12', '22']); assert.ok(list.every((x) => x.open.join() === 'A'));
        P.progeny(s, list); assert.equal(list.filter((x) => P.isPure(x)).length, 1);
    }
});

test('mystery plants: a test cross settles each one, and the answer is right', async () => {
    const { dice } = await sim();
    for (let seed = 1; seed < 20; seed++) {
        const s = P.fresh(); s.season = 2; P.start(s, 2); const low = s.lines.find((l) => !l.m)!;
        for (const m of s.lines.filter((l) => l.m)) { assert.equal(m.open.length, 2); assert.equal(P.question(s, m, low), null, 'no question while the answer cannot be known'); const r = P.sow(s, m.id, low.id, dice(seed)); assert.deepEqual(r.learned, [m.id]); assert.equal(m.open.length, 0); }
        assert.equal(s.did.solved, 3);
    }
});

test('questions: four different answers with the right one among them; a wrong guess costs nothing, a right one is not asked twice', () => {
    P.SEASONS.forEach((d, i) => {
        const s = P.fresh(); P.start(s, i); P.addLine(s, [[1, 0], [1, 0]], []); P.addLine(s, [[1, 0], [1, 1]], []); P.addLine(s, [[0, 0], [1, 0]], []);
        for (const a of s.lines) for (const b of s.lines) for (let k = 0; k < 8; k++) {
            const q = P.question(s, a, b); if (!q) break;
            assert.equal(new Set(q.options.map((p) => p.toFixed(5))).size, 4, d.id); assert.ok(q.options.some((p) => Math.abs(p - q.p) < 1e-6));
            const seeds = s.seeds, stars = s.stars; assert.equal(P.answer(s, q, q.options.find((p) => Math.abs(p - q.p) > 1e-6)!), false); assert.deepEqual([s.seeds, s.stars], [seeds, stars]);
            assert.equal(P.question(s, a, b)?.key, q.key); assert.ok(P.answer(s, q, q.p)); assert.notEqual(P.question(s, a, b)?.key, q.key);
        }
    });
});

test('harvest: a pure line gives only its own kind, a hybrid gives its share', () => {
    const s = P.fresh(); near(P.share(s, s.lines[1], { A: 0 }), 1); near(P.share(s, s.lines[0], { A: 0 }), 0);
    near(P.share(s, P.addLine(s, [[1, 0], [1, 1]], []), { A: 0 }), 1 / 4);
});

test('the big field: selfing halves the mixed plants and keeps the alleles; one random generation brings 1:2:1 back', () => {
    const s = P.fresh(); P.start(s, 4); const freq = () => s.field.n[2] + s.field.n[1] / 2;
    assert.ok(P.fieldAct(s)); assert.deepEqual(s.field.n, [0.25, 0.5, 0.25]); assert.equal(P.fieldAnswer(s, 0.25), false); assert.ok(P.fieldAnswer(s, 0.5));
    P.fieldAct(s); assert.equal(P.fieldAnswer(s, 1 / 8), false, 'both generations first'); P.fieldAct(s); near(s.field.n[1], 1 / 8); near(freq(), 0.5); assert.ok(P.fieldAnswer(s, 1 / 8)); assert.ok(P.fieldAnswer(s, 0.5));
    P.fieldAct(s); near(s.field.n[2], 0.25); assert.ok(P.fieldAnswer(s, 0.25)); P.fieldAct(s); near(s.field.n[2], 0.16); near(s.field.n[1], 0.48); assert.ok(P.fieldAnswer(s, 0.4)); assert.ok(P.fieldAnswer(s, 0.48)); assert.equal(s.field.step, P.FIELD.length);
    for (const f of P.FIELD) { assert.ok(f.options.includes(f.right)); assert.equal(new Set(f.options).size, 4); for (const k of ['do', 'ask', 'why']) assert.equal(X.FIELD[f.id][k].length, 2); }
});

test('the genetic code is the standard one', () => {
    const table: Record<string, string> = { AUG: 'M', UUU: 'F', UGG: 'W', UAA: '*', UAG: '*', UGA: '*', GCU: 'A', GCG: 'A', ACU: 'T', ACG: 'T', GAA: 'E', AAA: 'K', CAU: 'H', GGC: 'G', AGA: 'R', AGU: 'S', AUA: 'I', UAC: 'Y', CAG: 'Q', AAC: 'N', GAC: 'D', UGC: 'C', CCA: 'P', GUU: 'V', UUA: 'L', CUG: 'L' };
    for (const [c, a] of Object.entries(table)) assert.equal(P.amino(c), a, c);
    const n: Record<string, number> = {}; for (const a of 'UCAG') for (const b of 'UCAG') for (const c of 'UCAG') n[P.amino(a + b + c)] = (n[P.amino(a + b + c)] || 0) + 1;
    assert.deepEqual(n, { F: 2, L: 6, S: 6, Y: 2, '*': 3, C: 2, W: 1, P: 4, H: 2, Q: 2, R: 6, I: 3, M: 1, T: 4, N: 2, K: 2, V: 4, A: 4, D: 2, E: 2, G: 4 });
    assert.equal([...P.CODES.copy.from!].map((b) => P.partner(b, 'dna')).join(''), 'ATGCCTAG'); assert.equal([...P.CODES.write.from!].map((b) => P.partner(b, 'rna')).join(''), 'AUGGCUUUC');
    // Mendel's short peas: G to A turns alanine into threonine whatever the third letter is.
    for (const x of 'UCAG') { assert.equal(P.amino('GC' + x), 'A'); assert.equal(P.amino('AC' + x), 'T'); }
});

test('buying: the shown number is what it gives, no overspending, stars never fall', () => {
    const s = P.fresh(); assert.equal(P.buyTool(s, 'trellis'), false); s.seeds = 1e6;
    for (const t of ['trellis', 'soil', 'house']) { const after = P.toolAfter(s, t), cost = P.toolCost(s, t), had = s.seeds; assert.ok(P.buyTool(s, t)); near(P.rate(s), after, 1e-6); assert.equal(s.seeds, had - cost); }
    while (P.buyPlot(s)); assert.equal(s.plots.length, 8); assert.equal(P.plotCost(s), Infinity); assert.equal(s.stars, 0);
});

test('away: half speed, at most eight hours, a clock set back gives nothing', () => {
    const s = P.fresh(), r = P.rate(s); near(P.away(s, 600).amount, r * 300, 1e-6); const long = P.away(s, 9e5); assert.ok(long.capped); near(long.amount, r * P.AWAY_CAP / 2, 1e-3); assert.equal(P.away(s, -50).amount, 0);
});

test('every season can be finished with all 30 stars in one sitting, by a newcomer too, and tasks give stars once', async () => {
    const { playSeason, dice } = await sim();
    for (const seed of [1, 2, 3, 4, 5]) { const s = P.fresh(); P.SEASONS.forEach((d, i) => { P.start(s, i); const r = playSeason(s, 3600, dice(seed * 10 + i)); assert.equal(s.stars, 30, d.id); assert.ok(r.minutes < 15, `${d.id}: ${r.minutes} minutes`); assert.equal(r.log.length, d.tasks.length); assert.equal(P.finish(s), 30); }); }
    const s = P.fresh(); P.start(s, 4); assert.ok(playSeason(s).minutes < 15, 'the last season needs nothing from the others');
});

test('seasons open by stars, pure lines stay, the rest starts over', () => {
    const s = P.fresh(); assert.ok(P.open(s, 0)); assert.equal(P.open(s, 1), false); assert.equal(P.canEnd(s), false);
    s.best.first = P.UNLOCK_AT; assert.ok(P.open(s, 1)); assert.equal(P.open(s, 2), false);
    s.seeds = 99; s.tools.trellis = 3; const pures = Object.keys(s.pures).length; P.start(s, 1); assert.equal(s.seeds, 0); assert.equal(s.tools.trellis, 0); assert.equal(s.stars, 0); assert.ok(Object.keys(s.pures).length >= pures);
});

test('a saved garden comes back the same; broken or odd ones never crash', () => {
    const s = P.fresh(); P.step(s, 5); const t = JSON.stringify(s); assert.deepEqual(P.load(t), JSON.parse(t));
    for (const bad of ['', 'null', '{}', '[]', '{"v":1}', t.replace('"stars":0', '"stars":30'), t.replace('"season":0', '"season":9'), t.replace(/"plots":\[[^\]]*\]/, '"plots":[1,77,null]'), t.replace(/"seeds":[\d.]+/, '"seeds":-4'), t.replace(/"tools":\{[^}]*\}/, '"tools":{}')]) assert.equal(P.load(bad), null, bad.slice(0, 40));
});

test('every task has its words and a line on how, in two languages; every fact has a source here and in the document', () => {
    for (const d of P.SEASONS) for (const t of d.tasks) for (const k of ['t', 'how'] as const) { const w = X.TASKS[d.id][t.id][k]; assert.ok(w[0] && w[1] && w[0] !== w[1], `${d.id}.${t.id}`); }
    const src = read('docs/nghiep-vu/84b-pea-garden-sources.md');
    for (const f of [...X.FACTS.map((x) => ({ ...x, did: x.t })), ...X.HISTORY]) { assert.ok(f.src); assert.ok(src.includes(f.did[0]), `84b lacks: ${f.did[0]}`); }
    assert.deepEqual(X.COUNTS.map((c) => c.n), [[5474, 1850], [6022, 2001], [705, 224], [882, 299], [428, 152], [651, 207], [787, 277]]);
    const years = X.HISTORY.map((h) => Number(h.year)); assert.deepEqual(years, [...years].sort((a, b) => a - b));
});

test('the business document: green-light section with sources, G at least 70, what waits for a scientist', () => {
    const doc = read(DOC); assert.match(doc, /## 1\. Cổng 1: Vì sao làm game này/);
    const g = Number(/\*\*G = ([\d,]+)\*\*/.exec(doc)?.[1].replace(',', '.')); assert.ok(g >= 70, String(g));
    const m = [...doc.matchAll(/^\| [^|]+\((0,\d\d)\) \| (\d+) \|/gm)].map((x) => Number(x[1].replace(',', '.')) * Number(x[2])); assert.equal(m.length, 4); near(m.reduce((a, b) => a + b), g, 0.06);
    assert.match(doc, /chờ tiến sĩ xác nhận/i); assert.match(doc, /## 7\. Cổng 2/); assert.ok((doc.match(/https:\/\//g) ?? []).length >= 12);
    assert.equal(X.EXPERT[0], 'Đơn giản hoá, chờ tiến sĩ xác nhận');
});
