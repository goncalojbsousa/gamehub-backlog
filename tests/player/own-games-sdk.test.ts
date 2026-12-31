// Every own game speaks to the page through public/g/g9k.js the same way: a round opens and closes, the page hears when the game
// can be played, and a game that keeps a save also says what "Đang chơi dở" may show (docs/nghiep-vu/100 §5). Read from the code;
// the phone tests of each game listen to the real messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';

const require = createRequire(import.meta.url), ROOT = path.join(import.meta.dirname ?? __dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const SHARED = /^(g9k|shell|fx|chip-kit|chip-coach)\.js$/;
const scripts = (html: string) => [...html.matchAll(/<script[^>]*\bsrc="([^"?]+\.js)/g)].map((m) => m[1]);

/** A game's page, and its own code: the scripts beside its page, or for a page in public/g/ itself the ones it loads. */
const GAMES = ownGames.filter((g) => !RETIRED_OWN_GAMES.has(g.id)).map((g) => {
    const file = `public${g.url.split('?')[0]}`, dir = path.dirname(file), html = read(file);
    const files = dir === 'public/g' ? scripts(html).filter((f) => !f.includes('/') && !SHARED.test(f)) : readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.js'));
    return { id: g.id, html, js: [html, ...files.map((f) => read(`${dir}/${f}`))].join('\n') };
});
const without = (has: RegExp, games = GAMES) => games.filter((g) => !has.test(g.js)).map((g) => g.id).sort();
const saving = GAMES.filter((g) => /G9K\.load\(/.test(g.js));

/** Still silent about G9K.ready(), so the page only knows when their frame has loaded. Take a game off once it calls it; no game may be added. */
const NO_READY = ['g9k-2048', 'g9k-ban-sao', 'g9k-co-caro', 'g9k-dau-phao-tuyet', 'g9k-do-min', 'g9k-o-an-quan', 'g9k-sudoku', 'g9k-tinh-nham', 'g9k-xay-thap', 'g9k-xe-ui-tuyet'];
/** Keep no half-played round that opens by itself, so a challenge has nothing to set aside. */
const NOTHING_HALF_WAY = ['g9k-bridge-builder', 'g9k-chip-family-tree-18', 'g9k-chip-spine-disc', 'g9k-co-caro', 'g9k-english-hunt', 'g9k-music-hall'];

test('every own game loads the SDK, opens a round and closes it', () => {
    for (const g of GAMES) assert.match(scripts(g.html)[0] ?? '', /(^|\/)g9k\.js$/, `${g.id}: g9k.js is the first script`);
    // Round() of shell.js does both; a bundled game (chip-courier) reaches the SDK under another name.
    assert.deepEqual(without(/\bRound\(|\.roundStart\(/), [], 'no round_start');
    assert.deepEqual(without(/\bRound\(|\.roundEnd\(/), [], 'no round_end');
});

test('a game says when it can be played; the ones that do not yet are known by name', () => {
    assert.deepEqual(without(/(?:G9K|\(\)\?)\.ready\(/), NO_READY);
});

test('a game that keeps a save says its level and score, and which part is the unfinished round', () => {
    assert.ok(saving.length >= 11, `${saving.length} games keep a save`);
    const call = (g: (typeof GAMES)[number]) => g.js.match(/G9K\.load\(\{[\s\S]*?\}\)\.then/)?.[0] ?? '';
    for (const g of saving) {
        assert.match(call(g), /\bprogress: /, `${g.id}: progress`); assert.match(call(g), /\bshow: /, `${g.id}: show`); assert.match(g.js, /G9K\.save\(/, `${g.id}: save`);
        assert.equal(/\bround: /.test(call(g)), !NOTHING_HALF_WAY.includes(g.id), `${g.id}: round`);
    }
});

test('command-car and time-train: the round opens and closes only through one flag, so each is said once', () => {
    const car = read('public/g/command-car/game.js'), train = read('public/g/time-train/game.js'), count = (s: string, r: RegExp) => s.match(r)?.length ?? 0;
    assert.equal(count(car, /inRound = true; G9K\.roundStart\(\)/g), count(car, /G9K\.roundStart\(/g)); assert.equal(count(car, /if \(inRound\) \{ inRound = false; G9K\.roundEnd\(/g), count(car, /G9K\.roundEnd\(/g));
    assert.equal(count(train, /G9K\.roundStart\(/g), 1); assert.match(train, /if \(!waiting\) return; waiting = false; if \(g\.ref\.mode !== 'two'\) \{ inRound = true; G9K\.roundStart\(\); \}/);
    assert.match(train, /if \(inRound\) \{ inRound = false; G9K\.roundEnd\(\); \}/); assert.match(train, /if \(g\.replay\) G9K\.roundEnd\(\); else if \(m !== 'two'\) G9K\.roundEnd\(g\.score\);/); assert.equal(count(train, /G9K\.roundEnd\(/g), 3);
});

test('command-car and bridge-builder: the line of "Đang chơi dở"', () => {
    const C = require('../../public/g/command-car/core.js'), B = require('../../public/g/bridge-builder/core.js'), today = C.dayOf(Date.now());
    const k = { v: 1, s: { '0.0': [3, 4], '0.1': [2, 5] }, r: 9, now: { c: 0, i: 2, t: '', h: 0 } };
    assert.ok(C.tidy(k).now); assert.deepEqual(C.label(k), { level: 3, score: 5, done: false }, 'the stars in hand, not the record');
    const { now: _, ...rest } = k; assert.equal(C.tidy(rest).now, null); assert.equal(C.reached(C.tidy(rest)), 5, 'a challenge leaves the stars');
    assert.equal(C.label(null).done, true); assert.equal(C.label({ v: 1, now: { c: 0, i: 0, t: '', h: 0 } }).done, false);
    assert.deepEqual([today, today - 1].map((day) => C.label({ v: 1, now: { day, t: '', h: 0 } }).done), [false, true], 'the job of another day is over');
    const all = Object.fromEntries(C.LEVELS.flatMap((l: unknown[], c: number) => l.map((_x, i) => [`${c}.${i}`, [1, 20]]))); assert.equal(C.label({ v: 1, s: all }).done, true);
    const q = (s: number, d = '') => ({ s, p: 0, c: 0, d });
    assert.deepEqual(B.label({ lv: { a: q(3), b: q(1), c: q(0) } }, 16), { level: 3, score: 4, done: false });
    assert.equal(B.label(null, 16).done, true); assert.equal(B.label({ lv: { a: q(0) } }, 16).done, true, 'opened, nothing built'); assert.equal(B.label({ lv: { a: q(0, 'r0,0,2,0') } }, 16).done, false);
    assert.equal(B.label({ lv: { a: q(1), b: q(2) } }, 2).done, true);
});
