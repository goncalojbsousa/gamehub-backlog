import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, lastWeekStart, openRecapYear, validRecapYear } from '../../src/lib/recap/window';

const at = (iso: string) => new Date(iso);

test('the weekly recap is last Monday-to-Sunday, Vietnam time', () => {
    assert.equal(lastWeekStart(at('2026-12-15T03:00:00Z')), '2026-12-07');
    // Sunday 20/12 23:30 in Vietnam is still the week of 14/12.
    assert.equal(lastWeekStart(at('2026-12-20T16:30:00Z')), '2026-12-07');
    // 17:00 UTC Sunday is Monday 00:00 in Vietnam: the week of 14/12 is now "last week".
    assert.equal(lastWeekStart(at('2026-12-20T17:00:00Z')), '2026-12-14');
    assert.equal(addDays('2026-12-28', 6), '2027-01-03');
});

test('the year recap is open from 15/12 to 15/2', () => {
    assert.equal(openRecapYear(at('2026-12-14T16:59:00Z')), null); // 14/12 23:59 VN
    assert.equal(openRecapYear(at('2026-12-14T17:00:00Z')), 2026); // 15/12 00:00 VN
    assert.equal(openRecapYear(at('2027-01-20T05:00:00Z')), 2026);
    assert.equal(openRecapYear(at('2027-02-15T16:59:00Z')), 2026);
    assert.equal(openRecapYear(at('2027-02-15T17:00:00Z')), null);
    assert.equal(openRecapYear(at('2027-07-01T00:00:00Z')), null);
});

test('a recap link names a year whose recap has opened', () => {
    assert.equal(validRecapYear(2026, at('2026-12-16T00:00:00Z')), true);
    assert.equal(validRecapYear(2027, at('2026-12-16T00:00:00Z')), false);
    assert.equal(validRecapYear(2025, at('2026-12-16T00:00:00Z')), false);
    assert.equal(validRecapYear(2026, at('2026-11-01T00:00:00Z')), false);
    assert.equal(validRecapYear(2026, at('2027-07-01T00:00:00Z')), true);
    assert.equal(validRecapYear(2026.5, at('2026-12-16T00:00:00Z')), false);
});
