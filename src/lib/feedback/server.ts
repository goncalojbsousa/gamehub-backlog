import 'server-only';
import { prisma } from '@/src/lib/prisma';
import { cachedRead } from '@/src/lib/cachedRead';
import { markIdeasSeen, unreadIdeas, votesByUpdate } from '@/src/lib/game-voice/db';
import { isUnread, type FeedbackKind, type FeedbackStatus, type SiteUpdateKind } from './rules';

/** Tag of the public Bảng tin thay đổi; an admin post or delete revalidates it. */
export const SITE_UPDATES_TAG = 'site-updates';

export type SiteUpdateView = { id: string; kind: SiteUpdateKind; title: string; body: string; createdAt: string; fromFeedback: number };

export type MyFeedback = {
    id: string;
    kind: FeedbackKind;
    message: string;
    status: FeedbackStatus;
    createdAt: string;
    reply: string | null;
    repliedAt: string | null;
    update: { id: string; title: string } | null;
    unread: boolean;
};

/**
 * The Góp ý one account sent, newest first, with the team's reply. Only ever
 * queried by the signed-in sender's own id: nobody sees another player's Góp ý (A7).
 */
export async function myFeedback(userId: string): Promise<MyFeedback[]> {
    const rows = await prisma.feedback.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50,
        select: {
            id: true, kind: true, message: true, status: true, createdAt: true, reply: true, repliedAt: true,
            changedAt: true, seenAt: true, update: { select: { id: true, title: true } },
        },
    });
    return rows.map((r) => ({
        id: r.id.toString(),
        kind: r.kind as FeedbackKind,
        message: r.message,
        status: r.status as FeedbackStatus,
        createdAt: r.createdAt.toISOString(),
        reply: r.reply,
        repliedAt: r.repliedAt?.toISOString() ?? null,
        update: r.update ? { id: r.update.id.toString(), title: r.update.title } : null,
        unread: isUnread(r),
    }));
}

/**
 * The ideas a player tapped "+1" on (doc 95) are an extra here: until its migration is applied, or
 * when its read fails, "Góp ý của tôi" and the Bảng tin work as before.
 */
export const extra = <T>(work: Promise<T>, without: T): Promise<T> =>
    work.catch((error) => {
        console.error('[game-voice] left out of the feedback pages', error);
        return without;
    });

/** How many of this account's Góp ý and "+1" have news it has not opened yet (the dot on the avatar). */
export async function unreadCount(userId: string): Promise<number> {
    const [[row], ideas] = await Promise.all([
        prisma.$queryRaw<{ n: number }[]>`
            SELECT count(*)::int AS n FROM "Feedback"
            WHERE "userId" = ${userId}::uuid AND "changedAt" IS NOT NULL AND ("seenAt" IS NULL OR "changedAt" > "seenAt")`,
        extra(unreadIdeas(userId), 0),
    ]);
    return (row?.n ?? 0) + ideas;
}

/** The sender opened "Góp ý của tôi": the database stamps the time (it cannot be set to the past). */
export async function markSeen(userId: string): Promise<void> {
    await prisma.$executeRaw`
        UPDATE "Feedback" SET "seenAt" = now()
        WHERE "userId" = ${userId}::uuid AND "changedAt" IS NOT NULL AND ("seenAt" IS NULL OR "changedAt" > "seenAt")`;
    await extra(markIdeasSeen(userId), undefined);
}

async function readUpdates(): Promise<SiteUpdateView[]> {
    const [rows, votes] = await Promise.all([
        prisma.siteUpdate.findMany({
            orderBy: { createdAt: 'desc' },
            take: 60,
            select: { id: true, kind: true, title: true, body: true, createdAt: true, _count: { select: { feedbacks: true } } },
        }),
        extra(votesByUpdate(), new Map<string, number>()),
    ]);
    return rows.map((r) => ({
        id: r.id.toString(),
        kind: r.kind as SiteUpdateKind,
        title: r.title,
        body: r.body,
        createdAt: r.createdAt.toISOString(),
        // Written Góp ý and the "+1" of the ideas this post carried out (doc 95).
        fromFeedback: r._count.feedbacks + (votes.get(r.id.toString()) ?? 0),
    }));
}

/** Public, newest first. Only the title, text, date and how many Góp ý led to it: never who sent them. */
export const publicUpdates = cachedRead('site-updates', readUpdates, () => [], ['site-updates-v1'], { revalidate: 300, tags: [SITE_UPDATES_TAG] });

/** For the admin panel: uncached. */
export const allUpdates = readUpdates;
