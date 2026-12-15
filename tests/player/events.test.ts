import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bannerVisible, dayPoints, daysUntilStart, eventDays, eventPhase, eventScore } from '../../src/lib/events/christmas2026';
import { computeDataBadges } from '../../src/lib/player/badges';

test('Giáng Sinh 2026 runs 14 days, 18–31/12', () => {
    const days = eventDays();
    assert.equal(days.length, 14);
    assert.equal(days[0], '2026-12-18');
    assert.equal(days[13], '2026-12-31');
    assert.equal(eventPhase('2026-12-17'), 'upcoming');
    assert.equal(eventPhase('2026-12-18'), 'live');
    assert.equal(eventPhase('2026-12-31'), 'live');
    assert.equal(eventPhase('2027-01-01'), 'ended');
});

test('the home banner shows from a week before until the last day', () => {
    assert.equal(bannerVisible('2026-12-10'), false);
    assert.equal(bannerVisible('2026-12-11'), true);
    assert.equal(bannerVisible('2026-12-31'), true);
    assert.equal(bannerVisible('2027-01-01'), false);
    assert.equal(daysUntilStart('2026-12-15'), 3);
    assert.equal(daysUntilStart('2026-12-20'), 0);
});

test('a day is worth 100 for the challenge plus 10 a round, rounds capped at 50', () => {
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 0, challengeDone: false }), 0);
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 2, challengeDone: false }), 20);
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 3, challengeDone: true }), 130);
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 40, challengeDone: true }), 150);
});

test('the score ignores days outside the event and the badge needs 10 days', () => {
    const inside = eventDays().slice(0, 10).map((day) => ({ day, rounds: 1, challengeDone: true }));
    const outside = [{ day: '2026-12-17', rounds: 9, challengeDone: true }, { day: '2027-01-01', rounds: 9, challengeDone: true }];
    const score = eventScore([...inside, ...outside]);
    assert.deepEqual(score, { points: 1100, daysDone: 10, badge: true });
    assert.equal(eventScore(inside.slice(0, 9)).badge, false);
});

test('the seasonal badge is listed only once the server sends its number', () => {
    const base = { gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 };
    assert.equal(computeDataBadges(base).some((b) => b.id === 'christmas2026'), false);
    const badge = computeDataBadges({ ...base, christmas2026Days: 10 }).find((b) => b.id === 'christmas2026');
    assert.equal(badge?.tier, 1);
});
