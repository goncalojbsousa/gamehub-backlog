import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_PAIRS, PALETTE, deal, decodeDeck, encodeDeck, readTarget } from '../../src/lib/playground/memory';
import { SAMPLES, decodeLevel, emptyLevel, encodeLevel, isWon, levelFromRows, levelProblem, move, paint, resize, startOf, type Dir, type Level } from '../../src/lib/playground/sokoban';
import { gameUrl, inspect, readFrameEvent } from '../../src/lib/playground/inspector';

/** Fewest moves, by trying every position. */
function solve(level: Level): number | null {
    let wave = [startOf(level)];
    const seen = new Set(wave.map((p) => JSON.stringify(p)));
    for (let moves = 0; wave.length; moves++) {
        const next = [];
        for (const pos of wave) {
            if (isWon(level, pos)) return moves;
            for (const dir of ['up', 'down', 'left', 'right'] as Dir[]) {
                const p = move(level, pos, dir);
                const key = JSON.stringify(p);
                if (p && !seen.has(key)) {
                    seen.add(key);
                    next.push(p);
                }
            }
        }
        wave = next;
    }
    return null;
}

test('every sample level can be won and survives the trip through a link', () => {
    for (const level of SAMPLES) {
        assert.equal(levelProblem(level), null);
        assert.ok((solve(level) ?? 0) > 0);
        assert.deepEqual(decodeLevel(encodeLevel(level)), level);
        assert.match(encodeLevel(level), /^[\dx\-a-z]+$/);
    }
});

test('links that are not a level are refused', () => {
    for (const bad of [null, '', 'abc', '4x5-20w', '11x5-55w', '5x5-24w', '5x5-26w', '5x5-999w', '5x5-25z', '5x5-0w25w', '<script>']) assert.equal(decodeLevel(bad), null, String(bad));
});

test('boxes are pushed, never pulled, and not through walls or other boxes', () => {
    const level = levelFromRows(['#####', '#@$.#', '#$$ #', '# ..#', '#####']);
    const start = startOf(level);
    assert.equal(move(level, start, 'left'), null);
    assert.equal(move(level, start, 'up'), null);
    const right = move(level, start, 'right');
    assert.deepEqual(right, { player: 7, boxes: [8, 11, 12] });
    assert.equal(move(level, right!, 'right'), null);
    assert.equal(move(levelFromRows(['#####', '@$$ #', '#...#', '#   #', '#####']), { player: 5, boxes: [6, 7] }, 'right'), null);
});

test('what stops a level from being shared', () => {
    let level = emptyLevel(6, 6);
    assert.equal(levelProblem(level), 'player');
    level = paint(level, 7, 'player');
    assert.equal(levelProblem(level), 'noBox');
    level = paint(level, 14, 'box');
    assert.equal(levelProblem(level), 'uneven');
    assert.equal(levelProblem(paint(level, 14, 'goal')), 'solved');
    assert.equal(levelProblem(paint(level, 16, 'goal')), null);
    // The player is moved, not doubled, and stands on a goal without removing it.
    const moved = paint(paint(level, 16, 'goal'), 16, 'player');
    assert.equal(moved.cells[16], '+');
    assert.equal(moved.cells[7], ' ');
    assert.equal(paint(moved, 8, 'player').cells[16], '.');
    assert.equal(resize(level, 8, 5).cells.length, 40);
});

test('a memory deck is a list of known pictures', () => {
    const picks = [0, 5, PALETTE.length - 1];
    assert.deepEqual(decodeDeck(encodeDeck(picks)), picks);
    for (const bad of ['', '00', '0001', '000000', '0001zz', encodeDeck(Array.from({ length: MAX_PAIRS + 1 }, (_, i) => i))]) assert.equal(decodeDeck(bad), null, bad);
    assert.equal(new Set(PALETTE).size, PALETTE.length);
    assert.deepEqual(deal(picks, () => 0.3).sort((a, b) => a - b), [0, 0, 5, 5, 47, 47]);
    assert.equal(readTarget('34'), 34);
    for (const bad of [null, '0', '-1', '1e3', '99999']) assert.equal(readTarget(bad), null);
});

test('the studio check reads only real SDK messages', () => {
    assert.equal(gameUrl(' https://example.com/g '), 'https://example.com/g');
    for (const bad of ['http://example.com', 'javascript:alert(1)', 'https://a:b@example.com', 'https://localhost', 'x']) assert.equal(gameUrl(bad), null, bad);
    assert.equal(readFrameEvent('g9k:round_start', 1), null);
    assert.deepEqual(readFrameEvent({ type: 'g9k:round_end', score: 1.5 }, 9), { type: 'round_end', at: 9 });
    const url = 'https://example.com/g';
    assert.deepEqual(inspect(url, null, []), { https: 'pass', load: 'wait', start: 'wait', end: 'wait', order: 'wait', ready: 'wait', errors: 'wait' });
    const start = { type: 'round_start', at: 1 } as const;
    const end = { type: 'round_end', at: 2, score: 5 } as const;
    assert.deepEqual(inspect(url, 900, [start, end, start]), { https: 'pass', load: 'pass', start: 'pass', end: 'pass', order: 'pass', ready: 'wait', errors: 'pass' });
    assert.equal(inspect(url, 6_000, [start, start]).order, 'fail');
    // Automatic mode can start a round and never end it (a round under 10 s): no pass on a start alone.
    assert.deepEqual(inspect(url, 900, [start]), { https: 'pass', load: 'pass', start: 'pass', end: 'wait', order: 'wait', ready: 'wait', errors: 'pass' });
    assert.equal(inspect(url, 6_000, []).load, 'fail');
});
