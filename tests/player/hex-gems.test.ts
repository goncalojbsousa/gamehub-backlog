import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Ngọc lục giác: luật, điểm, chặng, nối SDK. docs/nghiep-vu/145-ngoc-luc-giac.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-hex-gems', DIR = 'public/g/hex-gems/', DOC = 'docs/nghiep-vu/145-ngoc-luc-giac.md';
const FILES = ['index.html', 'game.css', 'core.js', 'game.js'].map((f) => DIR + f);
const require = createRequire(import.meta.url);

type Piece = { offsets: number[][]; color: number };
type Cell = { q: number; r: number; id: string };
type State = {
    index: number; level: { radius: number; goal: number }; board: { cells: Cell[] }; tiles: Record<string, number>;
    tray: (Piece | null)[]; score: number; lines: number; combo: number; bestCombo: number; moves: number; phase: string; result: string | null;
};
type Core = {
    LEVELS: { radius: number; goal: number; name: string[] }[]; SHAPES: Record<string, number[][]>; GEMS: unknown[]; SLOTS: number;
    createRun(): State; place(s: State, slot: number, q: number, r: number): { lines: unknown[]; points: number } | null;
    nextStage(s: State): boolean; pack(s: State): Record<string, unknown>; resume(o: unknown): State | null;
    reached(o: unknown): number; label(o: unknown): unknown;
};
const C = require('../../' + DIR + 'core.js') as Core;

// Bộ giải tham lam: mỗi nước chọn nước nổ nhiều hàng nhất; luôn đặt được nếu còn nước.
function solve(): State {
    const s = C.createRun(); let guard = 0;
    while (s.phase !== 'victory' && s.phase !== 'gameover' && guard++ < 2000) {
        if (s.phase === 'stageclear') { C.nextStage(s); continue; }
        let best: { slot: number; q: number; r: number; sc: number } | null = null;
        for (let slot = 0; slot < C.SLOTS; slot++) {
            const p = s.tray[slot]; if (!p) continue;
            for (const c of s.board.cells) {
                const fits = p.offsets.every(([dq, dr]) => s.board.cells.some((x) => x.q === c.q + dq && x.r === c.r + dr) && !((c.q + dq) + ':' + (c.r + dr) in s.tiles));
                if (!fits) continue;
                const copy = JSON.parse(JSON.stringify(s)) as State, res = C.place(copy, slot, c.q, c.r);
                const sc = res ? (res.lines as unknown[]).length * 100 + res.points : -1;
                if (!best || sc > best.sc) best = { slot, q: c.q, r: c.r, sc };
            }
        }
        if (!best) return s;
        C.place(s, (best as { slot: number }).slot, (best as { q: number }).q, (best as { r: number }).r);
    }
    return s;
}

test('the game is in the catalogue with its files, cover, skills, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/hex-gems/index.html');
    assert.equal(g.title, 'Ngọc lục giác');
    for (const f of [...FILES, DOC, 'public/g/covers/hex-gems.png', 'public/g/covers/hex-gems.webp', 'public/g/covers/hex-gems-320.webp', 'tools/images/hex-gems-cover.mjs']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/hex-gems.png').size < 80_000, 'cover too heavy for a card');
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'CREATIVITY']);
    assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch') && OWN_GAME_PLAY[ID].controls.includes('arrows') && OWN_GAME_PLAY[ID].controls.includes('123'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20270304090000_own_game_hex_gems/migration.sql'), /\('g9k-hex-gems', 'SHELF', 'ALL', 'LOGIC', 'CREATIVITY', 'DESC', true\)/);
});

test('the page loads the SDK, shell and effects, and needs no font or script from another origin', () => {
    const html = read(DIR + 'index.html');
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.ok(scripts.includes('../shell.js'));
    assert.match(html, /<html lang="vi">/);
    for (const file of ['index.html', 'game.css', 'core.js', 'game.js']) assert.doesNotMatch(read(DIR + file), /(?:https?:)?\/\/(?:fonts\.|fonts\.googleapis|fonts\.gstatic|cdn\.)/i, file);
});

test('no network, no ads, no camera, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia/, /localStorage/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /may mắn|\blucky\b|quảng cáo|hộp quà|vòng quay|\bcoins?\b|tiền ảo/iu, f);
    }
    assert.doesNotMatch(read(DIR + 'core.js'), /Math\.random/, 'the rules are a fixed deck, not a dice roll');
});

test('one run is one round: Round() reports the start and the end, the game does not', () => {
    const js = read(DIR + 'game.js');
    assert.doesNotMatch(js, /G9K\.roundStart\(/, 'Round() starts the round itself');
    assert.doesNotMatch(js, /G9K\.roundEnd\(/, 'round.end() reports the score itself');
    assert.equal(js.match(/round\.end\(/g)?.length, 1);
    assert.equal(js.match(/G9K\.ready\(\)/g)?.length, 1);
    assert.match(js, /stats: \{ moves: state\.moves, lines: state\.lines, combo: state\.bestCombo \}/);
});

test('ten stages: 37 cells for radius 3, 61 for radius 4, two to sixteen lines, no line already full', () => {
    assert.equal(C.LEVELS.length, 10);
    const goals = C.LEVELS.map((l) => l.goal);
    assert.deepEqual(goals, [2, 3, 4, 5, 7, 8, 10, 12, 14, 16]);
    for (let i = 0; i < 10; i++) {
        const s = C.createRun(); if (i) for (let k = 0; k < i; k++) { s.phase = 'stageclear'; C.nextStage(s); }
        const R = C.LEVELS[i].radius, expect = 3 * R * (R + 1) + 1;
        assert.equal(s.board.cells.length, expect, `stage ${i + 1} cells`);
        assert.equal(R, i < 4 ? 3 : 4);
        const full = [0, 1, 2].some((a) => s.board.cells.length && [...Array(2 * R + 1).keys()].some((k) => {
            const line = s.board.cells.filter((c) => [c.q, c.r, -c.q - c.r][a] === k - R);
            return line.length > 0 && line.every((c) => c.id in s.tiles);
        }));
        assert.equal(full, false, `stage ${i + 1} starts with a full line`);
    }
});

test('a greedy player clears all ten stages and reaches the victory phase', () => {
    const s = solve();
    assert.equal(s.phase, 'victory'); assert.equal(s.result, 'win'); assert.equal(s.index, 9);
    assert.ok(s.score > 0 && s.lines >= 16 && s.moves > 0);
});

test('a stage that is not won yet cannot be left early, and a finished round cannot go on', () => {
    const s = C.createRun();
    assert.equal(C.nextStage(s), false, 'no next stage while playing');
    s.phase = 'stageclear';
    assert.equal(C.nextStage(s), true);
    assert.equal(s.index, 1); assert.equal(s.phase, 'playing');
    assert.equal(C.place(s, 0, 99, 99), null, 'off the board');
});

test('save and resume keep the stage, score, lines and moves, and reached/label read them back', () => {
    const s = C.createRun(); s.index = 4; s.score = 1234; s.lines = 9; s.moves = 17;
    const saved = JSON.parse(JSON.stringify(C.pack(s)));
    const back = C.resume(saved)!;
    assert.ok(back); assert.equal(back.index, 4); assert.equal(back.score, 1234); assert.equal(back.lines, 9); assert.equal(back.moves, 17);
    assert.equal(C.reached(saved), 5); assert.equal(C.reached(null), 0); assert.equal(C.reached({ stage: 'x' }), 0);
    assert.ok(C.label(saved));
});
