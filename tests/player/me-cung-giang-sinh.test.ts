import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Mê cung Giáng Sinh: mê cung tuyết, nhặt chữ thành từ. docs/nghiep-vu/36-me-cung-giang-sinh.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-me-cung-giang-sinh';
const PAGE = 'public/g/snow-maze.html';
const CORE = 'public/g/snow-maze-core.js';
const UI = 'public/g/snow-maze.js';
const MIGRATION = 'prisma/migrations/20270116090000_own_game_me_cung_giang_sinh/migration.sql';
const DOC = 'docs/nghiep-vu/36-me-cung-giang-sinh.md';

type Maze = { cols: number; rows: number; open: Uint8Array };
type Item = { kind: 'letter' | 'fake' | 'flake'; ch?: string; index?: number };
type Level = {
    word: string;
    letters: string[];
    maze: Maze;
    start: number;
    goal: number;
    path: number[];
    letterCells: number[];
    items: Record<number, Item>;
    par: number;
};
const M = createRequire(import.meta.url)('../../' + CORE) as {
    LEVELS: number;
    WORDS: Record<'vi' | 'en', string[][]>;
    rng(seed: number): () => number;
    lettersOf(word: string): string[];
    sizeFor(level: number, aspect: number): { cols: number; rows: number };
    generate(cols: number, rows: number, rand: () => number): Maze;
    neighbour(maze: Maze, cell: number, d: number): number;
    bfs(maze: Maze, from: number): { dist: Int32Array };
    pathBetween(maze: Maze, a: number, b: number): number[];
    buildLevel(level: number, aspect: number, lang: string, rand: () => number): Level;
    levelScore(o: { par: number; seconds: number; flakes?: number; wrong?: number; hints?: number }): number;
    slide(maze: Maze, from: number, d: number, stopsAt?: (cell: number) => boolean): number[];
    dirBetween(maze: Maze, a: number, b: number): number;
};

test('Mê cung Giáng Sinh is in the catalogue with page, cover, skill and controls', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Mê cung Giáng Sinh');
    assert.equal(g.url, '/g/snow-maze.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-snow-maze'); // English address, stored id kept (doc 46)
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC']);
    assert.ok(OWN_GAME_PLAY[ID]?.controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.ok(g.description.length > 40 && g.description.length < 300);
    for (const f of [PAGE, CORE, UI, DOC, `public${g.image}`]) assert.ok(existsSync(f), f);
    assert.ok(statSync(`public${g.image}`).size < 60_000, 'cover too heavy for a card');
});

test('one migration row: shelf, all ages, score SDK, higher is better', () => {
    const sql = read(MIGRATION);
    assert.match(sql, /\('g9k-me-cung-giang-sinh', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('light: shared files only, first load far under 1 MB, no pictures to fetch', () => {
    const page = read(PAGE);
    assert.match(page, /<html lang="vi">/);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'clip.js', 'snow-maze-core.js', 'snow-maze.js']);
    const first = [PAGE, 'public/g/shell.css', ...scripts.map((s) => `public/g/${s}`)].reduce((n, f) => n + statSync(f).size, 0);
    assert.ok(first < 165_000, `${first} bytes (the round recorder, clip.js, is part of the load)`);
    for (const f of [PAGE, UI]) assert.doesNotMatch(read(f), /\.(png|jpe?g|webp|gif|mp3|ogg|woff2?)\b/i, f);
    // Draws only while a round is on, and stops with the tab.
    const js = read(UI);
    assert.match(js, /function ensureLoop\(\) \{ if \(!raf && !document\.hidden\) raf = requestAnimationFrame\(frame\); \}/);
    assert.match(js, /devicePixelRatio/);
});

test('rounds go through shell.js: one start, one end with a number, ready once', () => {
    const js = read(UI);
    assert.match(js, /round = Round\(\{/);
    assert.equal(js.match(/round\.end\(/g)?.length, 1);
    assert.match(js, /round\.end\(total, \{/);
    assert.doesNotMatch(js, /G9K\.round(Start|End)/, 'Round() already reports the round');
    assert.equal(js.match(/G9K\.ready\(\)/g)?.length, 1);
});

test('no network, no storage, no outside address, nothing like a prize code', () => {
    for (const f of [PAGE, CORE, UI]) {
        const text = read(f).replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /localStorage/, /sessionStorage/, /import\s*\(/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        // Only the general idea of a word maze: no gift codes, no prizes, no dog, no village home.
        assert.doesNotMatch(text, /giftcode|gift code|mã quà|đổi quà|phần quà|giải thưởng|prize|redeem|chú cún|puppy|về nhà/i, f);
        // Rule A6 (docs/nghiep-vu/28-mua-giang-sinh.md): no festival names or religious words.
        assert.doesNotMatch(text, /Chúa|Kinh Thánh|thiên thần|cầu nguyện|nhà thờ|angel|church|pray|jesus|bible/i, f);
    }
});

test('every word fits its level and spells out of letters, spaces left out', () => {
    for (const lang of ['vi', 'en'] as const) {
        assert.equal(M.WORDS[lang].length, M.LEVELS);
        M.WORDS[lang].forEach((list, level) => {
            assert.ok(list.length >= 3, `${lang} level ${level} needs some variety`);
            for (const w of list) {
                assert.equal(w, w.normalize('NFC').toUpperCase(), w);
                const n = M.lettersOf(w).length;
                assert.ok(n >= 3 && n <= 11, `${w} has ${n} letters`);
            }
        });
    }
    assert.deepEqual(M.lettersOf('TẤT ĐỎ'), ['T', 'Ấ', 'T', 'Đ', 'Ỏ']);
});

test('the maze is perfect: every cell reachable, one path between any two', () => {
    for (let seed = 1; seed <= 20; seed++) {
        const m = M.generate(9, 15, M.rng(seed));
        let passages = 0;
        for (let c = 0; c < m.open.length; c++) for (let d = 0; d < 4; d++) if (M.neighbour(m, c, d) >= 0) passages++;
        // A spanning tree of n cells has n - 1 passages, each seen from both sides.
        assert.equal(passages / 2, m.open.length - 1);
        assert.ok(Array.from(M.bfs(m, 0).dist).every((d) => d >= 0));
    }
});

test('the long side follows the screen: tall on a phone, wide on a laptop', () => {
    assert.deepEqual(M.sizeFor(0, 0.6), { cols: 6, rows: 10 });
    assert.deepEqual(M.sizeFor(5, 1.8), { cols: 20, rows: 11 });
    assert.deepEqual(M.sizeFor(5, 0.2), { cols: 11, rows: 22 });
});

test('letters lie in order on the one path to the tree; fakes and snowflakes only in dead ends', () => {
    for (const lang of ['vi', 'en']) {
        for (let seed = 1; seed <= 40; seed++) {
            const level = seed % 6;
            const L = M.buildLevel(level, seed % 2 ? 0.6 : 1.8, lang, M.rng(seed));
            assert.deepEqual(L.path, M.pathBetween(L.maze, L.start, L.goal));
            const at = L.letterCells.map((c) => L.path.indexOf(c));
            assert.ok(at.every((i, k) => i > 0 && i < L.path.length - 1 && (k === 0 || i > at[k - 1])), `${L.word}: ${at}`);
            assert.equal(L.letterCells.length, L.letters.length);
            L.letterCells.forEach((c, k) => assert.deepEqual(L.items[c], { kind: 'letter', ch: L.letters[k], index: k }));
            const base = (ch: string) => ch.normalize('NFD').charAt(0).replace('Đ', 'D');
            const wordBases = new Set(L.letters.map(base));
            for (const [cell, it] of Object.entries(L.items)) {
                if (it.kind === 'letter') continue;
                assert.equal(L.path.includes(Number(cell)), false, 'nothing but letters on the right path');
                if (it.kind === 'fake') assert.equal(wordBases.has(base(it.ch!)), false, `${it.ch} looks like a letter of ${L.word}`);
            }
            // Walking the right path picks up exactly the word, in order.
            const picked = L.path.map((c) => L.items[c]).filter((it) => it?.kind === 'letter').map((it) => it!.ch);
            assert.deepEqual(picked, L.letters);
        }
    }
});

test('a swipe slides round bends and stops at crossings, items and the tree', () => {
    const L = M.buildLevel(3, 0.6, 'vi', M.rng(7));
    const stops = (c: number) => !!L.items[c] || c === L.goal;
    // Follow the right path swipe by swipe, like a player who knows the way.
    let cur = L.start, swipes = 0;
    const visited = [cur];
    while (cur !== L.goal && swipes < 500) {
        const p = M.pathBetween(L.maze, cur, L.goal);
        const cells = M.slide(L.maze, cur, M.dirBetween(L.maze, p[0], p[1]), stops);
        assert.ok(cells.length > 0);
        for (const c of cells) assert.ok(p.includes(c), 'a slide never takes a turning on its own');
        visited.push(...cells);
        cur = cells[cells.length - 1];
        swipes++;
    }
    assert.equal(cur, L.goal);
    assert.deepEqual(visited, L.path);
    assert.ok(swipes < L.path.length, 'corridors take one swipe, not one per cell');
    // Into a wall: nowhere to go.
    const blocked = [0, 1, 2, 3].find((d) => M.neighbour(L.maze, L.start, d) < 0)!;
    assert.deepEqual(M.slide(L.maze, L.start, blocked), []);
});

test('points: fast and tidy earn more, never below 50, hints and wrong letters cost', () => {
    assert.equal(M.levelScore({ par: 40, seconds: 20 }), 500);
    assert.equal(M.levelScore({ par: 40, seconds: 60 }), 400);
    assert.equal(M.levelScore({ par: 40, seconds: 60, flakes: 2 }), 450);
    assert.equal(M.levelScore({ par: 40, seconds: 60, wrong: 1, hints: 1 }), 260);
    assert.equal(M.levelScore({ par: 10, seconds: 600, wrong: 20, hints: 3 }), 50);
});
