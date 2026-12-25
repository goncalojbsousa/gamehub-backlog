/**
 * G2 · The studio's inbox, and the push and email that say "there is an update"
 * (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md). Notices are written by
 * database triggers (migration 20270120110000) whatever path changed the row;
 * this file reads them for one member, marks them read, and hands out the push
 * and email once per notice. Server only; callers check who asks.
 */
import { prisma } from '@/src/lib/prisma';
import { translations, type TranslationKey } from '@/src/constants/translations';
import { defaultLocale, isLocaleCode } from '@/src/constants/locales';
import { SITE_URL } from '@/src/lib/site';
import { isGone, MAX_FAILURES } from '@/src/lib/push/rules';
import { sendPush, vapid } from '@/src/lib/push/server';
import { mailReady, sendMail } from '@/src/lib/mail';
import { EMAIL_CONSENT_VERSION, MAIL_GAP_MS, NOTICES_SHOWN, mayMail, noticeHref, type NoticeKind, type StudioNoticeView, type StudioNotifyView } from './notify-rules';

/** The member's latest notices, in every studio they belong to, and how many are unread. */
export async function noticesOf(userId: string): Promise<{ notices: StudioNoticeView[]; unread: number }> {
    const [rows, unread] = await Promise.all([
        prisma.studioNotice.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: NOTICES_SHOWN,
            select: {
                id: true,
                studioId: true,
                kind: true,
                status: true,
                submissionId: true,
                gameSlug: true,
                createdAt: true,
                readAt: true,
                member: { select: { studio: { select: { name: true } } } },
                submission: { select: { title: true } },
            },
        }),
        prisma.studioNotice.count({ where: { userId, readAt: null } }),
    ]);
    const slugs = [...new Set(rows.filter((r) => !r.submission && r.gameSlug).map((r) => r.gameSlug as string))];
    const games = slugs.length ? await prisma.catalogGame.findMany({ where: { slug: { in: slugs } }, select: { slug: true, title: true } }) : [];
    const title = new Map(games.map((g) => [g.slug, g.title]));
    return {
        unread,
        notices: rows.map((r) => {
            const kind = r.kind as NoticeKind;
            return {
                id: r.id,
                studioId: r.studioId,
                studioName: r.member.studio.name,
                kind,
                status: r.status,
                title: r.submission?.title ?? (r.gameSlug ? title.get(r.gameSlug) ?? '' : ''),
                href: noticeHref({ kind, studioId: r.studioId, submissionId: r.submissionId, gameSlug: r.gameSlug }),
                createdAt: r.createdAt.toISOString(),
                read: r.readAt !== null,
            };
        }),
    };
}

/** Marks the member's own notices read; another member's ids are ignored. */
export async function markRead(userId: string, ids?: string[]): Promise<number> {
    const r = await prisma.studioNotice.updateMany({ where: { userId, readAt: null, ...(ids ? { id: { in: ids } } : {}) }, data: { readAt: new Date() } });
    return r.count;
}

/** Email settings of the member's active studios. The address is the studio's own, shown to its members only. */
export async function notifySettingsOf(userId: string): Promise<StudioNotifyView[]> {
    const rows = await prisma.studioMember.findMany({
        where: { userId, studio: { status: 'ACTIVE' } },
        orderBy: { joinedAt: 'asc' },
        select: { role: true, studio: { select: { id: true, name: true, contactEmail: true, notifySetting: { select: { emailOn: true, consentVersion: true } } } } },
    });
    const ready = mailReady();
    return rows.map(({ role, studio }) => ({
        studioId: studio.id,
        studioName: studio.name,
        contactEmail: studio.contactEmail,
        owner: role === 'OWNER',
        // An older consent sentence does not count: the owner agrees to the current one.
        emailOn: Boolean(studio.notifySetting?.emailOn && studio.notifySetting.consentVersion === EMAIL_CONSENT_VERSION),
        mailReady: ready,
    }));
}

/** The owner turns the studio's email on (consent recorded) or off. */
export async function setStudioEmail(studioId: string, userId: string, on: boolean, locale: string): Promise<void> {
    const now = new Date();
    const data = on
        ? { emailOn: true, consentAt: now, consentById: userId, consentVersion: EMAIL_CONSENT_VERSION, locale: isLocaleCode(locale) ? locale : defaultLocale, updatedAt: now }
        : { emailOn: false, updatedAt: now };
    await prisma.studioNotifySetting.upsert({ where: { studioId }, create: { studioId, ...data }, update: data });
}

/** Studios with notices whose push and email were not handed out yet. */
const DISPATCH_STUDIOS = 20;
const PUSH_TARGETS = 50;

interface Device {
    id: string;
    endpoint: string;
    p256dh: string;
    auth: string;
    locale: string;
    daily: boolean;
    failures: number;
}

/**
 * Hands out push and email for every notice not sent yet. Each notice is
 * claimed once (sentAt), so two runs never send twice. Called after the
 * request that changed something (next/server `after`); never throws.
 */
export async function dispatchStudioNotices(now: Date = new Date()): Promise<{ studios: number; pushed: number; mailed: number }> {
    let pushed = 0;
    let mailed = 0;
    try {
        const pending = await prisma.studioNotice.findMany({ where: { sentAt: null }, distinct: ['studioId'], select: { studioId: true }, take: DISPATCH_STUDIOS });
        for (const { studioId } of pending) {
            const claimed = await prisma.$queryRaw<{ userId: string }[]>`
                UPDATE "StudioNotice" SET "sentAt" = ${now}
                 WHERE "studioId" = ${studioId}::uuid AND "sentAt" IS NULL
                RETURNING "userId"`;
            if (!claimed.length) continue;
            const users = [...new Set(claimed.map((c) => c.userId))];
            pushed += await pushTo(studioId, users);
            if (await mailStudio(studioId, now)) mailed++;
        }
        return { studios: pending.length, pushed, mailed };
    } catch (error) {
        console.error('[studio-notify] dispatch failed', error instanceof Error ? error.message : error);
        return { studios: 0, pushed, mailed };
    }
}

/** "Có cập nhật" on the devices where these members turned studio updates on. */
async function pushTo(studioId: string, users: string[]): Promise<number> {
    const config = vapid();
    if (!config || !users.length) return 0;
    // The device's player, or the account it was merged into, must be one of these members.
    const devices = await prisma.$queryRaw<Device[]>`
        SELECT s."id", s."endpoint", s."p256dh", s."auth", s."locale", s."daily", s."failures"
          FROM "PushSubscription" s
          JOIN "Player" p ON p."id" = s."playerId"
          JOIN "Player" e ON e."id" = coalesce(p."mergedIntoId", p."id")
          JOIN "StudioMember" m ON m."userId" = e."userId" AND m."studioId" = ${studioId}::uuid
         WHERE s."studio" AND e."userId" = ANY(${users}::uuid[])
         LIMIT ${PUSH_TARGETS}`;
    let sent = 0;
    await Promise.all(
        devices.map(async (d) => {
            const t = translations[isLocaleCode(d.locale) ? d.locale : defaultLocale];
            const status = await sendPush(config, d, { title: t['studio.notice.pushTitle'], body: t['studio.notice.pushBody'], url: '/studio#notices', tag: 'studio-update' });
            if (status >= 200 && status < 300) {
                sent++;
                if (d.failures) await prisma.pushSubscription.update({ where: { id: d.id }, data: { failures: 0 } }).catch(() => undefined);
            } else if (isGone(status) || d.failures + 1 >= MAX_FAILURES) {
                // The browser dropped it: keep the daily reminder row if there is one, else remove the device.
                if (d.daily) await prisma.pushSubscription.update({ where: { id: d.id }, data: { studio: false } }).catch(() => undefined);
                else await prisma.pushSubscription.delete({ where: { id: d.id } }).catch(() => undefined);
            } else {
                await prisma.pushSubscription.update({ where: { id: d.id }, data: { failures: { increment: 1 } } }).catch(() => undefined);
            }
        }),
    );
    return sent;
}

/** One email to the studio's contact address, at most once an hour, only if the owner turned it on. */
async function mailStudio(studioId: string, now: Date): Promise<boolean> {
    if (!mailReady()) return false;
    const setting = await prisma.studioNotifySetting.findUnique({
        where: { studioId },
        select: { emailOn: true, consentVersion: true, locale: true, lastMailedAt: true, studio: { select: { name: true, contactEmail: true, status: true } } },
    });
    if (!setting?.emailOn || setting.consentVersion !== EMAIL_CONSENT_VERSION || setting.studio.status !== 'ACTIVE' || !mayMail(setting.lastMailedAt, now)) return false;
    // Claim the hour first, so two runs do not both send.
    const claimed = await prisma.studioNotifySetting.updateMany({
        where: { studioId, emailOn: true, OR: [{ lastMailedAt: null }, { lastMailedAt: { lte: new Date(now.getTime() - MAIL_GAP_MS) } }] },
        data: { lastMailedAt: now },
    });
    if (claimed.count !== 1) return false;
    const t = translations[isLocaleCode(setting.locale) ? setting.locale : defaultLocale];
    const fill = (key: TranslationKey) => t[key].replace(/\{studio\}/g, setting.studio.name).replace(/\{url\}/g, `${SITE_URL}/studio`);
    return sendMail({ to: setting.studio.contactEmail, subject: fill('studio.notice.mailSubject'), text: fill('studio.notice.mailBody') });
}
