/** Chơi theo lượt qua link (docs/nghiep-vu/153): mã hoá ván, kiểm nước đi, gộp với ván đã nhớ. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parseSdkMessage } from '../../src/lib/player/playSession';

const code = readFileSync(path.join(process.cwd(), 'public/g/link-match.js'), 'utf8');

/** Một máy: localStorage riêng. */
function device(store: Record<string, string> = {}) {
    const window: Record<string, any> = {};
    const localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } };
    vm.runInNewContext(code, { window, localStorage, Date, Math, JSON, Array, RegExp, String, parseInt });
    return window.LinkMatch('gomoku', 11);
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
    const game = readFileSync(path.join(process.cwd(), 'public/g/gomoku.js'), 'utf8');
    assert.match(game, /postMessage\(\{ type: 'g9k:match', step: step \}, location\.origin\)/);
});

test('the game never calls prompt(): the sandboxed play frame ignores it, so the link shows on the page', () => {
    const game = readFileSync(path.join(process.cwd(), 'public/g/gomoku.js'), 'utf8');
    assert.doesNotMatch(game, /window\.prompt\(|[^.\w]prompt\(/);
    assert.match(readFileSync(path.join(process.cwd(), 'public/g/gomoku.html'), 'utf8'), /<input class="by-link-url" id="linkBox" readonly hidden>/);
});
