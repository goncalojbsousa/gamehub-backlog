import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { wrongChipNames } from '../../tools/i18n/chip-name.mjs';

// Chip thiết kế vườn: xếp cây lên mảnh đất rồi cho ba mùa đi qua. docs/nghiep-vu/125-chip-thiet-ke-vuon.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-garden-design', DIR = 'public/g/chip-garden-design/', DOC = 'docs/nghiep-vu/125-chip-thiet-ke-vuon.md', SOURCES = 'docs/nghiep-vu/125b-nguon-thiet-ke-vuon.md';
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const FILES = ['index.html', 'game.css', 'data.js', 'core.js', 'text.js', 'notes.js', 'plan.js', 'sound.js', 'game.js', 'models.js', 'scene.js', ...LANGS.map((l) => `locales/${l}.js`)].map((f) => DIR + f);
const require = createRequire(import.meta.url), load = (f: string) => require('../../' + DIR + f);
/* eslint-disable @typescript-eslint/no-explicit-any */
const C = load('core.js') as any, D = load('data.js') as any, words = Object.fromEntries(LANGS.map((l) => [l, load(`locales/${l}.js`) as Record<string, string>]));
type Garden = { left: number; step: number; water: number; cells: Record<string, any>; guests: number[]; used: number; most: number };
const lay = (g: Garden, lines: string[]) => { for (const line of lines) { const [what, ...at] = line.split(' '); for (const q of at) { const [x, y] = q.split(',').map(Number); assert.equal(C.put(g, what, x, y), '', `${what} ${q}`); } } return g; };
const year = (g: Garden, water = 1) => { g.water = water; while (C.season(g)); return C.score(g) as number; };
const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
/** Một vườn tốt cho mỗi mảnh đất, tìm bằng máy: [mức tưới, các món]. */
const GOOD: Record<string, [number, string[]]> = {
    alley: [0, ['frame 4,3', 'mound 1,4 4,3 3,6 1,6 1,2', 'almond 1,4', 'cajuput 3,6', 'hibiscus 3,5', 'jasmine 1,6', 'pea 4,3', 'pepper 1,2 1,5 4,4 3,1', 'taro 4,6 2,1 2,6', 'grass 1,1 2,2', 'mulch 1,4 4,3 3,6 1,6 1,1 1,2 3,5']],
    home: [0, ['pond 1,6', 'frame 4,1 5,6', 'coconut 4,3', 'mango 1,3', 'hibiscus 2,4 5,5', 'jasmine 1,5 6,5', 'paper 4,1', 'pea 5,6', 'grass 6,3 3,1 1,4 2,5 4,4', 'lotus 1,6', 'mulch 4,3 6,3 3,1']],
    river: [0, ['pond 2,3', 'frame 4,1 1,2', 'mound 4,1 3,3 5,2 6,2', 'coconut 5,2', 'flame 3,3', 'cajuput 6,4', 'pomelo 7,0', 'hibiscus 1,4', 'jasmine 3,4 4,0 5,4 7,2', 'paper 4,1', 'pea 1,2', 'taro 7,1', 'grass 6,2 5,1', 'mulch 4,1 3,3 3,4 5,2 6,2 7,0']],
    sand: [0, ['pond 5,2', 'frame 0,4', 'mound 1,3', 'almond 4,3', 'flame 1,3', 'myrtle 5,6', 'mangrove 6,3', 'hibiscus 4,1 5,1', 'jasmine 2,5 2,4 1,5 3,1', 'pea 0,4', 'grass 5,3 6,0 0,6', 'mulch 1,3 6,3 0,4 4,1 5,1']],
    school: [2, ['frame 5,6', 'mound 6,3 4,5 7,5 6,5', 'mango 4,5', 'flame 1,3', 'cajuput 0,6', 'pomelo 6,3', 'areca 7,3', 'hibiscus 7,5 6,5', 'jasmine 3,5', 'pea 5,6', 'pepper 0,1', 'grass 1,6 1,5 0,2 2,6', 'mulch 6,3 4,5 7,5 7,3 5,6 3,5 0,6']],
};

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/chip-garden-design/index.html'); assert.equal(g.title, 'Chip thiết kế vườn'); assert.equal(words.vi.title, g.title);
    for (const f of [...FILES, DOC, SOURCES, DIR + 'chip.svg', DIR + 'sprites.webp', ...['.png', '.webp', '-320.webp'].map((e) => 'public/g/covers/chip-garden-design' + e)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/chip-garden-design.png').size < 100_000, 'cover too heavy for a card'); assert.deepEqual(readdirSync(DIR + 'locales').sort(), LANGS.map((l) => `${l}.js`).sort());
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'CREATIVITY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270201090000_own_game_chip_garden_design/migration.sql'), /\('g9k-chip-garden-design', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true\)/);
});

test('the SDK loads first, 3D comes after the flat plan, and all of it is under 700 kB', () => {
    const html = read(FILES[0]), scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\((\.\.[^)]+)\)/g)].map((m) => m[1]), gz = (l: string[]) => l.reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0);
    assert.equal(scripts[0], '../g9k.js'); assert.ok(!scripts.some((s) => /three|models|scene/.test(s))); assert.ok(existsSync('public/g/vendor/three-r128.LICENSE.txt')); assert.match(html, /three\.js r128: MIT/);
    const first = gz(['index.html', 'game.css', 'chip.svg', 'sprites.webp', '../shell.css', 'locales/hi.js', ...scripts, ...fonts]), deep = gz(['../vendor/three-r128.min.js', 'models.js', 'scene.js']);
    assert.ok(first < 330_000, `${first} bytes before 3D`); assert.ok(first + deep < 700_000, `${first + deep} bytes in all`);
});

test('no network, no ads, no chance, no money, no scare words', () => {
    for (const f of FILES) {
        const text = read(f); for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/, /setTimeout/, /getUserMedia/, /Math\.random/, /localStorage/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /quỷ|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|\bNobel\b|cây chết|\bUFO\b|plantguide/iu, f);
    }
});

test('twelve languages say the same things, keep every hole and the name Chip', () => {
    const keys = Object.keys(words.en), holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const l of LANGS) {
        assert.deepEqual(Object.keys(words[l]).sort(), [...keys].sort(), l); assert.match(words[l].title, /Chip/, l);
        for (const k of keys) { assert.deepEqual(holes(words[l][k]), holes(words.en[k]), `${l}.${k}`); assert.ok(words[l][k].trim(), `${l}.${k}`); assert.deepEqual(wrongChipNames(words[l][k]), [], `${l}.${k}`); }
        if (l !== 'en') assert.deepEqual(keys.filter((k) => words[l][k] === words.en[k] && words.en[k].replace(/\{\w+\}/g, '').length > 12), [], `${l}: a sentence is still English`);
    }
    for (const m of read(DIR + 'game.js').matchAll(/\b(?:X|say|seasonIn)\('(\w+)'/g)) assert.ok(m[1] in words.en || ['s', 'm', 'p', 'f', 'w', 'can', 'light'].some((p) => m[1] === p || m[1] === p + '_') || /_$/.test(m[1]), `game.js asks for ${m[1]}`);
});

test('every species has a real Latin name, a page in the notebook and a row in the sources; poison is told', () => {
    const { PAGES } = load('notes.js') as { PAGES: { id: string; k: string; plant: boolean; source: string }[] }, book = read(SOURCES), kinds = Object.keys(D.PLANTS); assert.equal(kinds.length, 19); assert.equal(PAGES.length, 24);
    for (const k of kinds) { assert.match(D.PLANTS[k].sci, /^[A-Z][a-z]+ [a-z-]+$/); assert.ok(book.includes(D.PLANTS[k].sci), k); assert.ok(PAGES.some((p) => p.k === k && p.source), k); }
    assert.deepEqual(kinds.filter((k) => D.PLANTS[k].toxic).sort(), ['oleander', 'taro']); assert.match(words.vi.f_oleander, /rất độc.*không đốt/i); assert.match(words.vi.f_taro, /nấu chín/); assert.doesNotMatch(book, /wikipedia\.org/i); assert.match(book, /chỉ kiểm qua trích đoạn/i);
    const notes = JSON.parse(read(`src/data/learn/${ID}.json`)) as { notes: unknown[] }; assert.equal(notes.notes.length, 24);
});

test('the plots: maps of one size, a way in, and both sketches can be placed within the work', () => {
    for (const p of D.PLOTS) {
        for (const map of [p.map, p.sun, p.low, p.salt].filter(Array.isArray)) { assert.equal(map.length, p.rows, p.id); for (const row of map) assert.equal(row.length, p.cols, p.id); }
        assert.ok(p.map.join('').includes('p'), p.id); assert.equal(p.asks.length, 3); if (p.asks.includes('path')) assert.ok(/G/.test(p.map.join('')) && /D/.test(p.map.join('')), p.id);
        for (const n of [0, 1]) { const g = C.fresh(p.id) as Garden, items = C.STARTS[p.id][n].reduce((a: number, l: string) => a + l.split(' ').length - 1, 0); C.plant(g, n); let have = 0; C.each(g, (c: any) => { have += (c.p ? 1 : 0) + (c.f ? 1 : 0) + (c.m ? 1 : 0); }); assert.equal(have, items, `${p.id} ${n}`); assert.ok(g.left > 10, 'room to improve'); const s = year(g); assert.ok(s > 150 && s < 550, `${p.id} sketch ${n}: ${s}`); }
    }
});

test('scores: nothing planted is 0, every plot can reach three stars, 1000 is never passed', () => {
    for (const p of D.PLOTS) {
        assert.equal(year(C.fresh(p.id)), 0); const [water, lines] = GOOD[p.id], g = lay(C.fresh(p.id), lines); assert.ok(g.left >= 0); const s = year(g, water); assert.ok(s >= 750 && s <= 1000, `${p.id}: ${s}`); assert.equal(C.stars(s), 3); assert.equal(year(lay(C.fresh(p.id), lines), water), s, 'the same garden, the same score');
    }
    assert.deepEqual([0, 299, 300, 550, 750].map(C.stars), [0, 0, 1, 2, 3]);
});

test('the right place matters: sun, flood, salt, dryness, and what helps', () => {
    const at = (key: string, x: number, y: number, s: number, lines: string[], water = 0) => { const g = lay(C.fresh(key, true), lines); g.water = water; return (C.strain(g, x, y, s) as { k: string }[]).map((b) => b.k); };
    assert.deepEqual(at('home', 3, 0, 0, ['coconut 3,0']), ['dark']); assert.deepEqual(at('home', 0, 5, 0, ['pepper 0,5']), ['sun']); assert.deepEqual(at('home', 3, 0, 0, ['pepper 3,0']), []);
    assert.deepEqual(at('river', 5, 5, 0, ['pomelo 5,5']), ['flood']); assert.deepEqual(at('river', 5, 5, 0, ['cajuput 5,5']), []); assert.deepEqual(at('river', 3, 3, 0, ['mound 3,3', 'pomelo 3,3']), []);
    assert.ok(at('river', 3, 3, 2, ['pomelo 3,3']).includes('salt')); assert.ok(!at('river', 3, 3, 2, ['pomelo 3,3', 'pond 4,3']).includes('salt'), 'a pond beside it'); assert.deepEqual(at('river', 5, 6, 2, ['nipa 5,6'], 1), []);
    assert.ok(at('river', 6, 3, 2, ['mango 6,3'], 2).includes('salt'), 'a lot of river water in the salty season'); assert.ok(!at('river', 6, 3, 2, ['mango 6,3'], 1).includes('salt'));
    assert.ok(at('school', 0, 5, 2, ['areca 0,5']).includes('dry')); assert.equal(C.tile(lay(C.fresh('school', true), ['areca 0,4', 'mulch 0,4']), 0, 4).dry, 2);
    const shade = lay(C.fresh('home', true), ['mango 4,4']); assert.equal(C.tile(shade, 3, 3).shade, 1); assert.equal(C.tile(shade, 5, 5).sun, 2);
});

test('a plant in the wrong place wilts but stays alive, and gets better when it is helped', () => {
    const g = lay(C.fresh('river', true), ['pomelo 5,5']) as Garden; g.water = 2; while (C.season(g)); assert.ok(g.cells['5,5'].h >= 15 && g.cells['5,5'].h < 60);
    const h = lay(C.fresh('river', true), ['pomelo 5,3']) as Garden; C.season(h); const low = h.cells['5,3'].h; assert.ok(low < 80); assert.equal(C.put(h, 'pond', 6, 3), ''); h.water = 1; C.season(h); assert.ok(h.cells['5,3'].h > low);
});

test('work: every item is paid for, full price back before the year and half after, moving costs one', () => {
    const g = C.fresh('home') as Garden, all = g.left; lay(g, ['mango 4,4', 'mulch 4,4', 'pond 0,4', 'lotus 0,4']); assert.equal(g.left, all - 8 - 1 - 4 - 3); assert.equal(C.take(g, 4, 4), 'mango'); assert.equal(g.left, all - 7); assert.equal(C.take(g, 0, 4), 'lotus'); assert.equal(C.take(g, 0, 4), 'pond'); assert.equal(g.left, all); assert.deepEqual(g.cells, {});
    lay(g, ['mango 4,4']); C.season(g); assert.equal(g.left, all - 8 + C.EXTRA); const before = g.left, health = g.cells['4,4'].h; assert.equal(C.move(g, 4, 4, 5, 3), ''); assert.equal(g.left, before - 1); assert.equal(g.cells['5,3'].h, health); C.take(g, 5, 3); assert.equal(g.left, before - 1 + 4);
    const poor = C.fresh('home') as Garden; poor.left = 3; assert.equal(C.put(poor, 'mango', 4, 4), 'nowork'); assert.equal(C.move(poor, 0, 0, 4, 4), 'taken');
    const w = C.fresh('home', true); assert.equal(C.why(w, 'lotus', 4, 4), 'needpond'); assert.equal(C.why(w, 'pea', 4, 4), 'needframe'); assert.equal(C.why(w, 'mango', 0, 0), 'notsoil'); assert.equal(C.why(w, 'mulch', 4, 4), 'mulchplant'); lay(w, ['pond 4,4', 'frame 5,4']); assert.equal(C.why(w, 'mango', 4, 4), 'nopond'); assert.equal(C.why(w, 'mango', 5, 4), 'noframe'); assert.equal(C.why(w, 'path', 4, 4), 'taken');
});

test('the requests: a path that really joins, no poison near children, shade over the yard', () => {
    const ask = (g: Garden, k: string) => (C.asks(g) as { k: string; ok: boolean }[]).find((a) => a.k === k)!.ok; const g = C.fresh('home', true) as Garden; lay(g, ['path 3,5']); assert.equal(ask(g, 'path'), false); lay(g, ['path 3,4']); assert.equal(ask(g, 'path'), true);
    lay(g, ['jasmine 0,5 1,5 0,6 1,6 5,3']); assert.equal(ask(g, 'safe'), true); lay(g, ['oleander 6,3']); assert.equal(ask(g, 'safe'), false); C.take(g, 6, 3); assert.equal(ask(g, 'safe'), true); lay(g, ['mango 4,3']); assert.equal(C.rest(g).cool, 2);
});

test('the garden of the day is the same for everyone, changes, and is a little harder', () => {
    assert.equal(C.dayOf(Date.parse('2026-12-24T16:59:00Z')), C.dayOf(Date.parse('2026-12-24T00:00:00Z'))); assert.notEqual(C.dayOf(Date.parse('2026-12-24T17:00:00Z')), C.dayOf(Date.parse('2026-12-24T16:59:00Z')));
    const day = C.dayOf(Date.parse('2026-12-24T03:00:00Z')); assert.deepEqual(C.plotOf(day), C.plotOf(day)); const ids = new Set([0, 1, 2, 3, 4].map((d) => C.plotOf(day + d).id)); assert.equal(ids.size, 5);
    for (let d = day; d < day + 30; d++) { const p = C.plotOf(d), base = D.PLOTS.find((q: any) => q.id === p.id); assert.ok(p.budget < base.budget && p.budget >= 40); assert.ok(C.plant(C.fresh(d), 0).left >= 0); }
});

test('one year is one round; the save goes through G9K and only good data comes back', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.match(js, /if \(g\.free \|\| live\) return; live = true; G9K\.roundStart\(\);/); assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 1); assert.match(js, /if \(live\) \{ live = false; G9K\.roundEnd\(n\); \}/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /visibilitychange/);
    const g = lay(C.fresh('home'), GOOD.home[1]) as Garden, kept = C.tidy(clone({ v: 1, best: { home: 640, moon: 5, river: 9999 }, plays: 2, met: { 'garden-mango': 1, 'Bad Id': 1 }, now: g, view: 'plan' }));
    assert.deepEqual(kept.now.cells, g.cells); assert.equal(kept.now.left, g.left); assert.deepEqual(kept.best, { home: 640 }); assert.deepEqual(kept.met, { 'garden-mango': 1 }); assert.equal(kept.view, 'plan'); assert.equal(C.reached(kept), 641); assert.equal(C.label(kept).level, 1); assert.equal(C.label(kept).done, false); assert.deepEqual(C.label(null), { done: true });
    assert.ok(JSON.stringify(kept).length < 8000); const rich = clone(g); rich.left = 150; assert.equal(C.tidy({ now: rich }).now.left, g.left, 'no free work from an edited save');
    for (const bad of ['x', { key: 'moon', cells: {} }, { key: 'home', cells: 3 }]) assert.equal(C.tidy({ now: bad }).now, null); const odd = C.tidy({ now: { key: 'home', cells: { '0,0': { p: 'mango', h: 90 }, '4,4': { p: 'constructor' }, '5,4': { p: 'lotus', h: 90 }, '9,9': { f: 'pond' } } } }).now; assert.deepEqual(odd.cells, {});
});
