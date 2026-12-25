import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
    FEEDBACK_STATUSES, REPLY_MAX, SITE_UPDATE_KINDS, UPDATE_BODY_MAX, UPDATE_TITLE_MAX,
    isUnread, parseAdminChange, parseSiteUpdate,
} from '../../src/lib/feedback/rules';
import { feedbackCopy } from '../../src/app/[lang]/feedback/copy';

const MIGRATION = readFileSync('prisma/migrations/20270121130000_feedback_replies/migration.sql', 'utf8');
const read = (p: string) => readFileSync(p, 'utf8');

test('an admin change is parsed: status, reply (empty clears it), link to an update', () => {
    assert.deepEqual(parseAdminChange({ id: '12', status: 'PLANNED' }), { id: '12', change: { status: 'PLANNED' } });
    assert.deepEqual(parseAdminChange({ id: '12', reply: '  Cảm ơn bạn!  ' }), { id: '12', change: { reply: 'Cảm ơn bạn!' } });
    assert.deepEqual(parseAdminChange({ id: '12', reply: '   ' }), { id: '12', change: { reply: null } });
    assert.deepEqual(parseAdminChange({ id: '12', updateId: null }), { id: '12', change: { updateId: null } });
    assert.equal(parseAdminChange({ id: '12' }), null, 'nothing to change');
    assert.equal(parseAdminChange({ id: 'abc', status: 'DONE' }), null);
    assert.equal(parseAdminChange({ id: '12', status: 'LATER' }), null);
    assert.equal(parseAdminChange({ id: '12', reply: 'x' }), null, 'one letter is not a reply');
    assert.equal(parseAdminChange({ id: '12', reply: 'x'.repeat(REPLY_MAX + 1) }), null);
    assert.equal(parseAdminChange({ id: '12', updateId: '1; DROP' }), null);
});

test('a post of the Bảng tin is parsed as the database would accept it', () => {
    assert.deepEqual(parseSiteUpdate({ kind: 'FIX', title: '  Sửa nút  ', body: ' Nút đã bấm được. ' }), { kind: 'FIX', title: 'Sửa nút', body: 'Nút đã bấm được.' });
    assert.equal(parseSiteUpdate({ kind: 'PROMO', title: 'Tiêu đề', body: 'Nội dung đủ dài' }), null);
    assert.equal(parseSiteUpdate({ kind: 'NEW', title: 'abc', body: 'Nội dung đủ dài' }), null);
    assert.equal(parseSiteUpdate({ kind: 'NEW', title: 'x'.repeat(UPDATE_TITLE_MAX + 1), body: 'Nội dung đủ dài' }), null);
    assert.equal(parseSiteUpdate({ kind: 'NEW', title: 'Tiêu đề', body: 'x'.repeat(UPDATE_BODY_MAX + 1) }), null);
});

test('news for the sender: only what happened after they last looked', () => {
    assert.equal(isUnread({ changedAt: null, seenAt: null }), false);
    assert.equal(isUnread({ changedAt: '2026-12-21T10:00:00Z', seenAt: null }), true);
    assert.equal(isUnread({ changedAt: '2026-12-21T10:00:00Z', seenAt: '2026-12-21T11:00:00Z' }), false);
    assert.equal(isUnread({ changedAt: '2026-12-21T12:00:00Z', seenAt: '2026-12-21T11:00:00Z' }), true);
});

test('rules match the migration', () => {
    assert.ok(MIGRATION.includes(`CHECK ("status" IN (${FEEDBACK_STATUSES.map((s) => `'${s}'`).join(', ')}))`));
    assert.ok(MIGRATION.includes(`CHECK ("kind" IN (${SITE_UPDATE_KINDS.map((s) => `'${s}'`).join(', ')}))`));
    assert.ok(MIGRATION.includes(`BETWEEN 2 AND ${REPLY_MAX}`));
    assert.ok(MIGRATION.includes(`BETWEEN 4 AND ${UPDATE_TITLE_MAX}`));
    assert.ok(MIGRATION.includes(`BETWEEN 10 AND ${UPDATE_BODY_MAX}`));
    assert.ok(MIGRATION.includes('ALTER TABLE "SiteUpdate" ENABLE ROW LEVEL SECURITY'));
});

test('a player only ever sees their own Góp ý, and never who answered (A7)', () => {
    const server = read('src/lib/feedback/server.ts');
    assert.match(server, /findMany\(\{\s*where: \{ userId \}/);
    assert.ok(!/author|email|name:/.test(server.slice(server.indexOf('export async function myFeedback'), server.indexOf('export async function unreadCount'))));
    const route = read('src/app/api/feedback/mine/route.ts');
    assert.ok(route.includes('getUserId()'));
    assert.ok(!route.includes('searchParams.get(\'user'), 'the user comes from the session, never the query');
    // The public page shows no sender and no author.
    const page = read('src/app/[lang]/feedback/updates/page.tsx');
    assert.ok(!/author|userId|email/.test(page));
    // The admin list says only whether the sender can read a reply.
    const admin = read('src/app/api/admin/feedback/route.ts');
    assert.ok(admin.includes('signedIn: userId !== null'));
    assert.ok(!/email: true|user: \{/.test(admin));
});

test('one way, not a chat: the player cannot write in the reply', () => {
    const mine = read('src/app/[lang]/feedback/my-feedback.tsx');
    assert.ok(!/<textarea|<input/.test(mine));
    assert.ok(!read('src/app/api/feedback/mine/route.ts').includes('reply'));
});

test('every new line exists in all 12 languages and Chip keeps its name', () => {
    const keys = ['mine_title', 'mine_guest', 'teamReply', 'st_PLANNED', 'updatesLink', 'upd_from', 'adm_reply', 'adm_upd_title'] as const;
    for (const lang of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const c = feedbackCopy(lang);
        for (const k of keys) assert.ok(c[k] && c[k].length > 1, `${lang}.${k}`);
        assert.ok(c.upd_from.includes('{n}'), `${lang}.upd_from`);
    }
    assert.notEqual(feedbackCopy('vi').privacy, feedbackCopy('en').privacy);
    assert.ok(!feedbackCopy('vi').privacy.includes('không trả lời'), 'the page no longer says we never reply');
});

test('the avatar dot asks our own server, at most every few minutes', () => {
    const signal = read('src/lib/feedback/unread-signal.ts');
    assert.ok(signal.includes("fetch('/api/feedback/mine?count=1'"));
    assert.ok(/TTL_MS = \d+ \* 60_000/.test(signal));
    assert.ok(!/https?:\/\//.test(signal));
});
