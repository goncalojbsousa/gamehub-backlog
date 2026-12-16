import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actBy, canObject, claimSchema, claimTransition, objectionDaysLeft, slugFromInput, type ClaimClock } from '../../src/lib/copyright/rules';

// Monday 14 December 2026, 09:00 in Vietnam.
const monday = new Date('2026-12-14T02:00:00Z');
const later = (days: number) => new Date(monday.getTime() + days * 86_400_000);
const fresh: ClaimClock = { status: 'RECEIVED', receivedAt: monday, hiddenAt: null, counterAt: null };
const hidden: ClaimClock = { ...fresh, status: 'HIDDEN', hiddenAt: monday };

test('a new claim: hide within 72 hours, or refuse it with a reason', () => {
    assert.equal(actBy(fresh)?.toISOString(), later(3).toISOString());
    assert.deepEqual(claimTransition(fresh, 'hide'), { ok: true, to: 'HIDDEN' });
    assert.deepEqual(claimTransition(fresh, 'reject'), { ok: false, error: 'note_required' });
    assert.deepEqual(claimTransition(fresh, 'reject', 'Thiếu chứng cứ'), { ok: true, to: 'REJECTED' });
    assert.deepEqual(claimTransition(fresh, 'remove', 'x'), { ok: false, error: 'bad_state' });
});

test('removed for good only after 10 working days without an objection', () => {
    assert.equal(actBy(hidden), null);
    assert.equal(objectionDaysLeft(hidden, later(1)), 9);
    assert.deepEqual(claimTransition(hidden, 'remove', 'x', later(13)), { ok: false, error: 'too_early' });
    assert.deepEqual(claimTransition(hidden, 'remove', 'x', later(14)), { ok: true, to: 'REMOVED' });
});

test('an objection starts 72 hours to put the game back and blocks removal', () => {
    assert.equal(canObject(hidden), true);
    const objected = { ...hidden, counterAt: later(2) };
    assert.equal(canObject(objected), false);
    assert.equal(actBy(objected)?.toISOString(), later(5).toISOString());
    assert.deepEqual(claimTransition(objected, 'remove', 'x', later(30)), { ok: false, error: 'has_objection' });
    assert.deepEqual(claimTransition(objected, 'restore', 'Có phản đối'), { ok: true, to: 'RESTORED' });
});

test('an official order wins at any stage', () => {
    for (const status of ['RECEIVED', 'HIDDEN', 'RESTORED', 'REJECTED'] as const)
        assert.deepEqual(claimTransition({ ...hidden, status }, 'order', 'Văn bản 12'), { ok: true, to: 'REMOVED' });
    assert.deepEqual(claimTransition(fresh, 'order'), { ok: false, error: 'note_required' });
});

test('the game is found from a pasted link', () => {
    assert.equal(slugFromInput('https://game9khub.vercel.app/play/st-12ab34cd?x=1'), 'st-12ab34cd');
    assert.equal(slugFromInput('/play/g9k-2048/'), 'g9k-2048');
    assert.equal(slugFromInput('g9k-2048'), 'g9k-2048');
    assert.equal(slugFromInput('https://game9khub.vercel.app/games'), null);
});

test('a claim needs contact details, a basis and the truth box', () => {
    const claim = { game: 'g9k-2048', claimantKind: 'COMPANY', claimantName: 'Công ty B', address: '1 Phố Huế, Hà Nội', email: 'B@Example.com', phone: '+84 900 000 000', work: 'Tranh', ownership: 'Giấy chứng nhận số 1', infringement: 'Dùng hình nền của tôi', signerName: 'Trần B', truthful: true };
    const ok = claimSchema.safeParse(claim);
    assert.equal(ok.success && ok.data.email, 'b@example.com');
    for (const patch of [{ truthful: false }, { phone: 'abc' }, { email: 'x' }, { address: '' }, { evidenceUrl: 'http://x.vn' }]) assert.equal(claimSchema.safeParse({ ...claim, ...patch }).success, false, JSON.stringify(patch));
});
