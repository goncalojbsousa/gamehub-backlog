import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canChangeRole, canRemoveMember, joinLink, memberJoinSchema, memberName, memberRoleSchema, studioEditSchema } from '../../src/lib/studio/members';
import { hashMemberCode, hashStudioCode } from '../../src/lib/studio/codes';
import { hashInviteCode } from '../../src/lib/friends/rules';

const owner = { id: 'o', role: 'OWNER' as const };
const owner2 = { id: 'o2', role: 'OWNER' as const };
const member = { id: 'm', role: 'MEMBER' as const };
const member2 = { id: 'm2', role: 'MEMBER' as const };

test('members leave; only owners remove others; the last owner stays', () => {
    assert.deepEqual(canRemoveMember(member, member, 1), { ok: true });
    assert.deepEqual(canRemoveMember(member, member2, 1), { ok: false, error: 'owner' });
    assert.deepEqual(canRemoveMember(member, owner, 1), { ok: false, error: 'owner' });
    assert.deepEqual(canRemoveMember(owner, member, 1), { ok: true });
    assert.deepEqual(canRemoveMember(owner, owner, 1), { ok: false, error: 'owner_last' });
    assert.deepEqual(canRemoveMember(owner, owner, 2), { ok: true });
    assert.deepEqual(canRemoveMember(owner, owner2, 2), { ok: true });
});

test('only owners change roles, never leaving the studio without one', () => {
    assert.deepEqual(canChangeRole(member, member2, 'OWNER', 1), { ok: false, error: 'owner' });
    assert.deepEqual(canChangeRole(owner, member, 'OWNER', 1), { ok: true });
    assert.deepEqual(canChangeRole(owner, owner, 'MEMBER', 1), { ok: false, error: 'owner_last' });
    assert.deepEqual(canChangeRole(owner, owner2, 'MEMBER', 2), { ok: true });
});

test('member names never show an email', () => {
    assert.equal(memberName({ username: 'sen_studio', name: 'Nguyễn Văn A' }), 'sen_studio');
    assert.equal(memberName({ username: null, name: '  Lan  ' }), 'Lan');
    assert.equal(memberName({ username: null, name: 'lan@example.com' }), null);
    assert.equal(memberName({ username: '', name: null }), null);
});

test('join codes are normalised; edits are tidied; roles are fixed', () => {
    assert.equal(memberJoinSchema.parse({ code: 'abcd-efgh' }).code, 'ABCDEFGH');
    assert.equal(memberJoinSchema.safeParse({ code: 'ABCD0FGH' }).success, false);
    assert.equal(memberJoinSchema.safeParse({ code: 'ABCDEFGH', extra: 1 }).success, false);
    assert.deepEqual(studioEditSchema.parse({ name: '  Sen   Studio ', contactEmail: ' Hi@Sen.VN ' }), { name: 'Sen Studio', contactEmail: 'hi@sen.vn' });
    assert.equal(studioEditSchema.safeParse({ name: 'S', contactEmail: 'hi@sen.vn' }).success, false);
    assert.equal(memberRoleSchema.safeParse({ role: 'ADMIN' }).success, false);
});

test('a member code, a studio-opening code and a friend code never collide', () => {
    const code = 'ABCDEFGH';
    const hashes = new Set([hashMemberCode(code), hashStudioCode(code), hashInviteCode(code)]);
    assert.equal(hashes.size, 3);
    assert.equal(hashMemberCode('abcd efgh'), hashMemberCode(code));
    assert.equal(joinLink('https://game9k.com', code), 'https://game9k.com/studio?join=ABCDEFGH');
});
