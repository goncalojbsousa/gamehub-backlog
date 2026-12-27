/** The greeting on the cake wall: nothing lost, two lines at most. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wishLines } from '../../src/app/[lang]/chip/bakery/wish';

test('a short greeting stays on one line, a long one breaks at a space', () => {
    assert.deepEqual(wishLines('  '), []);
    assert.deepEqual(wishLines('Chúc mừng sinh nhật!'), ['Chúc mừng sinh nhật!']);
    const long = wishLines('Khánh chúc mừng sinh nhật cháu Chíp');
    assert.equal(long.length, 2);
    assert.equal(long.join(' '), 'Khánh chúc mừng sinh nhật cháu Chíp');
});

test('a greeting without spaces is cut in the middle, every letter kept', () => {
    const lines = wishLines('祝小狐狸生日快乐天天开心健康成长');
    assert.equal(lines.length, 2);
    assert.equal(lines.join(''), '祝小狐狸生日快乐天天开心健康成长');
});
