import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isStudioSlug, median, studioSlugFor, trialAdvice } from '../../src/lib/catalog/shared';
import { PLAYCOMBO_ID_PATTERN } from '../../src/lib/gameTarget';
import { sortQueue, type CurationRow } from '../../src/lib/admin/curation';

test('studio slugs are stable, recognisable and valid game ids', () => {
    const slug = studioSlugFor('7C9E6679-7425-40de-944b-e07fc1f90ae7');
    assert.equal(slug, 'st-7c9e6679');
    assert.equal(isStudioSlug(slug), true);
    assert.equal(PLAYCOMBO_ID_PATTERN.test(slug), true);
    assert.equal(isStudioSlug('2048-classic'), false);
    assert.equal(isStudioSlug('st-short'), false);
});

test('end-of-trial advice follows the Q bands', () => {
    const end = new Date('2026-12-30T00:00:00Z');
    const after = new Date('2026-12-31T00:00:00Z');
    assert.equal(trialAdvice(90, end, new Date('2026-12-20T00:00:00Z')), 'running');
    assert.equal(trialAdvice(65, end, after), 'shelf');
    assert.equal(trialAdvice(64, end, after), 'extend');
    assert.equal(trialAdvice(50, end, after), 'extend');
    assert.equal(trialAdvice(49, end, after), 'return');
    assert.equal(trialAdvice(null, end, after), 'no_data');
});

test('median ignores missing values', () => {
    assert.equal(median([3, null, 1, 2]), 2);
    assert.equal(median([4, 1, 3, 2]), 2.5);
    assert.equal(median([null, undefined]), null);
});

test('studio games due a decision lead the review queue', () => {
    const row = (slug: string, extra: Partial<CurationRow>): CurationRow => ({
        slug, title: slug, category: 'puzzle', shelf: 'TRIAL', ageRating: 'ALL', primarySkill: null, secondarySkill: null,
        panelScore: null, hiddenReason: null, q: null, t: null, sessions: 0, updatedAt: '', ...extra,
    });
    const order = sortQueue([
        row('busy', { sessions: 500 }),
        row('st-running', { advice: 'running', sessions: 10 }),
        row('st-due', { advice: 'extend', sessions: 1 }),
    ]).map((r) => r.slug);
    assert.deepEqual(order, ['st-due', 'busy', 'st-running']);
});
