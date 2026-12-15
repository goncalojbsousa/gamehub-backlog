import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    STUDIO_CATEGORIES,
    canResubmit,
    isStudioAge,
    reviewTransition,
    studioOpenSchema,
    submissionSchema,
    workingDaysBetween,
} from '../../src/lib/studio/rules';
import { hashStudioCode } from '../../src/lib/studio/codes';
import { hashInviteCode } from '../../src/lib/friends/rules';

const good = {
    studioId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
    title: '  Rắn   săn mồi ',
    playUrl: 'https://games.example.vn/snake/index.html',
    imageUrl: 'https://games.example.vn/snake/cover.png',
    category: 'arcade',
    description: 'Điều khiển con rắn ăn mồi và tránh đâm vào tường.',
    ageRating: 'ALL',
    primarySkill: 'REFLEX',
    orientation: 'BOTH',
    usesSdk: false,
    gates: { legal: true, safety: true, fair: true, tech: true },
};

test('a full submission passes and its text is tidied', () => {
    const r = submissionSchema.safeParse(good);
    assert.equal(r.success, true);
    assert.equal(r.success && r.data.title, 'Rắn săn mồi');
});

test('a submission needs all four gates, https and an allowed category', () => {
    assert.equal(submissionSchema.safeParse({ ...good, gates: { ...good.gates, fair: false } }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, gates: { legal: true, safety: true, fair: true } }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, playUrl: 'http://games.example.vn/' }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, playUrl: 'javascript:alert(1)' }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, playUrl: 'https://user:pw@games.example.vn/' }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, category: 'cards' }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, imageUrl: 'http://x.vn/a.png' }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, description: 'quá ngắn' }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, title: 'A' }).success, false);
    assert.equal(submissionSchema.safeParse({ ...good, status: 'APPROVED' }).success, false);
    assert.equal((STUDIO_CATEGORIES as string[]).includes('cards'), false);
    assert.ok(STUDIO_CATEGORIES.includes('puzzle'));
});

test('opening a studio normalises the code and email', () => {
    const r = studioOpenSchema.safeParse({ code: 'abcd-efgh', name: 'Studio Sen', contactEmail: ' Hi@Example.com ' });
    assert.equal(r.success, true);
    assert.equal(r.success && r.data.code, 'ABCDEFGH');
    assert.equal(r.success && r.data.contactEmail, 'hi@example.com');
    assert.equal(studioOpenSchema.safeParse({ code: 'ABCDEFG0', name: 'Studio', contactEmail: 'a@b.vn' }).success, false);
    assert.equal(studioOpenSchema.safeParse({ code: 'ABCDEFGH', name: 'Studio', contactEmail: 'not-mail' }).success, false);
});

test('studio and friend codes hash apart', () => {
    assert.notEqual(hashStudioCode('ABCDEFGH'), hashInviteCode('ABCDEFGH'));
    assert.equal(hashStudioCode('abcd efgh'), hashStudioCode('ABCDEFGH'));
});

test('only known adults may join a studio', () => {
    assert.equal(isStudioAge(null, 2026), false);
    assert.equal(isStudioAge(2008, 2026), false);
    assert.equal(isStudioAge(2007, 2026), true);
});

test('review transitions follow the spec', () => {
    assert.deepEqual(reviewTransition('SUBMITTED', 'take'), { ok: true, to: 'IN_QA' });
    const allPass = { legal: 'pass', safety: 'pass', fair: 'pass', tech: 'pass' } as const;
    assert.deepEqual(reviewTransition('IN_QA', 'approve', null, allPass), { ok: true, to: 'APPROVED' });
    assert.deepEqual(reviewTransition('IN_QA', 'approve'), { ok: false, error: 'gates_required' });
    assert.deepEqual(reviewTransition('IN_QA', 'approve', null, { ...allPass, tech: 'fail' }), { ok: false, error: 'gates_required' });
    assert.deepEqual(reviewTransition('IN_QA', 'changes'), { ok: false, error: 'note_required' });
    assert.deepEqual(reviewTransition('IN_QA', 'reject', '  '), { ok: false, error: 'note_required' });
    assert.deepEqual(reviewTransition('IN_QA', 'reject', 'Có quảng cáo chen giữa màn.'), { ok: true, to: 'REJECTED' });
    assert.deepEqual(reviewTransition('APPROVED', 'reject', 'x'), { ok: false, error: 'bad_state' });
    assert.deepEqual(reviewTransition('IN_QA', 'take'), { ok: false, error: 'bad_state' });
});

test('resubmit: always after CHANGES, once after REJECTED', () => {
    assert.equal(canResubmit('CHANGES', 0), true);
    assert.equal(canResubmit('REJECTED', 1), true);
    assert.equal(canResubmit('REJECTED', 2), false);
    assert.equal(canResubmit('IN_QA', 0), false);
    assert.equal(canResubmit('APPROVED', 0), false);
});

test('waiting time counts working days in Vietnam time', () => {
    // Friday 2026-12-11 10:00 VN → Tuesday 2026-12-15 10:00 VN: Mon + Tue.
    assert.equal(workingDaysBetween(new Date('2026-12-11T03:00:00Z'), new Date('2026-12-15T03:00:00Z')), 2);
    assert.equal(workingDaysBetween(new Date('2026-12-15T03:00:00Z'), new Date('2026-12-15T09:00:00Z')), 0);
    // Friday 23:30 VN is still Friday: Sat/Sun don't count.
    assert.equal(workingDaysBetween(new Date('2026-12-11T16:30:00Z'), new Date('2026-12-13T16:30:00Z')), 0);
});

test('peer medians need at least three active peers', async () => {
    const { peerMedians } = await import('../../src/lib/studio/stats');
    const p = (players: number, loads: number) => ({ loads, fastPct: null, players, rounds: 0, minutesPerPlayer: null, d1Pct: null, shares: 0 });
    assert.equal(peerMedians([p(1, 10), p(2, 20)]).loads, null);
    assert.equal(peerMedians([p(1, 10), p(2, 20), p(0, 999), p(3, 30)]).loads, 20);
    assert.equal(peerMedians([p(1, 10), p(2, 20), p(3, 30)]).fastPct, null);
});

test('QA gate verdicts merge and report failures', async () => {
    const { mergeQaGates, parseQaGates, failedGates, reviewSchema } = await import('../../src/lib/studio/rules');
    assert.deepEqual(parseQaGates({ legal: 'pass', bogus: 'x' }), {});
    assert.deepEqual(parseQaGates(null), {});
    const g = mergeQaGates({ legal: 'pass', tech: 'fail' }, { tech: 'pass', fair: 'fail' });
    assert.deepEqual(g, { legal: 'pass', tech: 'pass', fair: 'fail' });
    assert.deepEqual(failedGates(g), ['fair']);
    assert.equal(reviewSchema.safeParse({ action: 'approve', gates: { legal: 'maybe' } }).success, false);
    assert.equal(reviewSchema.safeParse({ action: 'changes', note: 'x', gates: { fair: 'fail' } }).success, true);
});
