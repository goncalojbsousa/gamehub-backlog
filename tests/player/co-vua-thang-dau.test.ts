import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Cờ vua Thang Đấu: thang 8 đối thủ cờ vua có tính cách. docs/nghiep-vu/40-co-vua-thang-dau.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-co-vua-thang-dau';
const PAGE = 'public/g/co-vua-thang-dau.html';
const UI = 'public/g/co-vua-thang-dau.js';
const SCENE = 'public/g/co-vua-thang-dau-3d.js';
const PEOPLE = 'public/g/co-vua-thang-dau-doi-thu.js';
const WORKER = 'public/g/co-vua-thang-dau-worker.js';
const CORE = 'public/g/co-vua-core.js';
const MIGRATION = 'prisma/migrations/20270117090000_own_game_co_vua_thang_dau/migration.sql';
const DOC = 'docs/nghiep-vu/40-co-vua-thang-dau.md';
const GAME_FILES = [PAGE, UI, SCENE, PEOPLE, WORKER];

type Move = { from: number; to: number; p: number; cap: number; promo: number; flag: number };
type State = { b: Int8Array; turn: number; hist: string[]; k: number[] };
type Profile = { depth: number; quiet: boolean; noise: number; ms: number; wild?: number; killers?: boolean; style?: Record<string, number>; book?: Record<string, string[]> };
const req = createRequire(import.meta.url);
const Chess = req('../../' + CORE) as {
    start(): State;
    fromFen(fen: string): State;
    toFen(s: State): string;
    legalMoves(s: State): Move[];
    play(s: State, m: Move): State;
    bestMove(s: State, level: number | Profile, opts?: { random?: () => number; ms?: number }): Move | null;
    styleScore(s: State, style: Record<string, number>, me: number): number;
    buildBook(lines: string[]): Record<string, string[]>;
    bookMove(s: State, book: Record<string, string[]>, rnd?: () => number): Move | null;
    fromUci(s: State, text: string): Move | null;
    uci(m: Move): string;
    san(s: State, m: Move): string;
};
type Opponent = {
    id: string; name: string; en: string; elo: number; role: string[]; style: string[];
    face: Record<string, string | boolean>; ai: Profile; book: string[]; say: Record<string, string[]>;
};
const { OPPONENTS } = req('../../' + PEOPLE) as { OPPONENTS: Opponent[] };

test('Cờ vua Thang Đấu is in the catalogue with page, cover, skill and controls', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Cờ vua Thang Đấu');
    assert.equal(g.url, '/g/co-vua-thang-dau.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-chess-ladder'); // English address, stored id kept (doc 46)
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC']);
    assert.ok(OWN_GAME_PLAY[ID]?.controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.ok(g.description.length > 40 && g.description.length < 300);
    for (const f of [...GAME_FILES, DOC, `public${g.image}`, 'public/g/covers/co-vua-thang-dau.webp', 'public/g/covers/co-vua-thang-dau-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync(`public${g.image}`).size < 60_000, 'cover too heavy for a card');
    // A separate game from Cờ vua 3D, which stays in the catalogue.
    assert.ok(ownGames.some((x) => x.id === 'g9k-co-vua-3d'));
});

test('one migration row: shelf, all ages, score SDK, higher is better', () => {
    const sql = read(MIGRATION);
    assert.match(sql, /\('g9k-co-vua-thang-dau', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('light: shared three.js and chess core, pieces turned in code, first load under 1.5 MB', () => {
    const page = read(PAGE);
    assert.match(page, /<html lang="vi">/);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'vendor/three-r128.min.js', 'co-vua-core.js', 'co-vua-thang-dau-doi-thu.js', 'co-vua-thang-dau-3d.js', 'co-vua-thang-dau.js']);
    const first = [PAGE, 'public/g/shell.css', WORKER, ...scripts.map((s) => `public/g/${s}`)].reduce((n, f) => n + statSync(f).size, 0);
    assert.ok(first < 1_500_000, `${first} bytes`);
    for (const f of GAME_FILES) assert.doesNotMatch(read(f), /\.(glb|gltf|obj|fbx|b64|png|jpe?g|webp|mp3|ogg|woff2?|ttf)\b/i, f);
    const scene = read(SCENE);
    assert.match(scene, /new THREE\.LatheGeometry/);
    assert.match(scene, /function request\(\) \{ if \(!raf\) raf = requestAnimationFrame\(frame\); \}/, 'draws only while something moves');
    assert.doesNotMatch(scene, /shadowMap\.enabled = true/);
    // Without WebGL the 2D board takes over.
    assert.match(read(UI), /if \(!view\) view = Board2D\(/);
    assert.match(scene, /if \(!renderer\.getContext\(\)\) return null;/);
});

test('the computer thinks in a Web Worker, with a capped fallback on the main thread', () => {
    const ui = read(UI);
    assert.match(ui, /new Worker\('co-vua-thang-dau-worker\.js'\)/);
    assert.match(ui, /ms: Math\.min\(o\.ai\.ms, 900\)/);
    assert.match(read(WORKER), /importScripts\('co-vua-core\.js', 'co-vua-thang-dau-doi-thu\.js'\)/);
    for (const o of OPPONENTS) assert.ok(o.ai.ms <= 2500, `${o.id} thinks too long`);
});

test('one round per game: start once, end once with a whole number, ready once', () => {
    const ui = read(UI);
    assert.equal(ui.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(ui.match(/G9K\.roundEnd\(score\)/g)?.length, 1);
    assert.equal(ui.match(/G9K\.ready\(\)/g)?.length, 1);
    assert.match(ui, /G9K\.loading\(/);
    assert.match(ui, /function finish\(st\) \{\n\s+if \(over\) return;/, 'a game ends only once');
    // Score: wins grow with the opponent's Elo and with fewer moves; draws and losses score less.
    assert.match(ui, /return Math\.max\(elo, elo \* 2 \+ Math\.max\(0, 60 - moves\) \* 10 - usedUndo \* 100\)/);
    assert.match(ui, /if \(result === 'draw'\) return Math\.max\(0, Math\.round\(elo \/ 2\) - usedUndo \* 50\)/);
    assert.match(ui, /if \(result === 'lose'\) return Math\.min\(100, moves \* 2\)/);
    assert.match(ui, /var UNDO_MAX = 3;/);
});

test('no network, no outside address, storage only on this device', () => {
    for (const f of GAME_FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /sessionStorage/, /indexedDB/i]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        if (f !== UI) assert.doesNotMatch(text, /localStorage/, `${f} stores data`);
    }
    assert.match(read(UI), /localStorage\.setItem\(KEY, JSON\.stringify\(data\)\)/);
    // The shared core stays free of storage, so Cờ vua 3D keeps its "no storage" rule.
    assert.doesNotMatch(read(CORE), /localStorage|sessionStorage/);
});

test('nothing taken from the Boxwood template: names, slogan, fonts, red-eyed pieces', () => {
    for (const f of GAME_FILES) {
        const text = read(f);
        assert.doesNotMatch(text, /boxwood|the analyst|analy[sz]e\.|calculate\.|dominate|fraunces|instrument sans|sometype/i, f);
        assert.doesNotMatch(text, /framer/i, f);
    }
    // System fonts only.
    const fonts = [...read(PAGE).matchAll(/font(?:-family)?:[^;]*;/g)].map((m) => m[0]).join(' ');
    assert.doesNotMatch(fonts, /url\(|@font-face/);
    assert.doesNotMatch(read(PAGE), /@font-face|@import/);
    // No religious symbol on the king.
    assert.doesNotMatch(read(SCENE), /cross|thánh giá/i);
});

test('eight opponents climb from 600 to 2000 Elo, each with a voice in both languages', () => {
    assert.equal(OPPONENTS.length, 8);
    assert.deepEqual(OPPONENTS.map((o) => o.elo), [600, 800, 1000, 1200, 1400, 1600, 1800, 2000]);
    assert.equal(new Set(OPPONENTS.map((o) => o.name)).size, 8);
    for (const o of OPPONENTS) {
        assert.ok(o.role.length === 2 && o.style.length === 2, o.id);
        for (const k of ['hi', 'take', 'lost', 'check', 'win', 'lose', 'draw']) assert.ok(o.say[k]?.length === 2 && o.say[k].every((t) => t.length > 2), `${o.id} ${k}`);
        assert.ok(o.face.bg && o.face.skin && o.face.cut, `${o.id} portrait`);
        assert.ok(o.ai.style && Object.keys(o.ai.style).length, `${o.id} has no personality`);
    }
    // Stronger opponents look deeper and add less noise.
    for (let i = 1; i < OPPONENTS.length; i++) {
        assert.ok(OPPONENTS[i].ai.depth >= OPPONENTS[i - 1].ai.depth, OPPONENTS[i].id);
        assert.ok(OPPONENTS[i].ai.noise <= OPPONENTS[i - 1].ai.noise, OPPONENTS[i].id);
    }
});

test('every opening book line is legal, and each opponent answers 1.e4 from its own book', () => {
    for (const o of OPPONENTS) {
        for (const line of o.book) {
            const s = Chess.start();
            for (const text of line.split(' ')) {
                const m = Chess.fromUci(s, text);
                assert.ok(m, `${o.id}: ${text} in "${line}"`);
                Chess.play(s, m);
            }
        }
        const s = Chess.start();
        Chess.play(s, Chess.fromUci(s, 'e2e4')!);
        const book = Chess.buildBook(o.book);
        const reply = Chess.bestMove(s, { ...o.ai, book }, { random: () => 0 });
        assert.ok(reply && book[Object.keys(book).find((k) => k.startsWith('rnbqkbnr/pppppppp/8/8/4P3'))!].includes(Chess.uci(reply)), o.id);
    }
});

test('personality changes the evaluation the way each style says', () => {
    // Attack (black is the computer, scores are from White's side): a knight next to the white king is better for Black.
    const near = Chess.fromFen('6k1/8/8/8/8/8/5n2/6K1 w - - 0 1'), far = Chess.fromFen('6k1/8/8/8/8/8/n7/6K1 w - - 0 1');
    assert.ok(Chess.styleScore(near, { attack: 6 }, -1) < 0);
    assert.ok(Chess.styleScore(far, { attack: 6 }, -1) === 0);
    // Trade: fewer pieces on the board is better for the side that likes trades.
    const full = Chess.start(), bare = Chess.fromFen('4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1');
    assert.ok(Chess.styleScore(bare, { trade: 6 }, 1) > Chess.styleScore(full, { trade: 6 }, 1));
    // Shelter: a castled king behind its pawns beats a king in the middle.
    const castled = Chess.fromFen('4k3/8/8/8/8/8/5PPP/6K1 w - - 0 1'), open = Chess.fromFen('4k3/8/8/8/4K3/8/5PPP/8 w - - 0 1');
    assert.ok(Chess.styleScore(castled, { shelter: 9 }, 1) > Chess.styleScore(open, { shelter: 9 }, 1));
    // Pawns: advanced pawns earn more.
    assert.ok(Chess.styleScore(Chess.fromFen('4k3/8/8/4P3/8/8/8/4K3 w - - 0 1'), { pawns: 7 }, 1) > Chess.styleScore(Chess.fromFen('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'), { pawns: 7 }, 1));
    // Greed: takes a defended pawn that a calm player leaves alone.
    const bait = () => Chess.fromFen('4k3/8/8/3p4/4P3/5P2/8/4K3 b - - 0 1');
    const calm = { depth: 2, quiet: false, noise: 0, ms: 500 };
    assert.notEqual(Chess.san(bait(), Chess.bestMove(bait(), calm)!), 'dxe4');
    assert.equal(Chess.san(bait(), Chess.bestMove(bait(), { ...calm, style: { grab: 45 } })!), 'dxe4');
});

test('every opponent takes mate in one, even on a wild move, and the strongest answers in time', () => {
    const backRank = '3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1';
    for (const o of OPPONENTS) {
        for (const r of [0, 0.99]) {
            const s = Chess.fromFen(backRank);
            assert.equal(Chess.san(s, Chess.bestMove(s, o.ai, { random: () => r })!), '♖d1#', `${o.id} random ${r}`);
        }
    }
    const top = OPPONENTS[7];
    const s = Chess.fromFen('r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R2QK2R b KQ - 0 8');
    const t0 = Date.now();
    assert.ok(Chess.bestMove(s, top.ai));
    assert.ok(Date.now() - t0 < top.ai.ms + 1500, `${Date.now() - t0} ms`);
    // The numbered levels of Cờ vua 3D still take their old path.
    assert.ok(Chess.bestMove(Chess.start(), 0, { random: () => 0.5 }));
});
