import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { EDUCATION_GAMES } from '../../src/data/education';

// Chip Hoà Nhạc. docs/nghiep-vu/107-chip-hoa-nhac.md
const read = (f: string) => readFileSync(f, 'utf8'), require = createRequire(import.meta.url), DIR = 'public/g/music-hall/', ID = 'g9k-music-hall', SOURCES = 'docs/nghiep-vu/107b-nguon-chip-hoa-nhac.md';
const OWN = ['songs.js', 'core.js', 'synth.js', 'text.js', 'notes.js', 'art.js', 'game.js'], FILES = ['index.html', 'game.css', 'chip.svg', ...OWN];
type Seg = [number, number][];
type Note = { i: number; t: number; d: number; b: number; lane: number; midi: number; hold: boolean; who: string; seg: Seg };
type Chart = { notes: Note[]; band: { t: number; who: string; seg: Seg }[]; beats: number; spb: number; lanes: number; end: number; roots: number[] };
type Round = { ch: Chart; sum: number; run: number; best: number; full: number; near: number; miss: number; early: number; late: number; wrong: number; short: number; held: Record<number, unknown> };
type Stage = { id: string; inst: string; lanes: number; song: string[]; from: string[]; parts: [string, string][]; hold?: boolean };
type Kept = { v: number; best: Record<string, number>; stars: Record<string, number>; level: number; plays: number; met: string[] };
const C = require('../../public/g/music-hall/core.js') as {
    LEVELS: { cap: number; full: number; near: number; any: boolean }[]; parse(t: string): { notes: { b: number; d: number; seg: Seg }[]; beats: number }; strings(l: number[], n: number): Record<number, number>; chart(s: Stage, l: number, lanes?: number): Chart; create(c: Chart, l: number): Round;
    press(g: Round, lane: number, t: number, by?: unknown): { note?: Note; grade?: string; wrong?: boolean } | null; release(g: Round, lane: number, t: number, by?: unknown): { early: boolean } | null; tick(g: Round, t: number): { missed: Note[]; done: Note[] }; score(g: Round): number; stars(g: Round): number; advice(g: Round): string; lagOf(t: number[]): number | null; reached(raw: unknown): number; lagFrom(x: unknown): number | null; load(raw: unknown, ids: string[]): Kept; fresh(): Kept;
};
const { STAGES } = require('../../public/g/music-hall/songs.js') as { STAGES: Stage[] };
const Y = require('../../public/g/music-hall/synth.js') as { RATE: number; WHO: string[]; hz(m: number): number; make(who: string, seg: Seg): Float32Array };
const N = require('../../public/g/music-hall/notes.js') as { tips: Record<string, { title: string[]; text: string[] }>; found: Record<string, { title: string[]; text: string[] }>; OF: Record<string, string[]>; TIP: Record<string, string> };
const X = require('../../public/g/music-hall/text.js') as Record<string, unknown> & { TITLE: string[]; NAME: Record<string, string[]>; HOW: Record<string, string[]>; SAY: Record<string, string[]> };

/** Plays a chart: each note `off(i)` seconds from its time, long ones let go after `keep` of their length. */
function play(s: Stage, level: number, off: (i: number) => number | null = () => 0, keep = 1.05, lane = (n: Note) => n.lane): Round {
    const g = C.create(C.chart(s, level), level), acts: { t: number; run: () => void }[] = [];
    for (const n of g.ch.notes) { const o = off(n.i); if (o === null) continue; acts.push({ t: n.t + o, run: () => C.press(g, lane(n), n.t + o) }); if (n.hold && keep < 1) acts.push({ t: n.t + n.d * keep, run: () => C.release(g, lane(n), n.t + n.d * keep) }); }
    acts.sort((a, b) => a.t - b.t); for (const a of acts) { C.tick(g, a.t); a.run(); } C.tick(g, g.ch.end + 5); return g;
}

test('music hall is in the catalogue with its files, cover, skills, controls, subject and curation row', () => {
    const own = ownGames.find((g) => g.id === ID)!; assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/music-hall/index.html'); assert.equal(own.title, X.TITLE[0]);
    for (const f of [...FILES.map((f) => DIR + f), 'docs/nghiep-vu/107-chip-hoa-nhac.md', SOURCES, ...['.png', '.webp', '-320.webp'].map((e) => `public/g/covers/music-hall${e}`)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/music-hall.png').size < 80_000); assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'MEMORY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(EDUCATION_GAMES.music[0], ID); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261223183000_own_game_music_hall/migration.sql'), /\('g9k-music-hall', 'SHELF', 'ALL', 'REFLEX', 'MEMORY', 'DESC', true\)/);
});
test('music hall: the SDK loads first and the whole game with its fonts is far under 1 MB', () => {
    const scripts = [...read(DIR + 'index.html').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...new Set([...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]))]; assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 4);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', '../chip-kit.js', ...scripts, ...fonts].reduce((n, f) => { assert.ok(existsSync(DIR + f), f); return n + gzipSync(readFileSync(DIR + f)).length; }, 0); assert.ok(gz < 190_000, `${gz} bytes gzip`);
});
test('music hall: no network, no microphone, no recordings, nothing Game9K does not allow, one round closed once', () => {
    for (const f of [...OWN, 'index.html', 'game.css']) { const text = read(DIR + f).replaceAll('http://www.w3.org/2000/svg', ''); for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia|mediaDevices/, /\.(mp3|ogg|wav|m4a)\b/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`); assert.doesNotMatch(text, /quỷ|demon|\bghosts?\b|(?<![\p{L}])giết|zombie|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|nobel|Đã kiểm chứng|nhận quà/iu, f); }
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(mode === 'play' \? pts : undefined\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(\)/g)?.length, 1, 'leaving early sends no points'); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /visibilitychange/); assert.match(js, /G9K\.load\(\{ old: 'g9k_music_hall_v1', progress: HallCore\.reached \}\)/); assert.match(js, /G9K\.save\(kept\)/); assert.match(read(DIR + 'index.html'), /chip-coach\.js/);
});
test('seven stages, seven instruments, every tune in whole 2/4 bars, words in two languages', () => {
    assert.deepEqual(STAGES.map((s) => s.id), ['drum', 'trung', 'flute', 'zither', 'moon', 'gourd', 'band']); assert.deepEqual(STAGES.map((s) => s.lanes), [2, 3, 3, 4, 4, 4, 4], 'one more string at a time');
    for (const s of STAGES) { for (const p of s.parts) for (const bar of p[1].split('|')) if (bar.trim()) assert.equal(C.parse(bar).beats % 2, 0, `${s.id}: ${bar}`); assert.ok(s.song[0] && s.song[1] && s.from[0] && s.from[1] && X.NAME[s.id][1] && X.HOW[s.id][1]); }
    const pairs = (v: unknown, at: string): void => { if (Array.isArray(v) && v.every((x) => typeof x === 'string')) { if (/^SOLFA/.test(at)) return assert.equal(v.length, 12); assert.equal(v.length, 2, at); assert.ok(v.every((x) => (x as string).length > 0), at); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) pairs(x, at ? `${at}.${k}` : k); }; pairs(X, '');
    // Facts the notebook tells about the tunes, checked on the notes themselves
    const pitches = (s: Stage) => new Set(s.parts.flatMap((p) => C.parse(p[1]).notes.flatMap((n) => n.seg.map((x) => x[0] % 12)))).size; assert.equal(pitches(STAGES[3]), 5, 'Bắc kim thang uses five notes'); assert.equal(pitches(STAGES[6]), 4, 'Inh lả ơi uses four');
});
test('every song lasts 38 to 82 seconds, asks more on a harder level and never the impossible', () => {
    for (const s of STAGES) { let before = 0; for (const l of [0, 1, 2]) { const c = C.chart(s, l); assert.ok(c.end > 38 && c.end < 82, `${s.id} ${l}: ${c.end}`); assert.ok(c.notes.length >= before, s.id); before = c.notes.length; const last: Record<number, Note> = {}; for (const n of c.notes) { assert.ok(n.lane >= 0 && n.lane < c.lanes); const p = last[n.lane]; if (p) { assert.ok(n.t - p.t > 0.13, `${s.id} ${l}: two taps ${n.t - p.t}`); if (p.hold) assert.ok(p.t + p.d < n.t - 0.1, 'a held note ends before the next on its string'); } last[n.lane] = n; } if (l === 0) c.notes.forEach((n, i) => { assert.equal(n.hold, false); assert.ok(!i || n.t - c.notes[i - 1].t > 0.6 || n.t === c.notes[i - 1].t, `${s.id}: easy leaves time`); }); } }
});
test('low notes are never to the right of higher ones, and one pitch keeps its string', () => {
    for (const s of STAGES.slice(1)) { const c = C.chart(s, 1), at: Record<number, number> = {}; for (const n of c.notes) { assert.equal(at[n.midi] ?? n.lane, n.lane); at[n.midi] = n.lane; } const p = Object.keys(at).map(Number).sort((a, b) => a - b); p.forEach((m, i) => assert.ok(!i || at[m] >= at[p[i - 1]], s.id)); assert.equal(new Set(Object.values(at)).size, c.lanes, 'every string is used'); }
});
test('a clean round gets every point; on Easy any string will do; sloppy, absent and mashing players get less', () => {
    for (const s of STAGES) for (const l of [0, 1, 2]) { const g = play(s, l); assert.equal(g.miss, 0, `${s.id} ${l}`); assert.equal(C.score(g), C.LEVELS[l].cap, `${s.id} ${l}`); assert.equal(C.stars(g), 3); }
    const s = STAGES[3]; assert.equal(C.score(play(s, 0, () => 0, 1, () => 3)), 600); assert.equal(C.stars(play(s, 1, () => 0, 1, (n) => (n.lane + 1) % 4)), 0, 'the wrong string does not count'); assert.equal(C.score(play(s, 1, () => null)), 0);
    const late = play(s, 1, () => 0.13); assert.ok(C.score(late) < 700 && C.score(late) > 400); assert.equal(C.advice(late), 'late'); assert.equal(C.advice(play(s, 1, () => -0.13)), 'early'); assert.equal(C.advice(play(s, 1)), ''); assert.equal(C.advice(play(STAGES[5], 1, () => 0, 0.3)), 'hold'); assert.equal(C.advice(play(s, 1, (i) => (i % 2 ? null : 0))), 'listen');
    const mash = C.create(C.chart(s, 1), 1); for (let t = -1; t < mash.ch.end; t += 0.1) { C.tick(mash, t); for (let i = 0; i < 4; i++) C.press(mash, i, t); } assert.ok(C.stars(mash) <= 1, `hitting everything all the time: ${C.stars(mash)} stars`);
});
test('letting go of a long note early costs a part, holding on costs nothing', () => {
    // Two fingers on one string: the second lands on the next long note before the first has left. The first must not end it.
    const g = C.create(C.chart(STAGES[5], 1), 1), pair = g.ch.notes.map((n) => [n, g.ch.notes.find((o) => o.t > n.t && o.lane === n.lane)] as const).find(([a, b]) => a.hold && b?.hold)!; const [a, b] = pair; C.press(g, a.lane, a.t, 1); C.press(g, a.lane, b!.t, 2); assert.equal(C.release(g, a.lane, b!.t + 0.02, 1), null); assert.equal(g.short, 0); assert.equal(C.release(g, a.lane, b!.t + 0.05, 2)!.early, true); assert.equal(g.short, 1);
    const s = STAGES[2], held = play(s, 1), cut = play(s, 1, () => 0, 0.3); assert.ok(held.ch.notes.some((n) => n.hold)); assert.ok(cut.short > 10); assert.ok(C.score(cut) < C.score(held)); assert.equal(Object.keys(held.held).length, 0);
});
test('late sound: the middle of the taps, no guess when they do not agree', () => {
    assert.equal(C.lagOf([0.18, 0.2, 0.19, 0.21, 0.2, 0.45, 0.2]), 0.2); assert.equal(C.lagOf([0, 0.1, 0.2, 0.3, 0.4, 0.45]), null); assert.equal(C.lagOf([0.1, 0.1]), null); assert.equal(C.lagOf([-0.03, -0.02, -0.03, -0.02, -0.03, -0.02]), 0, 'never below nothing');
});
test('what is kept is one small object; nonsense in it is dropped', () => {
    const ids = STAGES.map((s) => s.id), k = C.load({ best: { drum1: 640, drum2: 5000, x1: 3 }, stars: { drum1: 2, trung0: 9 }, level: 2, lag: 0.18, plays: 4, met: ['rice-drum', '<b>', 7] }, ids);
    assert.deepEqual(k, { v: 1, best: { drum1: 640 }, stars: { drum1: 2 }, level: 2, plays: 4, met: ['rice-drum'] }, 'the delay of one device does not travel with the account'); assert.equal(C.lagFrom(0.18), 0.18); assert.equal(C.lagFrom(9), null); assert.equal(C.reached(k), 641); assert.equal(C.reached(null), 0); assert.ok(C.reached({ ...k, best: { drum1: 640, drum2: 10 } }) > C.reached(k), 'further is more'); for (const bad of [null, 'x', 5, [], { best: 1, met: 'a' }]) assert.equal(C.load(bad, ids).level, 1);
    const full = C.fresh(); for (const id of ids) for (const l of [0, 1, 2]) { full.best[id + l] = 999; full.stars[id + l] = 3; } full.met = [...Object.keys(N.found), ...Object.keys(N.tips)]; assert.ok(JSON.stringify(full).length < 2000, 'small enough to travel with the account');
});
/** Pitch of a sound, from how it repeats itself. */
function pitch(b: Float32Array, near: number): number { const s = b.subarray(4800, 7800), ac = (l: number) => { let v = 0; for (let i = 0; i < s.length - l; i++) v += s[i] * s[i + l]; return v; }; let top = 0, at = 0; for (let l = Math.floor(Y.RATE / near / 1.1); l <= Math.ceil((Y.RATE / near) * 1.1); l++) { const v = ac(l); if (v > top) { top = v; at = l; } } const a = ac(at - 1), c = ac(at + 1); return Y.RATE / (at + (a - c) / (2 * (a - 2 * top + c))); }
test('every instrument is in tune within 8 cents, starts at once, never clips and ends in silence', () => {
    for (const who of Y.WHO) for (const m of who === 'drum' ? [0, 1] : ['zither', 'moon', 'gourd', 'flute', 'trung'].includes(who) ? [59, 65, 72, 79] : [40]) {
        const b = Y.make(who, [[m, 0.5]]); let top = 0, first = -1; b.forEach((v, i) => { assert.ok(Number.isFinite(v)); top = Math.max(top, Math.abs(v)); if (first < 0 && Math.abs(v) > 0.05) first = i; }); assert.ok(top > 0.3 && top <= 1, `${who} ${m}: ${top}`); assert.ok(first / Y.RATE < 0.02, `${who} answers a tap at once`); assert.ok(Math.abs(b[b.length - 1]) < 0.03, `${who} ends softly`);
        if (['zither', 'moon', 'gourd', 'flute', 'trung'].includes(who)) { const want = Y.hz(m + (who === 'flute' ? 12 : 0)), cents = 1200 * Math.log2(pitch(b, want) / want); assert.ok(Math.abs(cents) < 8, `${who} ${m}: ${cents.toFixed(1)} cents`); }
    }
    const slide = Y.make('gourd', [[60, 0.4], [67, 0.6]]), end = slide.subarray(Math.round(0.55 * Y.RATE)); assert.ok(Math.abs(1200 * Math.log2(pitch(end, Y.hz(67)) / Y.hz(67))) < 30, 'a slur arrives on its second note');
});
test('the notebook: two pages for each stage, a tip for each slip, short enough, every page has its source', () => {
    const src = read(SOURCES), all = { ...N.tips, ...N.found }; assert.deepEqual(Object.values(N.OF).flat().sort(), Object.keys(N.found).sort()); for (const s of STAGES) assert.equal(N.OF[s.id].length, 2); for (const [k, tip] of Object.entries(N.TIP)) { assert.ok(N.tips[tip], tip); assert.ok(X.SAY[k][0] && X.SAY[k][1]); }
    for (const [id, n] of Object.entries(all)) { assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); for (const i of [0, 1]) { assert.ok(n.title[i].length > 0 && n.title[i].length <= 80, id); assert.ok(n.text[i].length > 60 && n.text[i].length <= 500, `${id}: ${n.text[i].length}`); } assert.ok(src.includes('`' + id + '`'), `${id} has no source line in 107b`); }
});
