import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INVITE_CODE_RE, hashInviteCode, newInviteCode, normaliseCode, vnWeekStart, cleanText } from '../../src/lib/friends/rules';

test('invite codes: 8 unambiguous characters, hash ignores case and dashes', () => {
    for (let i = 0; i < 200; i++) assert.match(newInviteCode(), INVITE_CODE_RE);
    assert.equal(normaliseCode(' ab cd-efgh '), 'ABCDEFGH');
    assert.equal(hashInviteCode('abcd-efgh'), hashInviteCode('ABCDEFGH'));
    assert.equal(hashInviteCode('ABCDEFGH').length, 64);
});

test('week starts Monday 00:00 Vietnam time', () => {
    // Tue 15 Dec 2026 10:00 VN → Mon 14 Dec 00:00 VN = Sun 13 Dec 17:00 UTC.
    assert.equal(vnWeekStart(new Date('2026-12-15T03:00:00Z')).toISOString(), '2026-12-13T17:00:00.000Z');
    // Sunday 20 Dec 23:30 VN is still that week.
    assert.equal(vnWeekStart(new Date('2026-12-20T16:30:00Z')).toISOString(), '2026-12-13T17:00:00.000Z');
    // Monday 21 Dec 00:00 VN starts a new one.
    assert.equal(vnWeekStart(new Date('2026-12-20T17:00:00Z')).toISOString(), '2026-12-20T17:00:00.000Z');
});

test('cleanText squeezes spaces and caps length', () => {
    assert.equal(cleanText('  Nhóm   lớp 10A  ', 40), 'Nhóm lớp 10A');
    assert.equal(cleanText('x'.repeat(50), 24).length, 24);
});
