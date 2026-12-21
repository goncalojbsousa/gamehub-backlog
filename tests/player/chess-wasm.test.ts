import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';

// Thử máy cờ Rust/WebAssembly (tools/chess-wasm, docs/research/chess-wasm-thu-2026-12.md).
// File .wasm đã build sẵn được commit; test này chạy không cần cargo: kiểm file có thật,
// sinh nước (perft) và nước máy chọn khớp từng node với bản JS (public/g/chess-core.js).
const read = (f: string) => readFileSync(f, 'utf8');
const WASM = 'public/g/chess-engine.wasm';
const GLUE = 'public/g/chess-wasm.js';
const WORKER = 'public/g/chess-ladder-worker.js';
const UI = 'public/g/chess-ladder.js';

type Move = { from: number; to: number };
type State = { hist: string[] };
type Profile = { depth: number; quiet: boolean; noise: number; ms: number; wild?: number; killers?: boolean; style?: Record<string, number>; nodes?: number };
type Stats = { nodes?: number; depth?: number };
const req = createRequire(import.meta.url);
const Chess = req('../../public/g/chess-core.js') as {
    start(): State;
    fromFen(fen: string): State;
    toFen(s: State): string;
    play(s: State, m: Move): State;
    perft(s: State, depth: number): number;
    uci(m: Move): string;
    buildBook(lines: string[]): Record<string, string[]>;
    bestMove(s: State, level: Profile & { book?: Record<string, string[]> }, opts?: { random?: () => number; now?: () => number; stats?: Stats }): Move | null;
};
const { OPPONENTS } = req('../../public/g/chess-ladder-opponents.js') as { OPPONENTS: { id: string; ai: Profile; book: string[] }[] };
type Engine = {
    host: { now: () => number; random: () => number };
    loadBook(slot: number, lines: string[]): void;
    bestMove(fen: string, hist: string[], profile: Profile, bookSlot: number): string;
    stats(): { nodes: number; depth: number; source: number };
    perft(fen: string, depth: number): number;
};
const ChessWasm = req('../../' + GLUE) as { fromBytes(bytes: Uint8Array): Engine };

/** Số ngẫu nhiên có hạt giống, để hai máy rút cùng một dãy. */
function rng(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const FENS = [
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
    'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10',
    '2r3k1/pp3ppp/8/3p4/3P4/8/PP3PPP/2R3K1 b - - 0 25',
    'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
];
let engine: Engine | null = null;
function wasm(): Engine {
    if (!engine) {
        engine = ChessWasm.fromBytes(readFileSync(WASM));
        OPPONENTS.forEach((o, i) => engine!.loadBook(i, o.book));
    }
    return engine;
}

test('the prebuilt .wasm is committed, small, and built from tools/chess-wasm', () => {
    assert.ok(existsSync(WASM), 'build with tools/chess-wasm/README.md');
    const size = statSync(WASM).size;
    assert.ok(size > 10_000 && size < 120_000, `${size} bytes`);
    const bytes = readFileSync(WASM);
    assert.deepEqual([...bytes.subarray(0, 4)], [0x00, 0x61, 0x73, 0x6d], 'wasm magic');
    for (const f of ['tools/chess-wasm/Cargo.toml', 'tools/chess-wasm/src/lib.rs', 'tools/chess-wasm/README.md', 'tools/chess-wasm/LICENSE']) assert.ok(existsSync(f), f);
    // No outside crates: std only.
    assert.match(read('tools/chess-wasm/Cargo.toml'), /\[dependencies\]\s*(\[|$)/);
    assert.match(read('tools/chess-wasm/Cargo.toml'), /license = "MIT"/);
});

test('move generation matches the JS core (perft)', () => {
    const e = wasm();
    for (const [fen, depth] of [[FENS[0], 3], [FENS[1], 2], [FENS[2], 4], [FENS[5], 2]] as const) {
        assert.equal(e.perft(fen, depth), Chess.perft(Chess.fromFen(fen), depth), `${fen} @${depth}`);
    }
    assert.equal(e.perft(FENS[0], 3), 8902);
});

test('every opponent: same move, same node count and same depth as JS for the same seed', () => {
    const e = wasm();
    const books = OPPONENTS.map((o) => Chess.buildBook(o.book));
    OPPONENTS.forEach((o, oi) => {
        const prof = { ...o.ai, depth: Math.min(o.ai.depth, 3), ms: 1e9 };
        FENS.forEach((fen, i) => {
            for (const seed of [1, 7]) {
                const s = Chess.fromFen(fen);
                const st: Stats = {};
                const m = Chess.bestMove(s, { ...prof, book: books[oi] }, { random: rng(seed * 100 + i), stats: st });
                e.host.random = rng(seed * 100 + i);
                const u = e.bestMove(fen, s.hist, prof, oi);
                const ws = e.stats();
                const where = `${o.id} ${fen} seed ${seed}`;
                assert.equal(u, m ? Chess.uci(m) : '', where);
                assert.equal(ws.nodes, st.nodes ?? 0, where);
                assert.equal(ws.depth, st.depth ?? 0, where);
            }
        });
    });
});

test('a short game with history and opening books stays in step', () => {
    const e = wasm();
    const books = OPPONENTS.map((o) => Chess.buildBook(o.book));
    const s = Chess.start();
    for (let ply = 0; ply < 24; ply++) {
        const oi = ply % 2 ? 5 : 2;
        const prof = { ...OPPONENTS[oi].ai, depth: 2, ms: 1e9 };
        const m = Chess.bestMove(s, { ...prof, book: books[oi] }, { random: rng(ply + 1) });
        assert.ok(m);
        e.host.random = rng(ply + 1);
        assert.equal(e.bestMove(Chess.toFen(s), s.hist, prof, oi), Chess.uci(m), `ply ${ply}`);
        Chess.play(s, m);
    }
});

test('a node budget stops both engines at the same place, whatever the clock', () => {
    const e = wasm();
    const prof = { ...OPPONENTS[6].ai, wild: 0, nodes: 40_000, ms: 60_000 };
    for (const fen of FENS.slice(1, 4)) {
        const s = Chess.fromFen(fen);
        const st: Stats = {};
        const m = Chess.bestMove(s, prof, { random: rng(3), stats: st });
        e.host.random = rng(3);
        assert.equal(e.bestMove(fen, s.hist, prof, -1), m && Chess.uci(m), fen);
        assert.equal(e.stats().nodes, st.nodes, fen);
        // Depth 1 always finishes; after that the budget cuts the search well short of depth 5.
        assert.ok((st.depth ?? 0) >= 1 && (st.depth ?? 0) < prof.depth, `depth ${st.depth}`);
        assert.equal(e.stats().depth, st.depth, fen);
    }
});

test('off by default: WASM only with ?engine=wasm, JS fallback, no outside address', () => {
    const ui = read(UI);
    assert.match(ui, /var ENGINE = \/\[\?&\]engine=wasm\\b\/\.test\(location\.search\) \? 'wasm' : 'js';/);
    assert.match(ui, /opponent: oi, engine: ENGINE \}/);
    const worker = read(WORKER);
    assert.match(worker, /if \(d\.engine !== 'wasm'\) return answerJs\(d\);/);
    assert.match(worker, /if \(!eng\) return answerJs\(d\);/, 'falls back to JS when the .wasm does not load');
    assert.match(worker, /catch \(err\) \{ wasm = Promise\.resolve\(null\); answerJs\(d\); \}/, 'falls back to JS when the .wasm fails');
    // The glue is loaded lazily, only for ?engine=wasm.
    assert.match(worker, /^importScripts\('chess-core\.js', 'chess-ladder-opponents\.js'\);$/m);
    assert.match(worker, /importScripts\('chess-wasm\.js'\);/);
    assert.doesNotMatch(read('public/g/chess-ladder.html'), /chess-wasm|\.wasm/);
    // The glue fetches only the .wasm next to it.
    const glue = read(GLUE);
    assert.deepEqual([...glue.matchAll(/fetch\(([^)]*)\)/g)].map((x) => x[1]), ["file || 'chess-engine.wasm'"]);
    assert.doesNotMatch(glue, /(?:https?:|wss?:)\/\//i);
    for (const banned of [/WebSocket/, /XMLHttpRequest/, /sendBeacon/, /localStorage/, /import\s*\(/]) assert.doesNotMatch(glue, banned);
});
