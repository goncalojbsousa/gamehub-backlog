/** Chơi theo lượt qua link (docs/nghiep-vu/153): mã hoá ván, kiểm nước đi, gộp với ván đã nhớ. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parseSdkMessage } from '../../src/lib/player/playSession';

const rules = (file: string) => readFileSync(path.join(process.cwd(), 'public/g', file), 'utf8');
const code = readFileSync(path.join(process.cwd(), 'public/g/link-match.js'), 'utf8');

/** Một máy: localStorage riêng. */
function device(store: Record<string, string> = {}, game: 'gomoku' | 'mancala' | 'chess' = 'gomoku') {
    const window: Record<string, any> = {};
    const localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } };
    // chess-core.js and chess-link-rules.js hang their API on `this` (the global object of the context)
    const context = vm.createContext({ window, localStorage, Date, Math, JSON, Array, RegExp, String, parseInt, Int8Array });
    vm.runInContext(`${rules('gomoku-rules.js')}\n${rules('mandarin-square-rules.js')}\n${code}\n${rules('chess-core.js')}\n${rules('chess-link-rules.js')}`, context);
    if (game === 'chess') { const g = vm.runInContext('({ Chess: this.Chess, ChessLink: this.ChessLink })', context); return Object.assign(window.LinkMatch('chess', g.ChessLink.link), { C: g.Chess, L: g.ChessLink }); }
    return game === 'gomoku' ? window.LinkMatch('gomoku', window.GomokuRules(11)) : Object.assign(window.LinkMatch('mancala', window.MandarinRules.link), { R: window.MandarinRules });
}
/** Mảng tạo trong vm thuộc realm khác: so bằng JSON. */
const plain = (v: unknown) => JSON.parse(JSON.stringify(v));

test('the link carries the whole game and reads back', () => {
    const m = device();
    const hash = m.encode({ id: 'abc123', moves: [0, 60, 120] });
    assert.equal(hash, '#match=1.abc123.001o3c');
    assert.deepEqual(plain(m.parse(hash)), { id: 'abc123', moves: [0, 60, 120] });
});

test('broken or illegal links are refused', () => {
    const m = device();
    const x = (moves: number[]) => m.encode({ id: 'abc123', moves });
    for (const hash of ['', '#match=2.abc123.00', '#match=1.abc123.', '#match=1.abc123.0', x([121]), x([5, 5])]) {
        assert.equal(m.parse(hash), null, hash);
    }
    const win = [0, 11, 1, 12, 2, 13, 3, 14, 4]; // X: 5 ô đầu hàng trên
    assert.equal(m.winner(win), 1);
    assert.equal(m.parse(x([...win, 50])), null, 'no move after five in a row');
    assert.equal(m.winner([8, 30, 9, 31, 10, 32, 11, 33, 12]), 0, 'a row does not wrap to the next one');
});

test('the receiver takes the side to move; older and foreign links keep the remembered game', () => {
    const a = device(), b = device();
    const mine = a.create();
    mine.moves.push(60);
    a.save(mine);
    const theirs = b.open(b.parse(a.encode(mine)));
    assert.equal(theirs.side, 2);
    theirs.moves.push(61);
    b.save(theirs);

    const back = a.open(a.parse(b.encode(theirs)));
    assert.equal(back.side, 1);
    assert.deepEqual(plain(back.moves), [60, 61]);
    assert.equal(a.open({ id: mine.id, moves: [60] }).note, 'old');
    const other = a.open({ id: mine.id, moves: [60, 7, 8] });
    assert.equal(other.note, 'other');
    assert.deepEqual(plain(other.moves), [60, 61]);
});

test('only ten games are remembered, and broken storage is ignored', () => {
    const m = device();
    for (let i = 0; i < 12; i++) m.save({ id: `game${String(i).padStart(2, '0')}`, moves: [i], side: 1 });
    assert.equal(m.list().length, 10);
    assert.deepEqual(plain(device({ 'g9k-match-gomoku': '{oops' }).list()), []);
});

test('a link that brings a game this device did not know is marked, once, and the mark is not stored', () => {
    const a = device(), store: Record<string, string> = {}, b = device(store);
    const mine = a.create();
    mine.moves.push(60);
    const first = b.open(b.parse(a.encode(mine)));
    assert.equal(first.fresh, true);
    assert.equal(b.open(b.parse(a.encode(mine))).fresh, false, 'opening the same link again is not a new game');
    assert.doesNotMatch(store['g9k-match-gomoku'], /fresh/);
});

test('the play page takes the three counted steps and nothing else', () => {
    const read = (data: unknown) => parseSdkMessage(data, 'http://g', ['http://g']);
    for (const step of ['invite', 'open', 'finish']) assert.deepEqual(read({ type: 'g9k:match', step }), { type: 'match', step });
    for (const bad of [{ type: 'g9k:match' }, { type: 'g9k:match', step: 'win' }, { type: 'g9k:match', step: 1 }]) assert.equal(read(bad), null);
    const hook = readFileSync(path.join(process.cwd(), 'src/components/play/use-play-session.ts'), 'utf8');
    assert.match(hook, /name: 'link_match', props: \{ gameSlug, step: msg\.step \}/, 'the game and the step only: no match id, no moves');
    assert.match(rules('link-match-panel.js'), /postMessage\(\{ type: 'g9k:match', step: step \}, location\.origin\)/);
});

test('no game calls prompt(): the sandboxed play frame ignores it, so the link shows on the page', () => {
    for (const file of ['gomoku.js', 'mandarin-square-capturing.js', 'chess-3d.js', 'link-match-panel.js', 'link-match.js']) assert.doesNotMatch(rules(file), /window\.prompt\(|[^.\w]prompt\(/, file);
    assert.match(rules('link-match-panel.js'), /make\('input', 'linkBox', 'by-link-url'/);
});

// ─── Khuôn chung: game thứ hai, ô ăn quan (docs/nghiep-vu/155) ──────────────
/** Một ván ô ăn quan đi ngẫu nhiên nhưng đúng luật, tới khi xong. */
function playout(R: any, seed: number) {
    let x = seed;
    const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const moves: number[] = [];
    for (;;) {
        const r = R.replay(moves);
        if (r.over) return { moves, score: r.score };
        const legal = R.moves(r.s, r.side);
        const m = legal[Math.floor(rnd() * legal.length)];
        moves.push(R.code(m[0], m[1]));
    }
}

test('every game page that plays by link loads its rules, the core and the shared interface, in that order', () => {
    for (const [page, own] of [['gomoku.html', 'gomoku-rules.js'], ['mandarin-square-capturing.html', 'mandarin-square-rules.js'], ['chess-3d.html', 'chess-link-rules.js']]) {
        const html = rules(page);
        const at = [own, 'link-match.js', 'link-match-panel.js', page.replace('.html', '.js')].map((f) => html.indexOf(`<script src="${f}"></script>`));
        assert.ok(at.every((n, k) => n > 0 && (k === 0 || n > at[k - 1])), `${page}: ${at}`);
        assert.match(html, /<link rel="stylesheet" href="link-match\.css">/);
    }
    assert.doesNotMatch(code, /'gomoku'|'mancala'|DIRS|QUAN/, 'the core holds no game rule');
});

test('mancala: whole games replay from their moves, one character a move, and end with all 70 points shared out', () => {
    const m = device({}, 'mancala');
    for (let seed = 1; seed <= 40; seed++) {
        const g = playout(m.R, seed);
        assert.ok(g.moves.length > 0 && g.moves.length <= 240, `seed ${seed}: ${g.moves.length} moves`);
        const hash = m.encode({ id: 'abc123', moves: g.moves });
        assert.equal(hash.length, '#match=1.abc123.'.length + g.moves.length);
        assert.deepEqual(plain(m.parse(hash)), { id: 'abc123', moves: g.moves });
        const st = m.state(g.moves);
        assert.equal(st.over, true);
        // 50 stones and two lords worth 10: 70 points. A side that borrowed more than it won back shows 0, never a negative score.
        const raw = m.R.replay(g.moves).s.sc;
        assert.equal(raw[0] + raw[1], 70, `seed ${seed}: ${raw}`);
        assert.deepEqual(plain(st.score), [Math.max(0, raw[0]), Math.max(0, raw[1])]);
        assert.equal(st.winner, st.score[0] > st.score[1] ? 1 : st.score[0] < st.score[1] ? 2 : 0);
        assert.equal(m.parse(hash + 'a'), null, 'no move after the game is over');
        // every earlier point of the game is a game in progress with the right side to move
        const half = g.moves.slice(0, Math.floor(g.moves.length / 2));
        assert.deepEqual(plain(m.state(half)), { over: false, winner: 0, turn: (half.length % 2) + 1, score: null });
    }
});

test('mancala: links with a move the rules do not allow are refused', () => {
    const m = device({}, 'mancala');
    const R = m.R, x = (moves: number[]) => m.encode({ id: 'abc123', moves });
    assert.equal(x([R.code(1, 1), R.code(11, -1)]), '#match=1.abc123.3m');
    assert.notEqual(m.parse(x([R.code(1, 1)])), null);
    assert.equal(m.parse(x([R.code(7, 1)])), null, 'the first player owns squares 1 to 5');
    assert.equal(m.parse(x([R.code(0, 1)])), null, 'a lord square is never picked up');
    assert.equal(m.parse(x([R.code(1, 1), R.code(2, 1)])), null, 'the second move belongs to the other row');
    assert.equal(m.parse(x([R.code(1, 1), R.code(7, 1), R.code(1, 1)])), null, 'an empty square cannot be picked');
    assert.equal(m.parse('#match=1.abc123.o'), null, 'code 24 does not exist');
    assert.equal(m.parse('#match=1.abc123.' + '3'.repeat(241)), null, 'longer than any game');
});

test('mancala: the receiver gets the second row; the two games keep separate memories on one device', () => {
    const store: Record<string, string> = {};
    const a = device({}, 'mancala'), b = device(store, 'mancala'), caro = device(store);
    const game = a.create();
    game.moves.push(a.R.code(3, -1));
    const got = b.open(b.parse(a.encode(game)));
    assert.equal(got.side, 2);
    assert.equal(got.fresh, true);
    assert.equal(b.list().length, 1);
    assert.equal(caro.list().length, 0, 'gomoku does not list a mancala game');
    assert.ok(store['g9k-match-mancala']);
});

// ─── Cờ vua (docs/nghiep-vu/156) ─────────────────────────────────────────────
test('chess: random legal games replay from their moves to the same position, three characters a move', () => {
    const m = device({}, 'chess');
    const C = m.C, L = m.L;
    let x = 5;
    const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    let special = 0;
    for (let game = 0; game < 25; game++) {
        const s = C.start(), moves: number[] = [];
        while (C.status(s) === 'play' && moves.length < 160) {
            const legal = C.legalMoves(s);
            // prefer the rare moves so castling, en passant and promotion all get replayed
            const rare = legal.filter((mv: any) => mv.flag === 1 || mv.flag === 2 || mv.promo);
            const mv = rare.length && rnd() < 0.8 ? rare[Math.floor(rnd() * rare.length)] : legal[Math.floor(rnd() * legal.length)];
            if (mv.flag === 1 || mv.flag === 2 || mv.promo) special++;
            moves.push(L.code(mv));
            C.play(s, mv);
        }
        const hash = m.encode({ id: 'abc123', moves });
        assert.equal(hash.length, '#match=1.abc123.'.length + 3 * moves.length);
        assert.deepEqual(plain(m.parse(hash)), { id: 'abc123', moves });
        const r = L.replay(moves);
        assert.equal(C.toFen(r.s), C.toFen(s), `game ${game}`);
        assert.equal(r.sans.length, moves.length);
        const st = m.state(moves);
        assert.equal(st.over, C.status(s) !== 'play');
        assert.equal(st.turn, s.turn === 1 ? 1 : 2);
    }
    assert.ok(special > 20, `castling, en passant and promotion were replayed (${special} such moves)`);
});

test('chess: checkmate names the winner, nothing may follow it, and illegal moves are refused', () => {
    const m = device({}, 'chess');
    const C = m.C, L = m.L;
    const line = (text: string) => { const s = C.start(); return text.split(' ').map((u) => { const mv = C.fromUci(s, u); const c = L.code(mv); C.play(s, mv); return c; }); };
    const fool = line('f2f3 e7e5 g2g4 d8h4');
    assert.deepEqual(plain(m.state(fool)), { over: true, winner: 2, turn: 1, status: 'mate' });
    assert.equal(m.encode({ id: 'abc123', moves: fool }).length, '#match=1.abc123.'.length + 12);
    assert.equal(m.state([...fool, fool[0]]), null, 'no move after checkmate');
    const scholar = line('e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7');
    assert.equal(m.state(scholar).winner, 1);
    const sq = C.squareOf;
    const raw = (from: string, to: string, promo = 0) => (sq(from) * 64 + sq(to)) * 5 + promo;
    assert.equal(m.state([raw('e2', 'e5')]), null, 'a pawn does not jump three squares');
    assert.equal(m.state([raw('e7', 'e5')]), null, 'White moves first');
    assert.equal(m.state([raw('e2', 'e4', 4)]), null, 'no promotion on the fourth rank');
    assert.equal(m.state([raw('e1', 'g1')]), null, 'no castling through the bishop');
    assert.equal(m.parse('#match=1.abc123.zzz'), null, 'a code past the last square');
    assert.equal(m.parse('#match=1.abc123.' + m.encode({ id: 'abc123', moves: fool }).slice(16, 20)), null, 'four characters are not whole moves');
});

test('chess: the receiver plays Black, and chess games are remembered apart from the other games', () => {
    const store: Record<string, string> = {};
    const a = device({}, 'chess'), b = device(store, 'chess');
    const game = a.create();
    game.moves.push((a.C.squareOf('e2') * 64 + a.C.squareOf('e4')) * 5);
    const got = b.open(b.parse(a.encode(game)));
    assert.equal(got.side, 2);
    assert.ok(store['g9k-match-chess']);
    assert.equal(device(store).list().length + device(store, 'mancala').list().length, 0);
});

test('replay (docs/nghiep-vu/157): each of the three games hands the panel a view of the first n moves; the panel sends and counts nothing while replaying', () => {
    for (const file of ['gomoku.js', 'mandarin-square-capturing.js', 'chess-3d.js']) assert.match(rules(file), /enter: enter, view: review, tell:/, file);
    const panel = rules('link-match-panel.js');
    const show = panel.slice(panel.indexOf('function show(n)'), panel.indexOf('function resume()'));
    assert.match(show, /o\.view\(cur, rev, was !== null && rev === was \+ 1\)/);
    assert.doesNotMatch(show, /report\(|links\.save|share\(|mark\(/, 'looking back changes nothing');
    assert.match(show, /el\.send\.hidden = .*= true;/);
});

test('no game that plays by link declares a function twice: a second copy silently replaces the first (it broke placing a stone once)', () => {
    for (const file of ['gomoku.js', 'mandarin-square-capturing.js', 'chess-3d.js', 'link-match-panel.js', 'link-match.js']) {
        const names = [...rules(file).matchAll(/^ {4}function (\w+)\(/gm)].map((m) => m[1]);
        assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], file);
    }
});
