import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    CHRISTMAS_2026 as X,
    TET_2027,
    bannerEvent,
    bannerVisible,
    dayPoints,
    daysUntilStart,
    eventDays,
    eventPhase,
    eventScore,
    findSeasonalEvent,
    clockText,
    nextVnMidnight,
    splitDuration,
    vnDayStart,
    SEASONAL_EVENTS,
    orderEvents,
    seasonFeature,
} from '../../src/lib/events/seasonal';
import selection from '../../src/data/selection.json';
import { ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { computeDataBadges } from '../../src/lib/player/badges';

test('Giáng Sinh 2026 runs 14 days, 18–31/12', () => {
    const days = eventDays(X);
    assert.equal(days.length, 14);
    assert.equal(days[0], '2026-12-18');
    assert.equal(days[13], '2026-12-31');
    assert.equal(eventPhase('2026-12-17', X), 'upcoming');
    assert.equal(eventPhase('2026-12-18', X), 'live');
    assert.equal(eventPhase('2026-12-31', X), 'live');
    assert.equal(eventPhase('2027-01-01', X), 'ended');
});

test('the home banner shows from a week before until the last day', () => {
    assert.equal(bannerVisible('2026-12-10', X), false);
    assert.equal(bannerVisible('2026-12-11', X), true);
    assert.equal(bannerVisible('2026-12-31', X), true);
    assert.equal(bannerVisible('2027-01-01', X), false);
    assert.equal(daysUntilStart('2026-12-15', X), 3);
    assert.equal(daysUntilStart('2026-12-20', X), 0);
});

test('a day is worth 100 for the challenge plus 10 a round, rounds capped at 50', () => {
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 0, challengeDone: false }, X), 0);
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 2, challengeDone: false }, X), 20);
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 3, challengeDone: true }, X), 130);
    assert.equal(dayPoints({ day: '2026-12-18', rounds: 40, challengeDone: true }, X), 150);
});

test('the score ignores days outside the event and the badge needs 10 days', () => {
    const inside = eventDays(X).slice(0, 10).map((day) => ({ day, rounds: 1, challengeDone: true }));
    const outside = [{ day: '2026-12-17', rounds: 9, challengeDone: true }, { day: '2027-01-01', rounds: 9, challengeDone: true }];
    const score = eventScore([...inside, ...outside], X);
    assert.deepEqual(score, { points: 1100, daysDone: 10, badge: true });
    assert.equal(eventScore(inside.slice(0, 9), X).badge, false);
});

test('the seasonal badge is listed only once the server sends its number', () => {
    const base = { gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 };
    assert.equal(computeDataBadges(base).some((b) => b.id === 'christmas2026'), false);
    const badge = computeDataBadges({ ...base, christmas2026Days: 10 }).find((b) => b.id === 'christmas2026');
    assert.equal(badge?.tier, 1);
});

test('Tết 2027 runs 23 tháng Chạp → mùng 7 (30/01–12/02/2027) with its own badge', () => {
    const days = eventDays(TET_2027);
    assert.equal(days.length, 14);
    assert.equal(days[0], '2027-01-30');
    assert.equal(days[7], '2027-02-06'); // mùng 1
    assert.equal(days[13], '2027-02-12');
    assert.equal(findSeasonalEvent('lunar-new-year-2027'), TET_2027);
    assert.equal(findSeasonalEvent('nope'), null);
    const base = { gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 };
    assert.equal(computeDataBadges({ ...base, tet2027Days: 10 }).find((b) => b.id === 'tet2027')?.tier, 1);
});

test('the home banner picks whichever event is near, never two at once', () => {
    assert.equal(bannerEvent('2026-12-20')?.slug, 'christmas-2026');
    assert.equal(bannerEvent('2027-01-10'), null);
    assert.equal(bannerEvent('2027-01-22'), null);
    assert.equal(bannerEvent('2027-01-23')?.slug, 'lunar-new-year-2027');
    assert.equal(bannerEvent('2027-02-12')?.slug, 'lunar-new-year-2027');
    assert.equal(bannerEvent('2027-02-13'), null);
});

test('countdowns run on Vietnam time', () => {
    // 23:59:30 in Hà Nội on 20/12 is 16:59:30 UTC.
    const now = new Date('2026-12-20T16:59:30Z');
    assert.equal(nextVnMidnight(now).toISOString(), '2026-12-20T17:00:00.000Z');
    assert.equal(clockText(nextVnMidnight(now).getTime() - now.getTime()), '00:00:30');
    // Just after midnight the next one is a whole day away.
    assert.equal(nextVnMidnight(new Date('2026-12-20T17:00:00Z')).toISOString(), '2026-12-21T17:00:00.000Z');
    assert.equal(vnDayStart('2026-12-18').toISOString(), '2026-12-17T17:00:00.000Z');
    assert.deepEqual(splitDuration(2 * 86_400_000 + 3 * 3_600_000 + 4 * 60_000 + 5_000), { d: 2, h: 3, m: 4, s: 5 });
    assert.deepEqual(splitDuration(-5), { d: 0, h: 0, m: 0, s: 0 });
    assert.equal(clockText(26 * 3_600_000 + 61_000), '02:01:01');
});

test('every season pick is a selected game, and each event has its own row', () => {
    // Our own games are always in the catalogue (src/data/playcombo-games.ts).
    const selected = new Set([...(selection as string[]), ...ownGames.map((g) => g.id).filter((id) => !RETIRED_OWN_GAMES.has(id))]);
    for (const e of SEASONAL_EVENTS) {
        assert.ok(e.picks.length >= 6, e.slug);
        assert.equal(new Set(e.picks).size, e.picks.length, e.slug);
        assert.deepEqual(e.picks.filter((id) => !selected.has(id)), [], e.slug);
    }
});

test('the events page puts the live event, else the nearest one, in the spotlight', () => {
    assert.deepEqual(orderEvents('2026-12-22').map((e) => e.slug), [X.slug, TET_2027.slug]);
    assert.deepEqual(orderEvents('2026-12-01').map((e) => e.slug), [X.slug, TET_2027.slug]);
    // Between the two: Tết is next, Christmas has ended.
    assert.deepEqual(orderEvents('2027-01-05').map((e) => e.slug), [TET_2027.slug, X.slug]);
    assert.deepEqual(orderEvents('2027-02-01').map((e) => e.slug), [TET_2027.slug, X.slug]);
    // After both: the latest ended first.
    assert.deepEqual(orderEvents('2027-06-01').map((e) => e.slug), [TET_2027.slug, X.slug]);
});

test('S11 · Xe ủi tuyết is the Christmas headline game, only from the announcement to the last day', () => {
    assert.equal(X.picks[0], 'g9k-xe-ui-tuyet');
    assert.equal(X.featured?.id, X.picks[0]);
    assert.ok(ownGames.some((g) => g.id === X.featured?.id));
    assert.equal(seasonFeature('2026-12-10'), null);
    assert.equal(seasonFeature('2026-12-11')?.feature.id, 'g9k-xe-ui-tuyet');
    assert.equal(seasonFeature('2026-12-24')?.event.slug, X.slug);
    assert.equal(seasonFeature('2026-12-31')?.feature.id, 'g9k-xe-ui-tuyet');
    assert.equal(seasonFeature('2027-01-01'), null);
    // Tết has no headline game: its banner shows the usual row.
    assert.equal(seasonFeature('2027-02-01'), null);
});
