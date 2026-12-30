/**
 * Reads and writes of the guide videos players send (doc 159). Only the API routes, the game page and the nightly
 * job reach them. The database checks age, the limits and the review again (migration 20270308090000_guide_videos).
 */
import { isMinor } from '@/src/lib/player/age';
import { prisma } from '@/src/lib/prisma';
import {
    DROP_AFTER_DAYS, PER_GAME,
    type AdminGuide, type GuideInput, type GuideStatus, type MyGuides, type PublicGuide, type ReportReason, type Topic, type VideoVerdict,
} from './rules';

type Ask = (ids: readonly string[]) => Promise<Map<string, VideoVerdict>>;
const SENDER = { birthYear: true } as const;
const adult = (u: { birthYear: number | null } | null) => u?.birthYear != null && !isMinor(u.birthYear);
const ROW = { id: true, videoId: true, topic: true } as const;
const view = (r: { id: bigint; videoId: string | null; topic: string }): PublicGuide => ({ id: r.id.toString(), videoId: r.videoId ?? '', topic: r.topic as Topic });

/** The database's own refusals, by the word after the dot. */
const refusal = <T extends string>(error: unknown, table: string, words: readonly T[]): T | null => {
    const text = error instanceof Error ? error.message : '';
    return words.find((w) => text.includes(`${table}.${w}`)) ?? null;
};

/** Approved ones, the first approved first. A banned account's, and one since known to be under 18, are left out. */
export async function publicGuides(slug: string): Promise<PublicGuide[]> {
    const rows = await prisma.guideVideo.findMany({
        where: { gameSlug: slug, status: 'APPROVED', user: { isBanned: false } },
        orderBy: [{ reviewedAt: 'asc' }, { id: 'asc' }],
        take: PER_GAME,
        select: { ...ROW, user: { select: SENDER } },
    });
    return rows.filter((r) => adult(r.user)).map(view);
}

/** What this account sent for one game, and whether it may send. */
export async function myGuides(userId: string, slug: string): Promise<MyGuides> {
    const [user, rows] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: SENDER }),
        prisma.guideVideo.findMany({
            where: { gameSlug: slug, userId, status: { not: 'WITHDRAWN' } },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: 10,
            select: { ...ROW, status: true },
        }),
    ]);
    return { canSend: adult(user), items: rows.map((r) => ({ ...view(r), status: r.status as GuideStatus })) };
}

export type AddError = 'age' | 'rate' | 'duplicate' | Exclude<VideoVerdict, 'ok'>;

/** Store one link, waiting for review. Age first, then a repeat, then YouTube: a refused sender costs no question to YouTube. */
export async function addGuide(userId: string, input: GuideInput, ask: Ask): Promise<{ ok: true } | { ok: false; error: AddError }> {
    if (!adult(await prisma.user.findUnique({ where: { id: userId }, select: SENDER }))) return { ok: false, error: 'age' };
    if (await prisma.guideVideo.findFirst({ where: { gameSlug: input.slug, videoId: input.videoId }, select: { id: true } })) return { ok: false, error: 'duplicate' };
    const verdict = (await ask([input.videoId])).get(input.videoId) ?? 'gone';
    if (verdict !== 'ok') return { ok: false, error: verdict };
    try {
        await prisma.guideVideo.create({ data: { gameSlug: input.slug, userId, videoId: input.videoId, topic: input.topic }, select: { id: true } });
        return { ok: true };
    } catch (error) {
        if ((error as { code?: string } | null)?.code === 'P2002') return { ok: false, error: 'duplicate' };
        const hit = refusal(error, 'guide_video', ['age', 'rate'] as const);
        if (!hit) throw error;
        return { ok: false, error: hit };
    }
}

/** The sender takes it back: the video id is erased at once. False when it is not theirs. */
export async function withdrawGuide(userId: string, id: string): Promise<boolean> {
    return (await prisma.guideVideo.updateMany({ where: { id: BigInt(id), userId, status: { not: 'WITHDRAWN' } }, data: { status: 'WITHDRAWN' } })).count > 0;
}

/** Report a video someone else sent: it is hidden at once until an admin looks. A second report by the same account changes nothing. */
export async function reportGuide(userId: string, id: string, reason: ReportReason): Promise<'ok' | 'unknown' | 'rate'> {
    try {
        await prisma.$executeRaw`
            INSERT INTO "GuideVideoReport" ("guideId", "reporterId", "reason") VALUES (${BigInt(id)}, ${userId}::uuid, ${reason})
            ON CONFLICT DO NOTHING`;
        return 'ok';
    } catch (error) {
        const hit = refusal(error, 'guide_video_report', ['unknown', 'rate'] as const);
        if (!hit) throw error;
        return hit;
    }
}

/** For admins. The queue: oldest first; the others: newest first. Never the account, email or age. */
export async function adminGuides(status: GuideStatus): Promise<{ items: AdminGuide[]; pending: number }> {
    const order = status === 'PENDING' ? 'asc' : 'desc';
    const [rows, pending] = await Promise.all([
        prisma.guideVideo.findMany({
            where: { status },
            orderBy: [{ createdAt: order }, { id: order }],
            take: 100,
            select: { ...ROW, gameSlug: true, status: true, createdAt: true, reports: { where: { handledAt: null }, select: { reason: true } } },
        }),
        prisma.guideVideo.count({ where: { status: 'PENDING' } }),
    ]);
    return {
        pending,
        items: rows.map((r) => ({ ...view(r), slug: r.gameSlug, status: r.status as GuideStatus, createdAt: r.createdAt.toISOString(), reports: r.reports.map((x) => x.reason as ReportReason) })),
    };
}

export type ReviewError = 'missing' | 'full' | Exclude<VideoVerdict, 'ok'>;

/** Approve or refuse. YouTube is asked again before every yes: the video may have changed since it was sent. */
export async function reviewGuide(adminId: string, id: string, status: 'APPROVED' | 'REJECTED', ask: Ask): Promise<{ ok: true } | { ok: false; error: ReviewError }> {
    const where = { id: BigInt(id), status: { not: 'WITHDRAWN' } };
    const row = await prisma.guideVideo.findFirst({ where, select: { videoId: true } });
    if (!row?.videoId) return { ok: false, error: 'missing' };
    if (status === 'APPROVED') {
        const verdict = (await ask([row.videoId])).get(row.videoId) ?? 'gone';
        if (verdict !== 'ok') return { ok: false, error: verdict };
    }
    try {
        const { count } = await prisma.guideVideo.updateMany({ where, data: { status, reviewedById: adminId } });
        return count ? { ok: true } : { ok: false, error: 'missing' };
    } catch (error) {
        if (!refusal(error, 'guide_video', ['full'] as const)) throw error;
        return { ok: false, error: 'full' };
    }
}

/** The nightly job: a shown video that YouTube no longer clears goes back to the queue. Returns how many. */
export async function recheckGuides(ask: Ask): Promise<number> {
    const rows = await prisma.guideVideo.findMany({ where: { status: 'APPROVED' }, select: { id: true, videoId: true } });
    if (!rows.length) return 0;
    const verdicts = await ask([...new Set(rows.map((r) => r.videoId ?? ''))]);
    const bad = rows.filter((r) => verdicts.get(r.videoId ?? '') !== 'ok').map((r) => r.id);
    return bad.length ? (await prisma.guideVideo.updateMany({ where: { id: { in: bad }, status: 'APPROVED' }, data: { status: 'PENDING' } })).count : 0;
}

/** The nightly job: refused and withdrawn links are deleted after DROP_AFTER_DAYS. Returns how many. */
export async function purgeDroppedGuides(): Promise<number> {
    const before = new Date(Date.now() - DROP_AFTER_DAYS * 86_400_000);
    return (await prisma.guideVideo.deleteMany({ where: { status: { in: ['REJECTED', 'WITHDRAWN'] }, createdAt: { lte: before } } })).count;
}
