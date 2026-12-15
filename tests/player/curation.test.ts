import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curationPatchSchema, matchesQuery, needsReason, sortQueue, type CurationRow } from '../../src/lib/admin/curation';

test('a patch takes only known fields with valid values', () => {
    assert.equal(curationPatchSchema.safeParse({ shelf: 'SHELF', panelScore: 70 }).success, true);
    assert.equal(curationPatchSchema.safeParse({ primarySkill: null }).success, true);
    assert.equal(curationPatchSchema.safeParse({}).success, false);
    assert.equal(curationPatchSchema.safeParse({ shelf: 'GONE' }).success, false);
    assert.equal(curationPatchSchema.safeParse({ panelScore: 101 }).success, false);
    assert.equal(curationPatchSchema.safeParse({ updatedById: 'x' }).success, false);
    assert.equal(curationPatchSchema.safeParse({ primarySkill: 'LOGIC', secondarySkill: 'LOGIC' }).success, false);
});

test('hiding or removing a game needs a reason', () => {
    assert.equal(needsReason('HIDDEN', ''), true);
    assert.equal(needsReason('REMOVED', '  '), true);
    assert.equal(needsReason('REMOVED', 'Lỗi tải trên iPhone'), false);
    assert.equal(needsReason('SHELF', null), false);
});

const row = (slug: string, title: string, sessions: number, panelScore: number | null): CurationRow => ({
    slug, title, category: 'puzzle', shelf: 'TRIAL', ageRating: 'ALL', primarySkill: null, secondarySkill: null,
    panelScore, hiddenReason: null, q: null, t: null, sessions, updatedAt: '2026-12-16T00:00:00.000Z',
});

test('the queue shows the most-played, then unscored, games first', () => {
    const out = sortQueue([row('a', 'Alpha', 0, 60), row('b', 'Beta', 0, null), row('c', 'Gamma', 40, 70)]);
    assert.deepEqual(out.map((r) => r.slug), ['c', 'b', 'a']);
});

test('search ignores case and Vietnamese accents', () => {
    assert.equal(matchesQuery({ slug: 'xep-hinh', title: 'Xếp Hình Đẹp' }, 'xep hinh dep'), true);
    assert.equal(matchesQuery({ slug: 'xep-hinh', title: 'Xếp Hình' }, 'xep-hinh'), true);
    assert.equal(matchesQuery({ slug: 'xep-hinh', title: 'Xếp Hình' }, 'bắn'), false);
});
