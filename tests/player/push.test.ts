import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isGone, mayRemind, subscribeSchema, vnHour } from '../../src/lib/push/rules';

test('Vietnam hour is UTC+7', () => {
    assert.equal(vnHour(new Date('2026-12-16T12:00:00Z')), 19);
    assert.equal(vnHour(new Date('2026-12-16T20:30:00Z')), 3);
});

test('no reminders to minors between 22:00 and 06:00', () => {
    assert.equal(mayRemind(true, new Date('2026-12-16T12:00:00Z')), true); // 19:00
    assert.equal(mayRemind(true, new Date('2026-12-16T15:00:00Z')), false); // 22:00
    assert.equal(mayRemind(true, new Date('2026-12-16T22:59:00Z')), false); // 05:59
    assert.equal(mayRemind(true, new Date('2026-12-16T23:00:00Z')), true); // 06:00
    assert.equal(mayRemind(false, new Date('2026-12-16T15:00:00Z')), true);
});

test('subscriptions need an https endpoint and base64url keys', () => {
    const ok = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: { p256dh: 'BNcRdreALRFXTkOOUHK1', auth: 'tBHItJI5svbpez7K' }, locale: 'vi' };
    assert.equal(subscribeSchema.safeParse(ok).success, true);
    assert.equal(subscribeSchema.safeParse({ ...ok, endpoint: 'http://x.example/a' }).success, false);
    assert.equal(subscribeSchema.safeParse({ ...ok, keys: { p256dh: 'not base64!!', auth: 'tBHItJI5svbpez7K' } }).success, false);
    assert.equal(subscribeSchema.safeParse({ ...ok, locale: 'xx' }).success, false);
});

test('404 and 410 mean the subscription is gone', () => {
    assert.equal(isGone(410), true);
    assert.equal(isGone(404), true);
    assert.equal(isGone(429), false);
    assert.equal(isGone(0), false);
});
