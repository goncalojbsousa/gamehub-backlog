import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownGames, OWN_GAME_SKILLS } from '../../src/data/own-games';
import { OWN_GAME_DESCRIPTIONS_EN } from '../../src/data/own-games-en';
import {
    CHECK_IDS,
    E_FLOOR,
    EMPTY_REVIEW,
    MANUAL_ITEMS,
    REVIEW_DAYS,
    allGates,
    autoChecks,
    daysSince,
    gate1,
    gate5,
    isYmd,
    manualGate,
    ownGameReviewSchema,
    passedCount,
    vietnamToday,
    type GameFacts,
} from '../../src/lib/admin/own-game-gates';
import { ownGamesReviewCopy } from '../../src/components/admin/own-games-review-copy';

// Cổng game tự làm (docs/quy-tac/05, docs/nghiep-vu/21): G ≥ 70; E ≥ 40 sau 21 ngày, sửa một lần rồi gỡ.

const TODAY = '2027-01-20';
const ALL_G2 = [...MANUAL_ITEMS.g2];
const ALL_G3 = [...MANUAL_ITEMS.g3];
const ALL_G4 = [...MANUAL_ITEMS.g4];
const GOOD: GameFacts = { url: '/g/x/index.html', image: '/x.png', skills: ['LOGIC'], englishLength: 80 };

test('gate 1 passes at G 70 and fails below; blank is to do', () => {
    assert.equal(gate1(null), 'todo');
    assert.equal(gate1(69), 'fail');
    assert.equal(gate1(70), 'pass');
    assert.equal(gate1(100), 'pass');
});

test('gates 2 and 3 pass only when every manual item is checked', () => {
    assert.equal(manualGate('g2', []), 'todo');
    assert.equal(manualGate('g2', ALL_G2.slice(1)), 'todo');
    assert.equal(manualGate('g2', ALL_G2), 'pass');
    assert.equal(manualGate('g3', ALL_G3), 'pass');
});

test('gate 4 fails on a missing automatic fact even when every box is ticked', () => {
    const noUrl: GameFacts = { image: '/x.png', skills: ['LOGIC'], englishLength: 80 };
    assert.equal(autoChecks(noUrl).find((c) => c.id === 'aUrl')?.ok, false);
    assert.equal(allGates(noUrl, { ...EMPTY_REVIEW, checks: ALL_G4 }, TODAY).g4, 'fail');
    assert.equal(allGates(GOOD, { ...EMPTY_REVIEW, checks: ALL_G4 }, TODAY).g4, 'pass');
    assert.equal(allGates(GOOD, EMPTY_REVIEW, TODAY).g4, 'todo');
});

test('English description must be 40 to 300 characters', () => {
    const at = (n: number) => autoChecks({ ...GOOD, englishLength: n }).find((c) => c.id === 'aEn')?.ok;
    assert.equal(at(39), false);
    assert.equal(at(40), true);
    assert.equal(at(300), true);
    assert.equal(at(301), false);
    assert.equal(autoChecks({ ...GOOD, englishLength: undefined }).find((c) => c.id === 'aEn')?.ok, false);
});

test('gate 5 waits for 21 days, passes at E 40, fixes once below 40, then removes', () => {
    assert.equal(gate5(null, 50, false), 'todo');
    assert.equal(gate5(REVIEW_DAYS - 1, 10, false), 'wait');
    assert.equal(gate5(REVIEW_DAYS, null, false), 'todo');
    assert.equal(gate5(REVIEW_DAYS, E_FLOOR, false), 'pass');
    assert.equal(gate5(REVIEW_DAYS, E_FLOOR - 1, false), 'fixOnce');
    assert.equal(gate5(REVIEW_DAYS, E_FLOOR - 1, true), 'remove');
    assert.equal(gate5(REVIEW_DAYS + 30, E_FLOOR, true), 'pass');
});

test('day 21 is the first day gate 5 can judge, counted from the launch date', () => {
    assert.equal(daysSince('2027-01-01', '2027-01-21'), 20);
    assert.equal(daysSince('2027-01-01', '2027-01-22'), 21);
    assert.equal(daysSince(null, TODAY), null);
    assert.equal(allGates(GOOD, { ...EMPTY_REVIEW, launchedOn: '2027-01-01', percentile: 10 }, '2027-01-21').g5, 'wait');
    assert.equal(allGates(GOOD, { ...EMPTY_REVIEW, launchedOn: '2027-01-01', percentile: 10 }, '2027-01-22').g5, 'fixOnce');
});

test('launch date must be a real calendar date', () => {
    assert.equal(isYmd('2027-01-20'), true);
    assert.equal(isYmd('2027-02-30'), false);
    assert.equal(isYmd('20/01/2027'), false);
    assert.equal(isYmd('2027-1-2'), false);
});

test('Vietnam date is UTC+7, so late UTC evening is already the next day', () => {
    assert.equal(vietnamToday(new Date('2027-01-20T17:30:00Z')), '2027-01-21');
    assert.equal(vietnamToday(new Date('2027-01-20T16:59:00Z')), '2027-01-20');
});

test('passed count counts gate states that are pass', () => {
    assert.equal(passedCount({ a: 'pass', b: 'todo', c: 'pass', d: 'fail', e: 'wait' }), 2);
});

test('the save body accepts a full review and rejects unknown checks and out-of-range scores', () => {
    const ok = { gScore: 72, launchedOn: '2027-01-01', percentile: 40, fixedOnce: false, checks: ['g2a'] };
    assert.equal(ownGameReviewSchema.safeParse(ok).success, true);
    assert.equal(ownGameReviewSchema.safeParse({ ...ok, checks: ['g9z'] }).success, false);
    assert.equal(ownGameReviewSchema.safeParse({ ...ok, gScore: 101 }).success, false);
    assert.equal(ownGameReviewSchema.safeParse({ ...ok, percentile: -1 }).success, false);
    assert.equal(ownGameReviewSchema.safeParse({ ...ok, launchedOn: '2027-02-30' }).success, false);
    assert.equal(ownGameReviewSchema.safeParse({ ...ok, extra: 1 }).success, false);
    assert.equal(ownGameReviewSchema.safeParse({ ...ok, checks: [...CHECK_IDS, ...CHECK_IDS] }).success, false);
});

test('every catalogue game gets a review with five gates', () => {
    assert.ok(ownGames.length > 0);
    for (const g of ownGames) {
        const facts: GameFacts = { url: g.url, image: g.image, skills: OWN_GAME_SKILLS[g.id], englishLength: OWN_GAME_DESCRIPTIONS_EN[g.id]?.length };
        const states = allGates(facts, EMPTY_REVIEW, TODAY);
        assert.deepEqual(Object.keys(states).sort(), ['g1', 'g2', 'g3', 'g4', 'g5']);
    }
});

test('review copy has text for every key in all 12 languages', () => {
    const locales = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
    const keys = Object.keys(ownGamesReviewCopy('vi'));
    for (const l of locales) {
        const c = ownGamesReviewCopy(l) as Record<string, string>;
        for (const k of keys) assert.ok(c[k] && c[k].trim().length > 0, `${l}.${k} empty`);
    }
    // Each language really has its own array slot: Vietnamese and English differ on the title.
    assert.notEqual(ownGamesReviewCopy('vi').title, ownGamesReviewCopy('en').title);
});
