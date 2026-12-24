import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { wrongChipNames } from '../../tools/i18n/chip-name.mjs';

// Chip chinh phục tháp cao nhất Thế Giới: sáu chặng xây tháp. docs/nghiep-vu/118-chip-chinh-phuc-thap-cao-nhat.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-tallest-tower', DIR = 'public/g/chip-tallest-tower/', DOC = 'docs/nghiep-vu/118-chip-chinh-phuc-thap-cao-nhat.md', SOURCES = 'docs/nghiep-vu/118b-nguon-thap-cao-nhat.md';
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const FILES = ['index.html', 'game.css', 'data.js', 'core.js', 'text.js', 'notes.js', 'art.js', 'sound.js', 'game.js', ...LANGS.map((l) => `locales/${l}.js`)].map((f) => DIR + f);
const require = createRequire(import.meta.url), load = (f: string) => require('../../' + DIR + f);
type Pile = { sand: number; rock: number; speed: number; d: number; done: boolean; pts: number };
type Wind = { shape: 'square' | 'wing'; w: number[]; need: number; best: number; worst: number; answer: number[] };
/* eslint-disable @typescript-eslint/no-explicit-any */
const C = load('core.js') as any, D = load('data.js') as { record: Record<string, number | string>; next: Record<string, number | string>; words: Record<string, string | number> };
const words = Object.fromEntries(LANGS.map((l) => [l, load(`locales/${l}.js`) as Record<string, string>])), plans = Array.from({ length: C.PLANS as number }, (_x, i) => i), DT = 1 / 60;

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/chip-tallest-tower/index.html'); assert.equal(g.title, 'Chip chinh phục tháp cao nhất Thế Giới'); assert.equal(words.vi.title, g.title);
    for (const f of [...FILES, DOC, SOURCES, DIR + 'chip.svg', ...['.png', '.webp', '-320.webp'].map((e) => 'public/g/covers/chip-tallest-tower' + e)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/chip-tallest-tower.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'REFLEX']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270129100000_own_game_chip_tallest_tower/migration.sql'), /\('g9k-chip-tallest-tower', 'SHELF', 'ALL', 'LOGIC', 'REFLEX', 'DESC', true\)/);
});

test('the SDK loads first and everything a player downloads is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', 'locales/hi.js', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.ok(gz < 160_000, `${gz} bytes gzip`);
});

test('no network, no ads, no logo or company name, no collapse, no climbing dare, no scare words', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\/(?!www\.w3\.org\/2000\/svg)/i, /setInterval/, /setTimeout/, /getUserMedia/, /Math\.random/, /localStorage/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /quỷ|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|kỳ diệu|sụp|sập|collapse|nổ tung|tai nạn|Đã kiểm chứng|\bEmaar\b|\bSkidmore\b|Kingdom Holding|Turner/iu, f);
        if (!f.endsWith('notes.js')) assert.doesNotMatch(text, /Samsung/i, f);
    }
    assert.match(words.vi.model, /không tự leo lên nhà cao tầng/); assert.match(words.en.model, /never climb/);
});

test('twelve languages say the same things, keep every number and the name Chip', () => {
    const keys = Object.keys(words.en), holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const l of LANGS) {
        assert.deepEqual(Object.keys(words[l]).sort(), [...keys].sort(), l); assert.match(words[l].title, /Chip/, l);
        for (const k of keys) { assert.deepEqual(holes(words[l][k]), holes(words.en[k]), `${l}.${k}`); assert.ok(words[l][k].trim(), `${l}.${k}`); assert.deepEqual(wrongChipNames(words[l][k]), [], `${l}.${k}`); }
        if (l !== 'en') assert.ok(keys.filter((k) => words[l][k] === words.en[k] && words.en[k].length > 12).length === 0, `${l}: a sentence is still English`);
    }
    const used = new Set([...read(DIR + 'game.js').matchAll(/\b(?:X|say)\('(\w+)'/g)].map((m) => m[1])); for (const k of used) assert.ok(k in words.en || k === 'wing' || k === 'r' || k === 'n', `game.js asks for ${k}`);
});

test('the record is told "as of" a year, with the next tower, and every real number comes from data.js', () => {
    for (const l of LANGS) { for (const hole of ['{asof}', '{next}', '{nextseen}', '{nextdue}', '{height}']) assert.ok(words[l].n8.includes(hole), `${l}: ${hole}`); assert.ok(words[l].n8t.includes('{asof}'), l); for (let n = 1; n <= 8; n++) assert.doesNotMatch(words[l][`n${n}`].replace(/\{\w+\}/g, '').replace(/11/, ''), /\d/, `${l}.n${n}: a number written by hand`); }
    assert.equal(D.record.height, 828); assert.equal(D.record.floors, 163); assert.equal(D.record.asOf, 2026);
    const book = read(SOURCES); for (const n of ['828', '163', '601', '3,7', '43', '50', '4.000', '32 °C', 'Jeddah Tower']) assert.ok(book.includes(n), n); assert.doesNotMatch(book, /wikipedia\.org/i);
    const notes = JSON.parse(read(`src/data/learn/${ID}.json`)) as { notes: { text: { vi: string } }[] }; assert.equal(notes.notes.length, 8); for (const n of notes.notes) assert.doesNotMatch(n.text.vi, /[{}]/);
});

test('piles: the right depth is always 43 to 50 m, stopping there gives full points, too short is not accepted', () => {
    for (const plan of plans) {
        const s = C.base(plan); for (const p of s.piles as Pile[]) { const need = C.depthFor(p, 100); assert.ok(need >= 43 && need <= 50, `plan ${plan}: ${need}`); }
        assert.equal(C.drill(s, DT, true), ''); assert.equal(C.drill(s, DT, false), 'short'); assert.equal(s.at, 0);
        for (let i = 0; i < 9000 && s.at < 5; i++) { const p = s.piles[s.at] as Pile; C.drill(s, DT, C.gripAt(p, p.d) < 100); }
        s.on = true; const good = C.baseScore(s); assert.ok(good >= 920, `plan ${plan}: ${good}`); s.on = false; assert.equal(C.baseScore(s), good - 160);
        const deep = C.base(plan); for (let i = 0; i < 9000 && deep.at < 5; i++) C.drill(deep, DT, true); assert.ok(C.baseScore(deep) < 400);
    }
});

test('three wings: the best order is really the best, and piling on one wing is the worst', () => {
    const all = (q: number[]) => { let best = Infinity; const go = (i: number, l: number[], sum: number) => { if (sum >= best) return; if (i === q.length) { best = sum; return; } for (let k = 0; k < 3; k++) { const n = [...l]; n[k] += q[i]; go(i + 1, n, sum + C.lean(n[0], n[1], n[2])); } }; go(0, [0, 0, 0], 0); return best; };
    for (const plan of plans) { const s = C.core(plan); assert.ok(Math.abs(all(s.queue) - s.best) < 1e-9); for (let i = 0; i < 12; i++) C.place(s, 0); assert.equal(C.place(s, 0), false); assert.equal(C.coreScore(s), 100); const e = C.core(plan); while (e.at < 12) C.place(e, e.load.indexOf(Math.min(...e.load))); assert.ok(C.coreScore(e) >= 850, 'the hint "lightest wing" is good advice'); }
    assert.deepEqual(C.pull([3, 3, 3]).map(Math.round), [0, 0]);
});

test('wind: different widths beat equal ones, three wings beat a square, and upper parts never stand wider', () => {
    for (const plan of plans) {
        const s = C.wind(plan) as Wind, of = (shape: Wind['shape'], w: number[]) => C.peak({ ...s, shape, w }); assert.ok(C.floors({ w: s.answer }) >= s.need); assert.equal(new Set(s.answer).size, 5);
        assert.ok(of('wing', s.answer) < of('square', s.answer)); assert.ok(of('wing', s.answer) < of('wing', [5, 5, 5, 5, 5])); assert.equal(C.windScore(s), 100); assert.equal(C.windScore({ ...s, shape: 'wing', w: s.answer }), 1000);
        assert.ok(s.best >= 0.9 && s.best <= 1.5, `the best tower sways ${s.best} m, as sources say of the real one`);
    }
    const s = C.wind(0) as Wind; C.widen(s, 0, -1); assert.deepEqual(s.w, [4, 4, 4, 4, 4]); C.widen(s, 4, 1); assert.deepEqual(s.w, [5, 5, 5, 5, 5]); for (let i = 0; i < 9; i++) C.widen(s, 2, 1); assert.deepEqual(s.w, [8, 8, 8, 5, 5]);
});

test('pump and spire: a careful player with 0.2 s reactions does well, letting go does not, nobody gets stuck', () => {
    for (const plan of plans) {
        const lag = 12, a = C.pump(plan, 601), q: boolean[] = []; while (!a.over) { q.push(a.p + a.v * 0.35 < C.band(a).mid); C.pumpStep(a, DT, q.length > lag ? q[q.length - lag] : true); } assert.ok(C.pumpScore(a) > 850); assert.ok(a.t < 25);
        const b = C.pump(plan, 601); while (!b.over && b.t < 90) C.pumpStep(b, DT, false); assert.ok(b.over); assert.ok(C.pumpScore(b) < 200);
        const c = C.spire(plan, 200), r: number[] = []; while (!c.over) { const x = c.a + 0.5 * c.v; r.push(x > 0.04 ? -1 : x < -0.04 ? 1 : 0); C.spireStep(c, DT, r.length > lag ? r[r.length - lag] : 0); } assert.ok(C.spireScore(c) > 850);
        const d = C.spire(plan, 200); while (!d.over && d.t < 90) C.spireStep(d, DT, 0); assert.ok(d.over); assert.ok(C.spireScore(d) < 300);
    }
});

test('hot weather: at night some ice brings every truck under 32 °C; the sum on the screen is the real one', () => {
    for (const plan of plans) {
        const s = C.heat(plan); s.night = true; let day = 0;
        for (const t of s.list) { if (C.warm(t, false, C.ICE_MAX) > 32) day++; const per = C.warm(t, true, 0) - C.warm(t, true, 1), ice = Math.round((C.warm(t, true, 0) - C.AIM) / per); assert.ok(ice > 5 && ice < C.ICE_MAX, `${ice} kg`); assert.ok(Math.abs(per * 10 - 1.65) < 0.1); s.ice = ice; const done = C.pour(s); assert.ok(done.temp <= 32 && done.pts >= 190); }
        assert.ok(day >= 3, `plan ${plan}: by day most trucks are too hot even with all the ice`); assert.ok(C.heatScore(s) >= 950); assert.equal(C.pour(s), null);
    }
    assert.ok(C.truckScore(33) < C.truckScore(29), 'too hot costs more than too cool');
});

test('one build is one round, the save goes through G9K and only good data comes back', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(lastTotal\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1); assert.match(js, /G9K\.ready\(\)/);
    assert.match(js, /G9K\.load\(\{ progress: C\.reached, round: C\.ROUND, show: C\.label \}\)\.then/); assert.deepEqual(C.ROUND, ['run']);
    const run = { plan: 2, pts: [900, 700], sway: null }, k = C.tidy({ v: 1, best: 5000, plays: 3, top: [900], met: { 'tower-spire': 1, 'Bad Id': 1 }, run }); assert.deepEqual(k.run, run); assert.deepEqual(k.met, { 'tower-spire': 1 }); assert.deepEqual(k.top, [900, 0, 0, 0, 0, 0]);
    assert.deepEqual(C.label(k), { level: 3, score: 1600, done: false }); assert.deepEqual(C.label(null), { done: true }); assert.equal(C.reached(k), 23);
    for (const bad of [{ plan: 9, pts: [900] }, { plan: 1, pts: [] }, { plan: 1, pts: [5000] }, { plan: 1, pts: [900, 900, 900, 900, 900, 900] }, 'x']) assert.equal(C.tidy({ run: bad }).run, null); assert.equal(C.tidy({ best: 1e9 }).best, 0); assert.equal(C.tidy('x').best, 0);
    assert.deepEqual([6000, 5100, 5099, 3600, 3599].map((n) => C.stars(n, 6000)), [3, 3, 2, 2, 1]);
});

test('locales hold exactly the twelve languages', () => assert.deepEqual(readdirSync(DIR + 'locales').sort(), LANGS.map((l) => `${l}.js`).sort()));
