/**
 * G2 + G7 (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md): the studio inbox,
 * push and email that only say "có cập nhật", the expected QA date, and the
 * devlog players read on the game page.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { addWorkingDays, qaEta, qaPace, queueAhead } from '../../src/lib/studio/qa-eta';
import { devlogProblems, cleanDevlog, DEVLOG_MAX, DEVLOG_NEXT } from '../../src/lib/studio/devlog-rules';
import { EMAIL_CONSENT_VERSION, MAIL_GAP_MS, mayMail, noticeHref, noticeKey, notifySettingSchema, readSchema, NOTICE_KINDS } from '../../src/lib/studio/notify-rules';
import { mailReady, sendMail, setMailTransport } from '../../src/lib/mail';
import { subscribeSchema, unsubscribeSchema } from '../../src/lib/push/rules';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const fnBody = (src: string, name: string) => {
    const at = src.search(new RegExp(`export (async )?function ${name}\\(`));
    assert.ok(at >= 0, `${name} not found`);
    const next = src.indexOf('\nexport ', at + 10);
    return src.slice(at, next < 0 ? undefined : next);
};
const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

// ─── G7 · ngày QA dự kiến ────────────────────────────────────────────────────────

test('working days skip the weekend, in Vietnam time', () => {
    // Fri 18/12/2026 10:00 VN → +1 working day is Mon 21/12.
    const fri = new Date('2026-12-18T03:00:00Z');
    assert.equal(addWorkingDays(fri, 1), '2026-12-21');
    assert.equal(addWorkingDays(fri, 5), '2026-12-25');
    // 23:30 VN on Friday is still Friday; 17:30 UTC Friday is already Saturday in Vietnam.
    assert.equal(addWorkingDays(new Date('2026-12-18T16:30:00Z'), 1), '2026-12-21');
    assert.equal(addWorkingDays(new Date('2026-12-18T17:30:00Z'), 1), '2026-12-21');
    assert.equal(addWorkingDays(fri, 0), '2026-12-18');
});

test('the expected date follows the real queue and QA pace, and says when it is past the commitment', () => {
    const sent = new Date('2026-12-14T03:00:00Z'); // Mon
    const now = new Date('2026-12-15T03:00:00Z'); // Tue
    const first = qaEta({ submittedAt: sent, ahead: 0, perDay: 2, now });
    assert.deepEqual(first, { date: '2026-12-16', deadline: '2026-12-21', late: false, ahead: 0 });
    // 9 games ahead at 2 a day: 5 working days from Tuesday, past Monday's commitment.
    const long = qaEta({ submittedAt: sent, ahead: 9, perDay: 2, now });
    assert.equal(long.date, '2026-12-22');
    assert.equal(long.late, true);
    // A quiet fortnight never makes QA slower than one game a day.
    assert.equal(qaPace(0), 1);
    assert.equal(qaPace(30), 3);
    assert.equal(qaEta({ submittedAt: sent, ahead: 3, perDay: 0, now }).date, '2026-12-21');
});

test('games in QA come first, then the queue by the time they were sent', () => {
    const at = (h: number) => new Date(Date.UTC(2026, 11, 14, h));
    const ahead = queueAhead([
        { id: 'c', status: 'SUBMITTED', submittedAt: at(5) },
        { id: 'q', status: 'IN_QA', submittedAt: at(9) },
        { id: 'a', status: 'SUBMITTED', submittedAt: at(1) },
        { id: 'b', status: 'SUBMITTED', submittedAt: at(3) },
    ]);
    assert.deepEqual(Object.fromEntries(ahead), { q: 0, a: 1, b: 2, c: 3 });
});

test('/studio shows the expected date as an estimate next to the committed one, not "waited n/5"', () => {
    const view = read('src/app/[lang]/studio/studio-view.tsx');
    assert.ok(view.includes('<QaEtaLine eta={g.eta} />'));
    assert.ok(view.includes("t('studio.eta.note'"), 'the estimate is not said to be one');
    const server = read('src/lib/studio/server.ts');
    assert.ok(server.includes('waitingEtas('));
    const queue = read('src/lib/studio/qa-queue.ts');
    // Only counts cross studios: no studio name, title or id of another studio's game.
    assert.ok(!/studio:\s*\{|title:\s*true|studioId:\s*true/.test(queue), 'the queue reads more than counts');
    const vi = read('src/constants/i18n/vi.ts');
    assert.match(vi, /"studio\.eta\.note":\s*\n?\s*"Ước tính/);
});

// ─── G7 · devlog ─────────────────────────────────────────────────────────────────

test('a devlog is short plain text: no links, contacts, ads, gambling or crypto', () => {
    for (const fine of [
        'Thêm 10 màn mới và sửa lỗi nhảy khi chơi trên điện thoại.',
        'Sửa lỗi. Có thêm chế độ hai người chơi.',
        'New: 3 worlds, 40 levels, and a calmer soundtrack. Thanks for 1000 plays!',
        'Bản 1.2.3: nhân vật chạy mượt hơn trên máy yếu.',
    ])
        assert.deepEqual(devlogProblems(fine), [], fine);
    const flagged = (text: string) => devlogProblems(text);
    assert.ok(flagged('Chơi bản đầy đủ ở https://example.com nhé').includes('link'));
    assert.ok(flagged('Bản mới ở mygame.io, vào chơi nhé các bạn').includes('link'));
    assert.ok(flagged('Bản mới ở mygame [dot] com, vào chơi nhé').includes('link'));
    assert.ok(flagged('Góp ý gửi studio@example.com giúp mình').includes('contact'));
    assert.ok(flagged('Liên hệ 0912 345 678 để nhận quà nhé').includes('contact'));
    assert.ok(flagged('Nhắn Zalo cho studio để góp ý nhé').includes('contact'));
    assert.ok(flagged('Giảm giá 50% gói vật phẩm, mua ngay hôm nay!').includes('ads'));
    assert.ok(flagged('Nhớ theo dõi kênh của studio để xem bản mới').includes('ads'));
    assert.ok(flagged('Sự kiện cá cược điểm số tuần này').includes('banned'));
    assert.ok(flagged('Nhận NFT khi qua màn 10').includes('banned'));
    assert.ok(flagged('ngắn').includes('length'));
    assert.ok(flagged('x'.repeat(DEVLOG_MAX + 1)).includes('length'));
    assert.ok(flagged('a1 dòng\nb2 dòng\nc3\nd4\ne5\nf6\ng7').includes('lines'));
    assert.equal(cleanDevlog('  Dòng một  \r\n\r\n\r\n  dòng   hai  '), 'Dòng một\n\ndòng hai');
});

test('devlog review: publish or refuse a waiting note, hide a live one; refusing needs a reason', () => {
    assert.deepEqual(DEVLOG_NEXT.publish, { from: 'PENDING', to: 'PUBLISHED' });
    assert.deepEqual(DEVLOG_NEXT.reject, { from: 'PENDING', to: 'REJECTED' });
    assert.deepEqual(DEVLOG_NEXT.hide, { from: 'PUBLISHED', to: 'HIDDEN' });
    const review = fnBody(read('src/lib/studio/devlog.ts'), 'reviewDevlog');
    assert.ok(review.includes("action === 'reject' && (note ?? '').trim().length < 3"));
    assert.ok(review.includes('where: { id, status: step.from }'), 'review is not conditional on the old status');
});

test('only the game\'s own studio reads and writes its devlog; another studio gets 404', () => {
    const route = read('src/app/api/studio/games/[slug]/devlogs/route.ts');
    assert.ok(route.includes('requireStudioUser()'));
    assert.ok(route.includes('!(await studioRole(user.id, game.studioId))') && route.includes("{ status: 404 }"));
    assert.ok(route.includes('refuseBanned()'));
    const del = read('src/app/api/studio/games/[slug]/devlogs/[devlogId]/route.ts');
    assert.ok(del.includes('studioRole(user.id, game.studioId)'));
    // The delete is scoped to the game and its studio, not just the id.
    assert.ok(fnBody(read('src/lib/studio/devlog.ts'), 'deleteDevlog').includes('where: { id, gameSlug: slug, studioId }'));
    const admin = read('src/app/api/admin/studio/devlogs/[id]/route.ts');
    assert.ok(admin.includes('requireAdmin()') && admin.includes('logAdminAction'));
    assert.ok(read('src/app/api/admin/studio/devlogs/route.ts').includes('requireAdmin()'));
});

test('players see only published notes, as plain text, with nothing about who wrote them', () => {
    const lib = read('src/lib/studio/devlog.ts');
    const pub = lib.slice(lib.indexOf('const readPublic'));
    assert.ok(pub.includes("status: 'PUBLISHED'") && pub.includes('active: true'));
    assert.ok(!/authorId|author:|reviewNote|reviewedBy/.test(pub), 'public notes carry who wrote or reviewed them');
    const view = read('src/components/play/game-devlog.tsx');
    assert.ok(!view.includes("'use client'"), 'the devlog list must stay a server component (no JS on /play/[id])');
    assert.ok(!/dangerouslySetInnerHTML|<a\s|href=/.test(view), 'the devlog renders links or raw HTML');
    const title = read('src/components/play/devlog-title.tsx');
    // Doc 71 added the version label and an own game's note: still only words in the reader's language.
    assert.ok(title.length < 1000, 'the client part is only the heading, the version label and the own game note');
    assert.deepEqual(title.match(/from '[^']+'/g), ["from '@/src/context/languageContext'"], 'the client part pulls in nothing but the language');
    const page = read('src/app/[lang]/play/[id]/page.tsx');
    assert.match(page, /notes=\{[^}]*?<>[\s\S]*?<GameDevlog gameSlug=\{game\.id\} \/>[\s\S]*?<\/>\s*\}/, 'the devlog is not passed under the summary');
    assert.ok(read('src/app/[lang]/play/[id]/play-game-frame.tsx').includes('{notes}'));
});

// ─── G2 · hộp tin, đẩy, email ────────────────────────────────────────────────────

test('a notice links to the exact place it is about', () => {
    const studioId = '00000000-0000-4000-8000-000000000001';
    const sub = '00000000-0000-4000-8000-000000000002';
    assert.equal(noticeHref({ kind: 'SUBMISSION', studioId, submissionId: sub, gameSlug: null }), `/studio#submission-${sub}`);
    assert.equal(noticeHref({ kind: 'MESSAGE', studioId, submissionId: sub, gameSlug: null }), `/studio#submission-${sub}`);
    assert.equal(noticeHref({ kind: 'EXPERT', studioId, submissionId: null, gameSlug: 'st-abcdefgh' }), `/studio#expert-${studioId}`);
    assert.equal(noticeHref({ kind: 'DEVLOG', studioId, submissionId: null, gameSlug: 'st-abcdefgh' }), '/studio/games/st-abcdefgh#devlog');
    const view = read('src/app/[lang]/studio/studio-view.tsx');
    assert.ok(view.includes('id={`submission-${g.id}`}') && view.includes('id={`expert-${s.id}`}'), 'the anchors are missing on /studio');
    assert.ok(read('src/app/[lang]/studio/games/[slug]/game-devlog.tsx').includes('id="devlog"'));
});

test('every notice line and every new string exists in the 12 languages', () => {
    const batch = JSON.parse(read('tools/i18n/batches/studio-notify-devlog.json')) as Record<string, string[]>;
    const lines = [
        ...['IN_QA', 'CHANGES', 'REJECTED', 'APPROVED'].map((status) => noticeKey({ kind: 'SUBMISSION', status })),
        noticeKey({ kind: 'MESSAGE', status: null }),
        ...['CHANGES', 'VERIFIED'].map((status) => noticeKey({ kind: 'EXPERT', status })),
        ...['PUBLISHED', 'REJECTED', 'HIDDEN'].map((status) => noticeKey({ kind: 'DEVLOG', status })),
    ];
    for (const key of [...lines, ...Object.keys(batch)]) {
        for (const code of LOCALES) {
            const src = read(`src/constants/i18n/${code}.ts`);
            assert.ok(src.includes(`"${key}":`), `${key} missing in ${code}`);
        }
    }
    for (const [key, values] of Object.entries(batch)) {
        assert.equal(values.length, 12, key);
        // Placeholders match across languages.
        const marks = (s: string) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join();
        for (const v of values) assert.equal(marks(v), marks(values[0]), `${key}: ${v}`);
    }
    assert.equal(NOTICE_KINDS.length, 4);
});

test('push and email only say "có cập nhật": never a note, a message or a status', () => {
    const batch = JSON.parse(read('tools/i18n/batches/studio-notify-devlog.json')) as Record<string, string[]>;
    for (const key of ['studio.notice.pushTitle', 'studio.notice.pushBody', 'studio.notice.mailSubject', 'studio.notice.mailBody'])
        for (const v of batch[key]) assert.ok(!/\{(title|note|body|status|email)\}/.test(v), `${key} carries content: ${v}`);
    const notify = read('src/lib/studio/notify.ts');
    assert.ok(notify.includes("body: t['studio.notice.pushBody']"));
    assert.ok(notify.includes("url: '/studio#notices'"));
    // The inbox table itself holds no text: kind, status and where to go.
    const sql = read('prisma/migrations/20270120110000_studio_notices_devlog/migration.sql');
    const table = sql.slice(sql.indexOf('CREATE TABLE "StudioNotice"'), sql.indexOf('CREATE INDEX "idx_studio_notice_user"'));
    assert.ok(!/"(body|note|text|reviewerNote)"/.test(table));
});

test('a member reads and marks only their own notices; another studio never sees them', () => {
    const route = read('src/app/api/studio/notices/route.ts');
    assert.ok(route.includes('requireStudioUser()'));
    assert.ok(route.includes('noticesOf(user.id)') && route.includes('notifySettingsOf(user.id)') && route.includes('markRead(user.id, parsed.data.ids)'));
    // Nothing from the request picks whose inbox it is.
    assert.ok(!/searchParams|userId:\s*parsed|studioId:\s*parsed/.test(route));
    const lib = read('src/lib/studio/notify.ts');
    assert.ok(fnBody(lib, 'noticesOf').includes('where: { userId }'));
    assert.ok(fnBody(lib, 'markRead').includes('where: { userId, readAt: null'));
    assert.ok(fnBody(lib, 'notifySettingsOf').includes("where: { userId, studio: { status: 'ACTIVE' } }"));
    assert.deepEqual(readSchema.safeParse({ ids: ['not-a-uuid'] }).success, false);
    assert.deepEqual(readSchema.safeParse({ userId: '00000000-0000-4000-8000-000000000001' }).success, false);
    // The database fans out to the studio's own members only (tools/db-test/studio_notices_devlog.test.sql).
    const sql = read('tools/db-test/studio_notices_devlog.test.sql');
    assert.ok(sql.includes("raise exception 'notice: another studio got a notice'"));
    assert.ok(sql.includes("raise exception 'notice: a former member kept notices'"));
});

test('email is off until the owner ticks the consent sentence; one email an hour at most', () => {
    assert.equal(notifySettingSchema.safeParse({ emailOn: true }).success, false);
    assert.equal(notifySettingSchema.safeParse({ emailOn: true, consent: false }).success, false);
    assert.equal(notifySettingSchema.safeParse({ emailOn: true, consent: true, locale: 'vi' }).success, true);
    assert.equal(notifySettingSchema.safeParse({ emailOn: false }).success, true);
    const route = read('src/app/api/studio/[id]/notify/route.ts');
    assert.ok(route.includes("if (role !== 'OWNER') return NextResponse.json({ error: 'owner' }, { status: 403 })"));
    const lib = read('src/lib/studio/notify.ts');
    assert.ok(lib.includes('consentVersion: EMAIL_CONSENT_VERSION'), 'the consent version is not recorded');
    assert.ok(lib.includes("setting.studio.status !== 'ACTIVE'"));
    assert.equal(EMAIL_CONSENT_VERSION, 1);
    const now = new Date('2026-12-20T10:00:00Z');
    assert.equal(mayMail(null, now), true);
    assert.equal(mayMail(new Date(now.getTime() - MAIL_GAP_MS + 1000), now), false);
    assert.equal(mayMail(new Date(now.getTime() - MAIL_GAP_MS), now), true);
    // The address is the studio's own, shown on /studio to its members only (never on a public page).
    assert.ok(!read('src/components/play/game-devlog.tsx').includes('contactEmail'));
});

test('the mail layer picks no provider and is off without its variables', async () => {
    const src = read('src/lib/mail/index.ts');
    assert.match(src, /const ADAPTERS: Record<string, \(\) => MailTransport \| null> = \{\};/);
    assert.ok(!/api\.resend\.com|amazonaws|postmarkapp|sendgrid|mailgun/i.test(src), 'a provider is wired in');
    const env = { p: process.env.MAIL_PROVIDER, f: process.env.MAIL_FROM };
    process.env.MAIL_PROVIDER = 'resend';
    process.env.MAIL_FROM = 'Game9K <no-reply@game9k.com>';
    assert.equal(mailReady(), false, 'an unknown provider name must not send');
    delete process.env.MAIL_PROVIDER;
    assert.equal(mailReady(), false);
    assert.equal(await sendMail({ to: 'a@example.com', subject: 's', text: 't' }), false);
    const sent: string[] = [];
    setMailTransport(async (m) => {
        sent.push(`${m.from}|${m.to}|${m.subject}`);
        return true;
    }, 'Test <t@example.com>');
    assert.equal(mailReady(), true);
    assert.equal(await sendMail({ to: 'a@example.com', subject: 'Có cập nhật', text: 'x' }), true);
    setMailTransport(async () => {
        throw new Error('down');
    });
    assert.equal(await sendMail({ to: 'a@example.com', subject: 's', text: 't' }), false, 'a failing provider throws through');
    setMailTransport(null);
    assert.deepEqual(sent, ['Test <t@example.com>|a@example.com|Có cập nhật']);
    if (env.p === undefined) delete process.env.MAIL_PROVIDER;
    else process.env.MAIL_PROVIDER = env.p;
    if (env.f === undefined) delete process.env.MAIL_FROM;
    else process.env.MAIL_FROM = env.f;
});

test('push goes only to devices a member turned on for studio updates, once per notice', () => {
    const lib = read('src/lib/studio/notify.ts');
    assert.ok(lib.includes('WHERE "studioId" = ${studioId}::uuid AND "sentAt" IS NULL'), 'notices are not claimed once');
    assert.ok(lib.includes('WHERE s."studio" AND e."userId" = ANY(${users}::uuid[])'));
    assert.ok(lib.includes('JOIN "StudioMember" m ON m."userId" = e."userId" AND m."studioId" = ${studioId}::uuid'), 'a former member could still get a push');
    // Studio updates need an account; the daily reminder keeps working for guests.
    const push = read('src/app/api/push/route.ts');
    assert.ok(push.includes("purpose === 'studio' && writer.kind !== 'account'"));
    assert.equal(subscribeSchema.safeParse({ endpoint: 'https://push.example.com/x', keys: { p256dh: 'abcdefgh', auth: 'abcdefgh' }, purpose: 'studio' }).success, true);
    assert.equal(subscribeSchema.safeParse({ endpoint: 'https://push.example.com/x', keys: { p256dh: 'abcdefgh', auth: 'abcdefgh' }, purpose: 'ads' }).success, false);
    assert.equal(unsubscribeSchema.safeParse({ endpoint: 'https://push.example.com/x', purpose: 'studio' }).success, true);
    // The daily reminder only goes to devices that still want it.
    assert.ok(read('src/app/api/cron/daily-push/route.ts').includes('WHERE s."daily"'));
    assert.ok(read('src/components/daily/push-switch.tsx').includes('devicePurposes('));
});

test('every path that changes what a studio sees hands out push and email after answering', () => {
    for (const p of [
        'src/app/api/admin/studio/submissions/[id]/route.ts',
        'src/app/api/admin/studio/submissions/[id]/messages/route.ts',
        'src/app/api/admin/expert/verifications/[id]/route.ts',
        'src/app/api/admin/studio/devlogs/[id]/route.ts',
    ]) {
        const src = read(p);
        assert.ok(src.includes('after(() => dispatchStudioNotices())'), p);
        assert.ok(/import \{ after, NextResponse \} from 'next\/server'/.test(src), p);
    }
});

test('one migration for the feature: RLS on, no grants, empty search_path', () => {
    const dirs = readdirSync(new URL('../../prisma/migrations/', import.meta.url)).filter((d) => d.startsWith('20270120110000'));
    assert.deepEqual(dirs, ['20270120110000_studio_notices_devlog']);
    const sql = read('prisma/migrations/20270120110000_studio_notices_devlog/migration.sql');
    for (const t of ['StudioNotice', 'StudioNotifySetting', 'GameDevlog']) assert.ok(sql.includes(`ALTER TABLE "${t}"`) && sql.includes('ENABLE ROW LEVEL SECURITY'), t);
    assert.ok(!/\bGRANT\b/.test(sql), 'the migration grants something');
    assert.ok(!/DROP TABLE/i.test(sql));
    const fns = sql.match(/CREATE OR REPLACE FUNCTION [^\n]+/g) ?? [];
    const paths = sql.match(/SET search_path = ''/g) ?? [];
    assert.equal(fns.length, paths.length, 'a function without an empty search_path');
    assert.ok(sql.includes('REVOKE ALL ON "StudioNotice", "StudioNotifySetting", "GameDevlog" FROM anon, authenticated'));
});

test('studio inbox and devlog editor: thumb-sized targets and 16px fields on phones', () => {
    const inbox = read('src/app/[lang]/studio/studio-notices.tsx');
    assert.ok(inbox.includes('min-h-11') && inbox.includes('h-11 w-14'), 'the inbox has small targets');
    assert.ok(!inbox.includes('window.confirm'));
    const editor = read('src/app/[lang]/studio/games/[slug]/game-devlog.tsx');
    assert.ok(editor.includes('${ui.input}'), 'the textarea is not the 16px studio field');
    assert.ok(!editor.includes('window.confirm'), 'removing uses a second tap, not window.confirm (blocked in Zalo/Facebook)');
    assert.ok(read('src/components/admin/devlog-section.tsx').includes('text-base'));
});
