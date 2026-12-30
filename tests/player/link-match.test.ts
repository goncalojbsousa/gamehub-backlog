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
function device(store: Record<string, string> = {}, game: 'gomoku' | 'mancala' = 'gomoku') {
    const window: Record<string, any> = {};
    const localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } };
    vm.runInNewContext(`${rules('gomoku-rules.js')}\n${rules('mandarin-square-rules.js')}\n${code}`, { window, localStorage, Date, Math, JSON, Array, RegExp, String, parseInt });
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
    for (const file of ['gomoku.js', 'mandarin-square-capturing.js', 'link-match-panel.js', 'link-match.js']) assert.doesNotMatch(rules(file), /window\.prompt\(|[^.\w]prompt\(/, file);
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
    for (const [page, own] of [['gomoku.html', 'gomoku-rules.js'], ['mandarin-square-capturing.html', 'mandarin-square-rules.js']]) {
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
