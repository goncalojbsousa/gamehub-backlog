import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Rung Chuông Đêm Đông: dàn chuông tay, một hoặc hai người. docs/nghiep-vu/105-winter-bells.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-winter-bells', DIR = 'public/g/winter-bells/', DOC = 'docs/nghiep-vu/105-winter-bells.md', SOURCES = 'docs/nghiep-vu/105b-winter-bells-sources.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'sound.js', 'game.js'].map((f) => DIR + f), FACES = ['chip', 'brother', 'father', 'mother', 'grandma', 'grandpa', 'sister'].map((f) => DIR + f + '.svg');
type Song = { id: string; bpm: number; bar: number; turns: number; up: number; tune: string; under: string };
type Note = { t: number; midi: number; bell: number; side: number; mine: boolean; pair: number; long: boolean; got: string; beat: number; second?: boolean };
type Chart = { bells: number[]; side: number[]; notes: Note[]; under: { t: number; ms: number }[]; pairs: number; intro: number; end: number; beat: number };
type State = { chart: Chart; due: Note[]; score: number; chain: number; best: number; near: number; far: number; missed: number; spare: number; together: number };
type Level = 'easy' | 'medium' | 'hard';
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    SONGS: Song[]; LEVELS: Record<Level, { near: number; far: number }>; song(id: string): Song | null; pitch(t: string): number; read(t: string): { notes: { at: number; beats: number; midi: number }[]; beats: number }; chords(t: string): { beats: number }; bellsOf(s: Song): number[];
    chart(s: Song, l: Level, two: boolean): Chart; create(c: Chart): State; ring(s: State, b: number, t: number): { kind: string; points: number; together: boolean; note: Note | null }; pass(s: State, t: number): Note[]; part(s: State): number; stars(s: State): number; times(s: State): number;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; SONGS: Record<string, { name: string[]; old: string[]; fact: string[] }>; NOTES: Record<number, string[]>; LEVELS: Record<string, string[]> };
const LEVELS: Level[] = ['easy', 'medium', 'hard'];
/** Everybody rings every bell; skip leaves out every n-th note, late moves each ring by so many ms. */
function play(song: Song, level: Level, two: boolean, skip = 0, late = 0): State {
    const s = P.create(P.chart(song, level, two)); s.due.forEach((n, i) => { P.pass(s, n.t + late); if (!skip || i % skip) P.ring(s, n.bell, n.t + late); }); P.pass(s, 1e9); return s;
}

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!; assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/winter-bells/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, ...FACES, DOC, SOURCES, 'public/g/covers/winter-bells.png', 'public/g/covers/winter-bells.webp', 'public/g/covers/winter-bells-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/winter-bells.png').size < 90_000, 'cover too heavy for a card'); assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'CREATIVITY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261223150000_own_game_winter_bells/migration.sql'), /\('g9k-winter-bells', 'SHELF', 'ALL', 'REFLEX', 'CREATIVITY', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]); assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', '../shell.css', ...scripts, ...fonts].map((f) => DIR + f).concat(FACES).reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0); assert.ok(gz < 150_000, `${gz} bytes gzip`);
});

test('no network, no recordings, no ads, nothing about faith, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f); for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /setInterval/, /\.(?:mp3|ogg|wav|m4a)\b/i, /decodeAudioData/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        // Rule A6 and docs/quy-tac/01-san-pham.md: the season for everybody, no words of any religion.
        assert.doesNotMatch(text, /(?<![\p{L}])(?:Chúa|Kinh Thánh|Thánh|nhà thờ|cầu nguyện|đi lễ|Phục Sinh|thiên thần|hang đá)(?![\p{L}])|\b(?:Jesus|Christ|God|Lord(?! Pierpont)|Bible|church|pray|prayer|holy|angels?|nativity|saint|hymn)\b/iu, f);
        assert.doesNotMatch(text, /(?<![\p{L}])ma(?![\p{L}])|quỷ|demon|\bghosts?\b|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|chỉ còn|Đã kiểm chứng/iu, f);
    }
});

test('one song is one round, closed once; a team round sends no score', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 1); assert.match(js, /G9K\.roundEnd\(two \? undefined : round\.score\)/); assert.match(js, /G9K\.ready\(\)/);
});

test('six tunes, each with whole bars, chords under every beat, a name and a story in two languages', () => {
    assert.deepEqual(P.SONGS.map((s) => s.id), ['star', 'joy', 'fir', 'sleigh', 'halls', 'syne']); assert.deepEqual([P.pitch('c4'), P.pitch('bb4'), P.pitch('g3')], [60, 70, 55]);
    for (const s of P.SONGS) {
        const beats = P.read(s.tune).beats; assert.equal(beats, P.chords(s.under).beats, `${s.id}: chords and tune end together`); assert.equal(beats % s.bar, 0, `${s.id}: whole bars`);
        const bells = P.bellsOf(s); assert.ok(bells.length >= 5 && bells.length <= 8, s.id); for (const b of bells) assert.ok(X.NOTES[b % 12], `${s.id}: ${b} has a name`);
        for (const w of [X.SONGS[s.id].name, X.SONGS[s.id].old, X.SONGS[s.id].fact]) assert.ok(w[0] && w[1]);
    }
    // The first notes of each tune, as everybody knows them.
    const start = (id: string, n: number) => P.read(P.song(id)!.tune).notes.slice(0, n).map((x) => x.midi);
    assert.deepEqual(start('star', 7), [60, 60, 67, 67, 69, 69, 67]); assert.deepEqual(start('joy', 8), [64, 64, 65, 67, 67, 65, 64, 62]); assert.deepEqual(start('halls', 8), [72, 70, 69, 67, 65, 67, 69, 65]); assert.deepEqual(start('syne', 5), [60, 65, 65, 65, 69]); assert.deepEqual(start('sleigh', 5), [55, 64, 62, 60, 55]);
});

test('every round lasts between half a minute and a minute and a half, and no hand has more than four bells', () => {
    for (const s of P.SONGS) for (const l of LEVELS) for (const two of [false, true]) {
        const c = P.chart(s, l, two), n = (side: number) => c.side.filter((x) => x === side).length, name = `${s.id} ${l} ${two}`; assert.ok(c.end > 30_000 && c.end < 90_000, `${name}: ${c.end}`); assert.ok(n(0) >= 1 && n(0) <= 4 && n(1) >= 1 && n(1) <= 4, name); assert.equal(c.notes.length, new Set(c.notes.map((x) => x.t + '/' + x.bell)).size, `${name}: a bell is never asked twice at once`);
        assert.ok(c.notes[0].t >= 1200 && c.under[0].t >= 1200, 'time to get ready');
    }
});

test('the easy level leaves the quick notes to the family; harder levels ask for more and go faster', () => {
    for (const s of P.SONGS) {
        const [e, m, h] = LEVELS.map((l) => P.chart(s, l, false)), mine = (c: Chart) => c.notes.filter((n) => n.mine), gap = (c: Chart) => { const t = [...new Set(mine(c).map((n) => n.t))]; return Math.min(...t.slice(1).map((x, i) => x - t[i])); };
        assert.ok(gap(e) >= 479, s.id); assert.ok(gap(m) >= 189, s.id); assert.ok(gap(h) >= 159, s.id); assert.ok(mine(e).length <= mine(m).length && mine(m).length <= mine(h).length, s.id); assert.ok(h.end < m.end && m.end < e.end, s.id); assert.equal(e.pairs, 0); assert.equal(m.pairs, 0); assert.ok(h.pairs > 0, s.id);
    }
});

test('with two players both hands are needed: each rings a fair share, and long notes ask for both', () => {
    for (const s of P.SONGS) for (const l of LEVELS) {
        const c = P.chart(s, l, true), due = c.notes.filter((n) => n.mine), left = due.filter((n) => !n.side).length / due.length; assert.ok(left > 0.4 && left < 0.6, `${s.id} ${l}: ${left}`); assert.ok(c.pairs >= 4, `${s.id} ${l}`);
        for (const n of due.filter((x) => x.second)) { const mate = due.find((x) => x.pair === n.pair && x !== n)!; assert.equal(mate.t, n.t); assert.notEqual(mate.side, n.side); assert.ok([3, 4, 5, 7, 8, 9, 12].includes(Math.abs(mate.midi - n.midi)), 'the two bells sound well together'); }
        const alone = P.create(c); alone.due.filter((n) => !n.side).forEach((n) => { P.pass(alone, n.t); P.ring(alone, n.bell, n.t); }); P.pass(alone, 1e9); assert.ok(P.stars(alone) < 2, `${s.id} ${l}: one player cannot light the town for two`); assert.equal(alone.together, 0);
    }
});

test('close to the beat is worth more, too far is nothing, and a miss never stops the song', () => {
    const s = P.create(P.chart(P.SONGS[0], 'medium', false)), [a, b, c] = s.due, L = P.LEVELS.medium; assert.equal(P.ring(s, a.bell, a.t - L.far - 5).kind, 'spare'); assert.equal(s.score, 0);
    assert.deepEqual([P.ring(s, a.bell, a.t + 10).kind, s.score], ['near', 150]); assert.equal(P.ring(s, a.bell, a.t + 20).kind, 'spare', 'one note is rung once'); assert.equal(s.chain, 0, 'a stray ring ends the run'); assert.deepEqual([P.ring(s, b.bell, b.t - L.near - 10).kind, s.score], ['far', 240]);
    assert.deepEqual(P.pass(s, c.t + L.far + 1), [c]); assert.equal(s.missed, 1); assert.equal(s.chain, 0); assert.equal(P.ring(s, c.bell, c.t + L.far + 2).kind, 'spare');
    const e = P.create(P.chart(P.SONGS[0], 'easy', false)); P.ring(e, e.due[0].bell, e.due[0].t); P.ring(e, 0, 0); assert.equal(e.chain, 1, 'on the easy level a stray ring is just a ring');
});

test('stars follow how much was rung; a full round beats a broken one; every score is whole', () => {
    for (const s of P.SONGS) for (const l of LEVELS) {
        const full = play(s, l, false), some = play(s, l, false, 6), half = play(s, l, false, 2), none = P.create(P.chart(s, l, false)); P.pass(none, 1e9);
        assert.equal(P.stars(full), 3); assert.equal(full.best, full.due.length); assert.equal(P.part(full), 1); assert.equal(P.stars(some), 2, s.id + l); assert.equal(P.stars(half), 1); assert.equal(P.stars(none), 0); assert.equal(none.score, 0); assert.ok(full.score > some.score && some.score > half.score); for (const x of [full, some, half]) assert.ok(Number.isInteger(x.score));
        assert.ok(play(s, l, false, 0, P.LEVELS[l].near + 5).score < full.score, 'a little late is worth less'); assert.ok(P.times(full) <= 4);
    }
    const team = play(P.SONGS[0], 'easy', true); assert.equal(team.together, team.chart.pairs);
});
