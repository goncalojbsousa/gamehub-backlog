import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { prisma } from '@/src/lib/prisma';
import { translations } from '@/src/constants/translations';
import { isLocaleCode, defaultLocale } from '@/src/constants/locales';
import { vnDay } from '@/src/lib/player/ids';
import { isMinor } from '@/src/lib/player/age';
import { ensureDailyChallenge } from '@/src/lib/daily/server';
import { findGame } from '@/src/lib/catalog/studio';
import { MAX_FAILURES, isGone, mayRemind, secondsToQuiet } from '@/src/lib/push/rules';
import { PUSH_TTL_S, sendPush, vapid } from '@/src/lib/push/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const BATCH = 25;
const LIMIT = 5000;

interface Due {
    id: string;
    endpoint: string;
    p256dh: string;
    auth: string;
    locale: string;
    birthYear: number | null;
}

/**
 * GET /api/cron/daily-push — Vercel Cron, 12:00 UTC = 19:00 Vietnam time.
 * Reminds players who turned reminders on and have not finished today's
 * challenge. One per device per day; gone subscriptions are deleted.
 * Without CRON_SECRET or the VAPID keys it does nothing.
 */
export async function GET(request: Request) {
    const secret = process.env.CRON_SECRET;
    if (!secret || !authorized(request.headers.get('authorization'), `Bearer ${secret}`)) {
        return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
    const config = vapid();
    if (!config) return NextResponse.json({ ok: true, skipped: 'vapid_not_configured' });

    const started = Date.now();
    const today = vnDay();
    const challenge = await ensureDailyChallenge(today);
    if (!challenge) return NextResponse.json({ ok: true, skipped: 'no_challenge' });
    const game = await findGame(challenge.gameSlug);

    // The effective player is the account a guest was merged into, if any.
    const due = await prisma.$queryRaw<Due[]>`
        SELECT s."id", s."endpoint", s."p256dh", s."auth", s."locale", u."birthYear"
          FROM "PushSubscription" s
          JOIN "Player" p ON p."id" = s."playerId"
          JOIN "Player" e ON e."id" = coalesce(p."mergedIntoId", p."id")
          LEFT JOIN "User" u ON u."id" = e."userId"
         WHERE s."daily"
           AND (s."lastSentOn" IS NULL OR s."lastSentOn" < ${today}::date)
           AND NOT EXISTS (
               SELECT 1 FROM "PlayerDay" d
                WHERE d."playerId" = e."id" AND d."day" = ${today}::date AND d."challengeDoneAt" IS NOT NULL)
         ORDER BY s."createdAt"
         LIMIT ${LIMIT}`;

    const now = new Date();
    let sent = 0;
    let gone = 0;
    let failed = 0;
    let held = 0;
    for (let i = 0; i < due.length; i += BATCH) {
        if (Date.now() - started > 50_000) break; // the next run picks up the rest tomorrow
        await Promise.all(
            due.slice(i, i + BATCH).map(async (s) => {
                if (!mayRemind(isMinor(s.birthYear), now)) {
                    held++;
                    return;
                }
                const t = translations[isLocaleCode(s.locale) ? s.locale : defaultLocale];
                const status = await sendPush(config, s, {
                    title: t['push.dailyTitle'],
                    body: game ? t['push.dailyBody'].replace('{game}', game.title) : t['push.dailyBodyNoGame'],
                    url: '/daily',
                    tag: `daily-${today}`,
                }, isMinor(s.birthYear) ? Math.min(PUSH_TTL_S, secondsToQuiet()) : PUSH_TTL_S);
                if (status >= 200 && status < 300) {
                    sent++;
                    await prisma.pushSubscription.update({ where: { id: s.id }, data: { lastSentOn: new Date(`${today}T00:00:00Z`), failures: 0 } });
                } else if (isGone(status)) {
                    gone++;
                    await prisma.pushSubscription.deleteMany({ where: { id: s.id } });
                } else {
                    failed++;
                    const row = await prisma.pushSubscription.update({ where: { id: s.id }, data: { failures: { increment: 1 } }, select: { failures: true } });
                    if (row.failures >= MAX_FAILURES) await prisma.pushSubscription.deleteMany({ where: { id: s.id } });
                }
            }),
        );
    }
    const result = { ok: true, due: due.length, sent, gone, failed, held, ms: Date.now() - started };
    console.info('[cron/daily-push]', result);
    return NextResponse.json(result);
}

function authorized(given: string | null, expected: string): boolean {
    if (!given) return false;
    const a = Buffer.from(given);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}
