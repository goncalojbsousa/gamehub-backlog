import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageBucket, canChangeBirthYear, contentAge, isMinor, timeLeft, validBirthYear, vnYear, GAME_LIMIT_MS, DAY_LIMIT_MS } from '../../src/lib/player/age';

test('born 2008 is a minor until the end of 2026, adult in 2027', () => {
    assert.equal(isMinor(2008, 2026), true);
    assert.equal(isMinor(2008, 2027), false);
    assert.equal(isMinor(2007, 2026), false);
    assert.equal(isMinor(null, 2026), false);
    assert.equal(contentAge(2010, 2026), '16+');
    assert.equal(contentAge(1990, 2026), '18+');
});

test('vnYear flips at midnight Vietnam time', () => {
    assert.equal(vnYear(new Date('2026-12-31T16:59:00Z')), 2026);
    assert.equal(vnYear(new Date('2026-12-31T17:00:00Z')), 2027);
});

test('age buckets', () => {
    assert.equal(ageBucket(2015, 2026), '<13');
    assert.equal(ageBucket(2012, 2026), '13-15');
    assert.equal(ageBucket(2009, 2026), '16-17');
    assert.equal(ageBucket(2008, 2026), '16-17');
    assert.equal(ageBucket(2007, 2026), '18+');
});

test('birth-year validation range', () => {
    assert.equal(validBirthYear(2000, 2026), true);
    assert.equal(validBirthYear(2023, 2026), false);
    assert.equal(validBirthYear(1926, 2026), true);
    assert.equal(validBirthYear(1925, 2026), false);
    assert.equal(validBirthYear(2000.5, 2026), false);
    assert.equal(validBirthYear('2000', 2026), false);
});

test('birth-year changes: once per 30 days, never minor to adult', () => {
    const now = new Date('2026-12-15T00:00:00Z');
    assert.deepEqual(canChangeBirthYear({ birthYear: null, birthYearSetAt: null }, 2010, now), { ok: true });
    const recent = { birthYear: 1995, birthYearSetAt: new Date('2026-12-01T00:00:00Z') };
    const r = canChangeBirthYear(recent, 1996, now);
    assert.equal(r.ok, false);
    assert.equal(!r.ok && r.code, 'age.too_soon');
    assert.deepEqual(canChangeBirthYear({ birthYear: 1995, birthYearSetAt: new Date('2026-11-01T00:00:00Z') }, 1996, now), { ok: true });
    const teen = { birthYear: 2011, birthYearSetAt: new Date('2026-01-01T00:00:00Z') };
    assert.deepEqual(canChangeBirthYear(teen, 2000, now), { ok: false, code: 'age.needs_admin' });
    // A teen may still correct to another minor year (e.g. younger).
    assert.deepEqual(canChangeBirthYear(teen, 2012, now), { ok: true });
    // An adult may become a minor (safe direction) after 30 days.
    assert.deepEqual(canChangeBirthYear({ birthYear: 1995, birthYearSetAt: new Date('2026-01-01T00:00:00Z') }, 2012, now), { ok: true });
});

test('timeLeft picks the closer limit', () => {
    assert.deepEqual(timeLeft(0, 0), { leftMs: GAME_LIMIT_MS, scope: 'game' });
    assert.deepEqual(timeLeft(10 * 60_000, 170 * 60_000), { leftMs: DAY_LIMIT_MS - 170 * 60_000, scope: 'day' });
    assert.equal(timeLeft(60 * 60_000, 60 * 60_000).leftMs, 0);
    // A parent may shorten the day, never lengthen it.
    assert.deepEqual(timeLeft(20 * 60_000, 25 * 60_000, 30 * 60_000), { leftMs: 5 * 60_000, scope: 'day' });
    assert.equal(timeLeft(0, 170 * 60_000, 999 * 60_000).leftMs, 10 * 60_000);
});
