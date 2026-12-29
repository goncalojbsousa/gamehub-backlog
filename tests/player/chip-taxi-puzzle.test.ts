import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Taxi Xếp Xe: câu đố trượt xe 6x6. docs/nghiep-vu/60-chip-taxi-xep-xe.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-taxi-puzzle';
const PAGE = 'public/g/chip-taxi-puzzle.html';
const CORE = 'public/g/chip-taxi-puzzle-core.js';
const UI = 'public/g/chip-taxi-puzzle.js';
const VIEW3D = 'public/g/chip-taxi-puzzle-3d.js';
const MIGRATION = 'prisma/migrations/20270121100000_own_game_chip_taxi_puzzle/migration.sql';
const DOC = 'docs/nghiep-vu/60-chip-taxi-xep-xe.md';
const TAXI_ART = 'public/brand/chip-fox/chip-taxi-top.svg';
const HEAD_ART = 'public/brand/chip-fox/chip-taxi-head.svg';
const TEXT = 'public/g/chip-taxi-puzzle-text.js';
const GAME_FILES = [PAGE, CORE, UI, VIEW3D, TEXT];

type Car = { id: string; len: number; h: boolean; lane: number };
type Parsed = { cars: Car[]; pos: number[]; walls: number[] };
const Taxi = createRequire(import.meta.url)('../../' + CORE) as {
    SIZE: number; EXIT_ROW: number; GOAL: number;
    LEVELS: { b: string; n: number }[];
    parse(b: string): Parsed;
    range(cars: Car[], pos: number[], walls: number[], i: number): [number, number];
    moves(cars: Car[], pos: number[], walls: number[]): [number, number][];
    isGoal(pos: number[]): boolean;
    solve(cars: Car[], pos: number[], walls: number[]): [number, number][] | null;
    hint(cars: Car[], pos: number[], walls: number[]): [number, number] | null;
    stars(best: number, moves: number, hinted: boolean): number;
    score(levelNo: number, best: number, moves: number, hinted: boolean): number;
};

test('Chip Taxi Xếp Xe is in the catalogue with page, cover, skill and controls', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Chip Taxi Xếp Xe');
    assert.equal(g.url, '/g/chip-taxi-puzzle.html');
    assert.equal(g.category, 'puzzle');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-chip-taxi-puzzle'); // English address (doc 46)
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['arrows', 'touch', 'mouse']);
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false, 'a higher score is better');
    assert.ok(g.description.length > 40 && g.description.length < 300);
    for (const f of [...GAME_FILES, DOC, TAXI_ART, HEAD_ART, `public${g.image}`, 'public/g/covers/chip-taxi-puzzle.webp', 'public/g/covers/chip-taxi-puzzle-320.webp']) {
        assert.ok(existsSync(f), f);
    }
    assert.ok(statSync(`public${g.image}`).size < 60_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-chip-taxi-puzzle\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
    }
});

test('one migration row: shelf, all ages, score SDK, higher is better', () => {
    const sql = read(MIGRATION);
    assert.match(sql, /\('g9k-chip-taxi-puzzle', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
    assert.equal(sql.match(/INSERT INTO/g)?.length, 1);
});

test('the page loads the SDK first, the game last, and three.js only when 3D is chosen', () => {
    const page = read(PAGE);
    assert.match(page, /<html lang="vi">/);
    assert.match(page, /name="viewport" content="width=device-width, initial-scale=1/);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'clip.js', 'chip-taxi-puzzle-core.js', 'chip-taxi-puzzle-text.js', 'chip-taxi-puzzle.js']);
    assert.doesNotMatch(page, /three/i);
    const ui = read(UI);
    assert.match(ui, /add\('vendor\/three-r128\.min\.js'/);
    assert.match(ui, /add\('chip-taxi-puzzle-3d\.js'/);
    // First load of the 2D board: page, stylesheet, scripts and Chip's taxi, far under 1 MB.
    const files = [PAGE, 'public/g/shell.css', TAXI_ART, ...scripts.map((s) => `public/g/${s}`)];
    const raw = files.reduce((n, f) => n + statSync(f).size, 0);
    const gz = files.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(raw < 176_000, `${raw} bytes raw: keep the 2D game light (the round recorder, clip.js, is part of the load)`);
    assert.ok(gz < 58_000, `${gz} bytes gzip`);
});

test('every level reports one round: start on the first move, one scored end, an unscored end when left midway', () => {
    const js = read(UI);
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 2);
    assert.match(js, /if \(!playing && !won\) \{ playing = true; G9K\.roundStart\(\); \}/);
    assert.match(js, /won = true; playing = false;[\s\S]{0,200}G9K\.roundEnd\(score\);/);
    assert.match(js, /if \(playing && !won\) \{ playing = false; G9K\.roundEnd\(\); \}/);
    assert.match(js, /G9K\.ready\(\)/);
    // Chip only on the end cover, after the round is reported (docs/nghiep-vu/43).
    assert.match(js, /Chip\(function \(\) \{ return cover === mine; \}, 'result'/);
    assert.doesNotMatch(js, /'hint'/, 'no bubble over the board: Chip already rides on the taxi');
});

test('no network, no AI, no outside address, no paid or lucky rewards in the game files', () => {
    for (const f of GAME_FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        assert.doesNotMatch(text, /gemini|googleapis|gstatic|lyria|\.glb\b|cdnjs|unpkg|jsdelivr/i, `${f} reaches the source demo's assets or a CDN`);
        assert.doesNotMatch(text, /\bcoins?\b|xu thưởng|hộp quà|vòng quay|loot|lucky|quảng cáo|\bads?\b|crypto|\bufo\b/i, `${f} has a banned reward or topic`);
        // The genre is generic; its trademarked names are not ours to use.
        assert.doesNotMatch(text, /rush\s*hour|unblock\s*me|parking\s*jam|car\s*out/i, `${f} uses a trademarked game name`);
        assert.doesNotMatch(text, /Chíp/, `${f}: the mascot is "Chip"`);
    }
});

test("Chip's taxi art comes from the canonical drawing, not a copy", () => {
    execFileSync(process.execPath, ['tools/brand/chip-fox/taxi.cjs', '--check'], { stdio: 'pipe' });
    for (const f of GAME_FILES) assert.doesNotMatch(read(f), /<svg|M100 30C142 30/, `${f} keeps no copy of Chip`);
    assert.match(read(UI), /'\.\.\/brand\/chip-fox\/chip-taxi-top\.svg'/);
    assert.match(read(VIEW3D), /'\.\.\/brand\/chip-fox\/chip-taxi-head\.svg'/);
});

test('40 levels, every one solvable in exactly its stated number of moves, harder as they go', () => {
    const L = Taxi.LEVELS;
    assert.equal(L.length, 40);
    const shapes = new Set<string>();
    let prevN = 0;
    for (const [k, lv] of L.entries()) {
        const { cars, pos, walls } = Taxi.parse(lv.b);
        assert.ok(cars.length >= 3 && cars.length <= 15, `level ${k + 1}: ${cars.length} cars`);
        assert.ok(!Taxi.isGoal(pos), `level ${k + 1} starts solved`);
        const path = Taxi.solve(cars, pos, walls);
        assert.ok(path, `level ${k + 1} has no solution`);
        assert.equal(path.length, lv.n, `level ${k + 1}: shortest is ${path.length}, not ${lv.n}`);
        // Replay the solution with the rules: every slide stays inside the car's free range.
        const p = pos.slice();
        for (const [i, to] of path) {
            const [lo, hi] = Taxi.range(cars, p, walls, i);
            assert.ok(to >= lo && to <= hi && to !== p[i], `level ${k + 1}: illegal slide`);
            p[i] = to;
        }
        assert.ok(Taxi.isGoal(p), `level ${k + 1}: the taxi did not reach the gate`);
        // No two levels with the same layout under other car letters.
        const map: Record<string, string> = { '.': '.', x: 'x', A: 'A' };
        let next = 0;
        const shape = lv.b.split('').map((c) => (map[c] ??= String.fromCharCode(98 + next++))).join('');
        assert.ok(!shapes.has(shape), `level ${k + 1} repeats a layout`);
        shapes.add(shape);
        assert.ok(lv.n >= prevN, `level ${k + 1} is easier than the one before`);
        prevN = lv.n;
    }
    assert.ok(L[0].n <= 3, 'the first level is a two- or three-move warm-up');
    assert.ok(L[39].n >= 40, `the last level needs ${L[39].n} moves`);
});

test('a hint is the first move of a shortest solution from where the player is', () => {
    const { cars, pos, walls } = Taxi.parse(Taxi.LEVELS[20].b);
    const p = pos.slice();
    // Wander off the best line, then ask: following hints still reaches the gate.
    const m0 = Taxi.moves(cars, p, walls).find(([i]) => i !== 0)!;
    p[m0[0]] = m0[1];
    let steps = 0;
    while (!Taxi.isGoal(p) && steps < 200) {
        const left = Taxi.solve(cars, p, walls)!.length;
        const h = Taxi.hint(cars, p, walls)!;
        p[h[0]] = h[1];
        assert.equal(Taxi.solve(cars, p, walls)!.length, left - 1, 'a hint brings the gate one move closer');
        steps++;
    }
    assert.ok(Taxi.isGoal(p));
});

test('stars and score: fewer moves are better, a hint caps at two stars, the score is a whole number', () => {
    assert.equal(Taxi.stars(10, 10, false), 3);
    assert.equal(Taxi.stars(10, 15, false), 2);
    assert.equal(Taxi.stars(10, 16, false), 1);
    assert.equal(Taxi.stars(2, 5, false), 2); // small levels keep a slack of 3
    assert.equal(Taxi.stars(10, 10, true), 2);
    assert.equal(Taxi.score(1, 2, 2, false), 100);
    assert.equal(Taxi.score(40, 45, 45, false), 4000);
    assert.equal(Taxi.score(40, 45, 45, true), 3000);
    assert.equal(Taxi.score(10, 10, 20, false), 500);
    for (let k = 1; k <= 40; k++) for (const m of [1, 7, 33]) assert.ok(Number.isInteger(Taxi.score(k, 5, m + 5, m % 2 === 0)));
    // A better solution of the same level always scores higher.
    assert.ok(Taxi.score(5, 8, 8, false) > Taxi.score(5, 8, 9, false));
});

test('the 3D board is optional, offered only with WebGL, and the touch targets stay thumb-sized', () => {
    const ui = read(UI), page = read(PAGE);
    assert.match(ui, /\$\('bView'\)\.hidden = !hasGL/);
    assert.match(ui, /view=2d/);
    assert.match(page, /\.bar button \{[^}]*min-height: 56px/);
    assert.match(page, /\.lv \{[^}]*min-height: 58px/);
    assert.match(page, /#board \{[^}]*touch-action: none/);
    // Pauses with the tab: no new frame is asked for while the page is hidden.
    assert.match(ui, /if \(busyAnim && !document\.hidden\) raf = requestAnimationFrame\(frame\)/);
    // Sounds are synthesised: no audio files.
    for (const f of GAME_FILES) assert.doesNotMatch(read(f), /\.(mp3|ogg|wav|m4a)\b/);
});

test('the business document has the green-light section with sources and a G score of at least 70', () => {
    const doc = read(DOC);
    assert.match(doc, /## 1\. Vì sao làm game này/);
    const g = /\| \*\*G\*\* \| \*\*(\d+)\*\*/.exec(doc);
    assert.ok(g && Number(g[1]) >= 70, 'G ≥ 70');
    assert.ok((doc.match(/\]\(https:\/\//g) ?? []).length >= 5, 'sources are linked');
    assert.match(doc, /không có file LICENSE/i);
    assert.match(doc, /CAO HƠN LÀ TỐT HƠN/);
});
