import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Tranh Ô Số: giải đố tranh theo gợi ý số hàng/cột. docs/nghiep-vu/65-game-to-hien-hinh.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-grid-reveal';
const PAGE = 'public/g/grid-reveal.html';
const CORE = 'public/g/grid-reveal-core.js';
const UI = 'public/g/grid-reveal.js';
const GAME_FILES = [PAGE, CORE, UI];

type Level = { a: string; stage: string; g: string; c: string };
type Clues = { rows: number[][]; cols: number[][] };
const require = createRequire(import.meta.url);
const Grid = require('../../' + CORE) as {
    LEVELS: Level[];
    parse(l: Level): { n: number; cells: Uint8Array };
    clues(p: { n: number; cells: Uint8Array }): Clues;
    solveLine(clue: number[], cells: number[]): number[] | null;
    solve(n: number, cl: Clues): { solutions: number; logic: boolean; grid: number[] | null };
    score(n: number, s: number, m: number): number; stars(n: number, s: number, m: number): number;
    daily(date: string): Level & { date: string };
};
const Shapes = require('../../public/g/animal-shapes.js') as { ANIMALS: { id: string }[] };

/** A second, independent check: count solutions by plain backtracking over rows (no line logic). */
function countByRows(n: number, cl: Clues, limit = 2): number {
    const options: number[][][] = cl.rows.map((clue) => {
        const out: number[][] = [];
        (function place(i: number, j: number, line: number[]) {
            if (j === clue.length) { out.push([...line, ...Array(n - line.length).fill(0)]); return; }
            const rest = clue.slice(j + 1).reduce((a, b) => a + b + 1, 0);
            for (let s = i; s + clue[j] + rest <= n; s++) {
                const next = [...line, ...Array(s - line.length).fill(0), ...Array(clue[j]).fill(1)];
                if (j < clue.length - 1) next.push(0);
                place(next.length, j + 1, next);
            }
        })(0, 0, []);
        return out.map((l) => l.slice(0, n));
    });
    let found = 0;
    const grid: number[][] = [];
    function colsOk(full: boolean) {
        for (let x = 0; x < n; x++) {
            const col = grid.map((r) => r[x]);
            const runs: number[] = [];
            let c = 0;
            for (const v of col) { if (v) c++; else if (c) { runs.push(c); c = 0; } }
            const open = c; // a run still growing at the bottom of a partial grid
            if (c) runs.push(c);
            const want = cl.cols[x];
            if (full) { if (runs.join() !== want.join()) return false; continue; }
            // Partial: closed runs must match the clue's start; the open one must not be too long.
            const closed = open ? runs.slice(0, -1) : runs;
            for (let i = 0; i < closed.length; i++) if (closed[i] !== want[i]) return false;
            if (open && (closed.length >= want.length || open > want[closed.length])) return false;
            const filledLeft = want.slice(closed.length).reduce((a, b) => a + b, 0) - (open || 0);
            if (filledLeft > n - grid.length) return false;
        }
        return true;
    }
    (function row(y: number) {
        if (found >= limit) return;
        if (y === n) { if (colsOk(true)) found++; return; }
        for (const o of options[y]) {
            grid.push(o);
            if (colsOk(false)) row(y + 1);
            grid.pop();
            if (found >= limit) return;
        }
    })(0);
    return found;
}

test('Chip Tranh Ô Số is in the catalogue with page, cover, skill, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Chip Tranh Ô Số');
    assert.equal(g.url, '/g/grid-reveal.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-grid-reveal');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['arrows', 'touch', 'mouse']);
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false, 'a higher score is better');
    for (const f of [...GAME_FILES, 'public/g/covers/grid-reveal.png', 'public/g/covers/grid-reveal.webp', 'public/g/covers/grid-reveal-320.webp', 'tools/games/grid-reveal-levels.mjs']) {
        assert.ok(existsSync(f), f);
    }
    assert.ok(statSync('public/g/covers/grid-reveal.png').size < 60_000);
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-grid-reveal\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
    }
});

test('the page loads the SDK first and stays far under 1 MB', () => {
    const scripts = [...read(PAGE).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'clip.js', 'animal-shapes.js', 'grid-reveal-core.js', 'grid-reveal.js']);
    const files = [PAGE, 'public/g/shell.css', ...scripts.map((s) => `public/g/${s}`)];
    const raw = files.reduce((n, f) => n + statSync(f).size, 0);
    const gz = files.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(raw < 156_000, `${raw} bytes raw (the round recorder, clip.js, is part of the load)`);
    assert.ok(gz < 55_000, `${gz} bytes gzip`);
});

test('every puzzle reports one round: start on the first move, one scored end, an unscored end when left', () => {
    const js = read(UI);
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 2);
    assert.match(js, /if \(playing \|\| solved\) return;\s*playing = true;\s*G9K\.roundStart\(\);/);
    assert.match(js, /if \(playing\) \{ playing = false; G9K\.roundEnd\(score\); \}/);
    assert.match(js, /if \(playing\) \{ playing = false; G9K\.roundEnd\(\); \} \/\/ left midway: no score/);
    assert.match(js, /G9K\.ready\(\)/);
    assert.match(js, /if \(busy && !document\.hidden\) raf = requestAnimationFrame\(frame\)/);
});

test('no network, no outside address, no paid or lucky rewards, no trademarked names', () => {
    for (const f of GAME_FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        assert.doesNotMatch(text, /\bcoins?\b|xu thưởng|hộp quà|vòng quay|loot|lucky|quảng cáo|\bads?\b|crypto/i, `${f} has a banned reward`);
        assert.doesNotMatch(text, /picross|fill-a-pix|griddler|hanjie|nonogram/i, `${f} uses a product name of the genre`);
        assert.doesNotMatch(text, /Chíp/);
    }
});

test('at least 30 puzzles, growing from 5x5 to 15x15, each a known animal', () => {
    const L = Grid.LEVELS;
    assert.ok(L.length >= 30, `${L.length} puzzles`);
    let prev = 0;
    const ids = new Set(Shapes.ANIMALS.map((a) => a.id));
    const seen = new Set<string>();
    for (const [i, l] of L.entries()) {
        const p = Grid.parse(l);
        assert.ok(p.n >= 5 && p.n <= 15, `puzzle ${i + 1}: ${p.n}x${p.n}`);
        assert.ok(p.n >= prev, `puzzle ${i + 1} is smaller than the one before`);
        prev = p.n;
        assert.ok(ids.has(l.a), `puzzle ${i + 1}: unknown animal ${l.a}`);
        assert.ok(!seen.has(l.g), `puzzle ${i + 1} repeats a picture`);
        seen.add(l.g);
        assert.ok(l.g.split('/').every((r) => r.length === p.n && /^[#.]+$/.test(r)));
    }
    assert.equal(Grid.parse(L[0]).n, 5, 'a 5x5 warm-up first');
});

test("every puzzle has a colour for each filled cell, from its animal's palette", () => {
    const All = Shapes as unknown as { ANIMALS: { id: string; pal: string[] }[] };
    for (const [i, l] of Grid.LEVELS.entries()) {
        const pal = All.ANIMALS.find((a) => a.id === l.a)!.pal;
        assert.equal(l.c.length, l.g.length, `puzzle ${i + 1}`);
        for (let k = 0; k < l.g.length; k++) {
            if (l.g[k] === '/') assert.equal(l.c[k], '/');
            else if (l.g[k] === '.') assert.equal(l.c[k], '.', `puzzle ${i + 1}: colour on an empty cell`);
            else assert.ok(/\d/.test(l.c[k]) && +l.c[k] < pal.length, `puzzle ${i + 1}: bad colour ${l.c[k]}`);
        }
        assert.ok(new Set(l.c.replace(/[./]/g, '')).size >= (Grid.parse(l).n >= 10 ? 2 : 1), `puzzle ${i + 1}: a coloured picture`);
    }
    const ui = read(UI);
    assert.match(ui, /function factCard\(next\)/);
    assert.match(ui, /mix\(ink, pal\.pal\[/);
});

test('every puzzle has exactly one solution, found by line logic alone, and it is the picture', () => {
    for (const [i, l] of Grid.LEVELS.entries()) {
        const p = Grid.parse(l), cl = Grid.clues(p), r = Grid.solve(p.n, cl);
        assert.equal(r.solutions, 1, `puzzle ${i + 1}: ${r.solutions} solutions`);
        assert.ok(r.logic, `puzzle ${i + 1} needs a guess`);
        assert.deepEqual(r.grid, [...p.cells], `puzzle ${i + 1}: solved to another picture`);
    }
});

test('an independent backtracking count agrees on the small puzzles', () => {
    for (const [i, l] of Grid.LEVELS.entries()) {
        const p = Grid.parse(l);
        if (p.n > 10) continue;
        assert.equal(countByRows(p.n, Grid.clues(p)), 1, `puzzle ${i + 1}`);
    }
    // And it does see two answers where there are two.
    const twin = { n: 2, cells: Uint8Array.from([1, 0, 0, 1]) };
    assert.equal(countByRows(2, Grid.clues(twin)), 2);
    assert.equal(Grid.solve(2, Grid.clues(twin)).solutions, 2);
});

test('the puzzles dropped after review stay out; progress is saved under animal and size', () => {
    const keys = Grid.LEVELS.map((l) => l.a + l.g.indexOf('/'));
    for (const gone of ['sheep10', 'snail10', 'goat12', 'yak15', 'leopard15']) assert.ok(!keys.includes(gone), gone);
    assert.equal(new Set(keys).size, keys.length, 'one puzzle per animal and size');
    assert.equal(Grid.LEVELS.length, 31);
    const js = read(UI);
    assert.match(js, /l\.key = l\.a \+ l\.g\.indexOf\('\/'\)/);
    assert.match(js, /KNOWN\[f\[0\]\] \|\| \/\^d\\d\{8\}\$\/\.test\(f\[0\]\)/);
    assert.doesNotMatch(js, /saved\[l\.no\]|String\(lv\.no\)/);
});

test('the line solver finds what every arrangement agrees on', () => {
    assert.deepEqual(Grid.solveLine([3], [-1, -1, -1, -1, -1]), [-1, -1, 1, -1, -1]);
    assert.deepEqual(Grid.solveLine([2, 1], [-1, -1, -1, -1]), [1, 1, 0, 1]);
    assert.deepEqual(Grid.solveLine([], [-1, -1]), [0, 0]);
    assert.equal(Grid.solveLine([3], [-1, 0, -1, -1]), null);
});

test('score: whole number, higher is better, bigger puzzles and cleaner solves score more; the daily puzzle follows the date', () => {
    assert.equal(Grid.score(10, 90, 0), 200);
    assert.equal(Grid.score(10, 60, 0), 290);
    assert.ok(Grid.score(10, 60, 1) < Grid.score(10, 60, 0));
    assert.ok(Grid.score(15, 200, 0) > Grid.score(10, 90, 0));
    for (const s of [0, 7, 99, 400]) for (const m of [0, 2]) assert.ok(Number.isInteger(Grid.score(12, s, m)));
    assert.equal(Grid.stars(10, 60, 0), 3);
    assert.equal(Grid.stars(10, 60, 1), 2);
    const a = Grid.daily('2026-12-21'), b = Grid.daily('2026-12-21');
    assert.deepEqual(a, b);
    assert.ok(Grid.parse(a).n >= 10);
});
