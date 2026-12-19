import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Cờ vua 3D: cờ vua đấu máy, quân đá dựng bằng code. docs/nghiep-vu/32-co-vua-3d.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-co-vua-3d';
const PAGE = 'public/g/co-vua-3d.html';
const CORE = 'public/g/co-vua-core.js';
const UI = 'public/g/co-vua-3d.js';
const MIGRATION = 'prisma/migrations/20270114090000_own_game_co_vua_3d/migration.sql';
const DOC = 'docs/nghiep-vu/32-co-vua-3d.md';

type Move = { from: number; to: number; p: number; cap: number; promo: number; flag: number };
type State = { b: Int8Array; turn: number; half: number; hist: string[] };
const Chess = createRequire(import.meta.url)('../../' + CORE) as {
    LEVELS: { depth: number; ms: number }[];
    start(): State;
    fromFen(fen: string): State;
    toFen(s: State): string;
    legalMoves(s: State): Move[];
    play(s: State, m: Move): State;
    status(s: State): string;
    inCheck(s: State): boolean;
    bestMove(s: State, level: number, opts?: { now?: () => number; random?: () => number; ms?: number }): Move | null;
    san(s: State, m: Move): string;
    perft(s: State, depth: number): number;
    squareOf(name: string): number;
    nameOf(sq: number): string;
};
const sq = (n: string) => Chess.squareOf(n);
function move(s: State, from: string, to: string, promo = 0): Move {
    const m = Chess.legalMoves(s).find((x) => x.from === sq(from) && x.to === sq(to) && (x.promo || 0) === promo);
    assert.ok(m, `${from}${to} should be legal in ${Chess.toFen(s)}`);
    return m;
}

test('Cờ vua 3D is in the catalogue with page, cover, skill and controls', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Cờ vua 3D');
    assert.equal(g.url, '/g/co-vua-3d.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-chess-3d'); // English address, stored id kept (doc 46)
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC']);
    assert.ok(OWN_GAME_PLAY[ID]?.controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.ok(g.description.length > 40 && g.description.length < 300);
    for (const f of [PAGE, CORE, UI, DOC, `public${g.image}`]) assert.ok(existsSync(f), f);
    assert.ok(statSync(`public${g.image}`).size < 60_000, 'cover too heavy for a card');
});

test('one migration row: shelf, all ages, score SDK, higher is better', () => {
    const sql = read(MIGRATION);
    assert.match(sql, /\('g9k-co-vua-3d', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('light: no model files, the shared three.js, first load under 1 MB', () => {
    const page = read(PAGE);
    assert.match(page, /<html lang="vi">/);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'vendor/three-r128.min.js', 'co-vua-core.js', 'co-vua-3d.js']);
    const first = [PAGE, 'public/g/shell.css', ...scripts.map((s) => `public/g/${s}`)].reduce((n, f) => n + statSync(f).size, 0);
    assert.ok(first < 1_000_000, `${first} bytes`);
    // Pieces are built in code: nothing else is fetched.
    for (const f of [PAGE, UI]) assert.doesNotMatch(read(f), /\.(glb|gltf|obj|fbx|b64|png|jpe?g|webp|mp3|ogg)\b/i, f);
    const js = read(UI);
    assert.match(js, /LatheGeometry/);
    // Draws only while something moves; no shadow maps on phones.
    assert.match(js, /function request\(\) \{ if \(!raf\) raf = requestAnimationFrame\(frame\); \}/);
    assert.doesNotMatch(js, /shadowMap\.enabled = true/);
});

test('rounds go through shell.js: one start, one end with a number, ready once', () => {
    const js = read(UI);
    assert.match(js, /round = Round\(\{/);
    assert.match(js, /round\.end\(score, \{/);
    assert.doesNotMatch(js, /G9K\.round(Start|End)/, 'Round() already reports the round');
    assert.equal(js.match(/G9K\.ready\(\)/g)?.length, 1);
    assert.match(js, /base \+ Math\.max\(0, 80 - myMoves\) \* 15/);
});

test('no network, no storage, no outside address, no borrowed names', () => {
    for (const f of [PAGE, CORE, UI]) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /localStorage/, /sessionStorage/, /import\s*\(/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        // Not the name of a famous wizard school's chess, no church setting.
        assert.doesNotMatch(text, /wizard|harry|hogwarts|cathedral|nhà thờ|thánh giá/i, f);
    }
});

test('move generation matches the published perft counts', () => {
    const cases: [string, number[]][] = [
        ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', [20, 400, 8902]],
        ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039]],
        ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812]],
        ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
        ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486]],
    ];
    for (const [fen, counts] of cases) counts.forEach((n, i) => assert.equal(Chess.perft(Chess.fromFen(fen), i + 1), n, `${fen} depth ${i + 1}`));
});

test('special moves: castling, en passant, promotion, and their notation', () => {
    let s = Chess.fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const castle = move(s, 'e1', 'g1');
    assert.equal(Chess.san(s, castle), 'O-O');
    Chess.play(s, castle);
    assert.equal(Chess.toFen(s).split(' ')[0], 'r3k2r/8/8/8/8/8/8/R4RK1');
    // No castling through an attacked square.
    s = Chess.fromFen('r3k2r/8/8/8/8/8/8/R3K1qR w KQkq - 0 1');
    assert.ok(!Chess.legalMoves(s).some((m) => m.flag === 2));
    s = Chess.fromFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
    const ep = move(s, 'e5', 'd6');
    assert.equal(Chess.san(s, ep), 'exd6');
    Chess.play(s, ep);
    assert.equal(s.b[sq('d5')], 0, 'the passed pawn is taken');
    s = Chess.fromFen('7k/P7/8/8/8/8/8/K7 w - - 0 1');
    assert.equal(Chess.legalMoves(s).filter((m) => m.to === sq('a8')).length, 4, 'queen, rook, bishop or knight');
    assert.equal(Chess.san(s, move(s, 'a7', 'a8', 5)), 'a8=♕+');
});

test('the game ends on mate, stalemate, bare kings, threefold repetition and 50 moves', () => {
    assert.equal(Chess.status(Chess.fromFen('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1')), 'mate');
    assert.equal(Chess.status(Chess.fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')), 'stalemate');
    assert.equal(Chess.status(Chess.fromFen('8/8/8/8/8/8/k7/K1B5 w - - 0 1')), 'material');
    assert.equal(Chess.status(Chess.fromFen('8/8/8/8/8/8/k7/K1R5 b - - 0 1')), 'play');
    assert.equal(Chess.status(Chess.fromFen('8/8/8/8/8/5k2/8/R3K3 w - - 100 80')), 'fifty');
    const s = Chess.start();
    for (let i = 0; i < 2; i++) for (const [a, b] of [['g1', 'f3'], ['g8', 'f6'], ['f3', 'g1'], ['f6', 'g8']]) Chess.play(s, move(s, a, b));
    assert.equal(Chess.status(s), 'repeat');
});

test('the computer finds mate in one at every level and takes a free queen', () => {
    const fixed = { random: () => 0.5 };
    for (let level = 0; level < 3; level++) {
        const s = Chess.fromFen('r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 4');
        const m = Chess.bestMove(s, level, fixed);
        assert.ok(m);
        assert.equal(Chess.san(s, m), '♕xf7#', `level ${level}`);
    }
    // Qxf7+ looks tempting but the king takes back: Medium and Hard see the recapture.
    for (let level = 1; level < 3; level++) {
        const s = Chess.fromFen('rnb1kbnr/pppp1ppp/8/4p3/4P2q/5Q2/PPPP1PPP/RNB1KBNR w KQkq - 0 1');
        assert.notEqual(Chess.san(s, Chess.bestMove(s, level, fixed)!), '♕xf7+', `level ${level}`);
    }
    const free = Chess.fromFen('rnb1kbnr/pppp1ppp/8/4p3/7q/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 1');
    assert.equal(Chess.san(free, Chess.bestMove(free, 2, fixed)!), '♘xh4');
});

test('the hardest level answers within its time budget', () => {
    const s = Chess.fromFen('r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 8');
    const t0 = Date.now();
    const m = Chess.bestMove(s, 2);
    assert.ok(m);
    assert.ok(Date.now() - t0 < Chess.LEVELS[2].ms + 1500, `${Date.now() - t0} ms`);
    assert.equal(Chess.status(s), 'play', 'thinking leaves the game untouched');
    assert.equal(Chess.toFen(s), 'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 8');
});
