import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickLighter } from '../../src/lib/shelves/lighter';

const pool = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));

test('faster-loading games are offered first', () => {
    const out = pickLighter(pool, { c: 95, e: 90, a: 40 }, 0, 3).map((g) => g.id);
    assert.deepEqual(out, ['c', 'e', 'b']);
});

test('without measurements the rotation starts at the offset', () => {
    assert.deepEqual(pickLighter(pool, {}, 2, 3).map((g) => g.id), ['c', 'd', 'e']);
    assert.deepEqual(pickLighter(pool, {}, 4, 3).map((g) => g.id), ['e', 'a', 'b']);
    assert.deepEqual(pickLighter([], {}, 0, 3), []);
});
