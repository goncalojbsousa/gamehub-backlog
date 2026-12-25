/**
 * P0 · The "Phản hồi" thread of a submission: QA and the studio write to each
 * other, QA's verdicts land here with their G9K-n rule numbers, and each new
 * version the studio sends is marked. Server only; callers check who asks.
 */
import { prisma } from '@/src/lib/prisma';
import { cleanRuleCodes } from './game-rules';
import { MAX_MESSAGES_PER_DAY, type MessageKind, type MessageSide, type SubmissionMessageView } from './rules';

const MAX_SHOWN = 200;

export async function threadOf(submissionId: string, viewer: { side: MessageSide; userId: string }): Promise<SubmissionMessageView[]> {
    const rows = await prisma.submissionMessage.findMany({ where: { submissionId }, orderBy: { createdAt: 'asc' }, take: MAX_SHOWN });
    // The team sees who wrote; the studio sees its own members' names and "Game9K" for the team.
    const ids = [...new Set(rows.map((r) => r.authorId).filter((x): x is string => Boolean(x)))];
    const users = ids.length ? await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, username: true, name: true } }) : [];
    const name = new Map(users.map((u) => [u.id, safeName(u.username || u.name || '')]));
    return rows.map((r) => ({
        id: r.id,
        side: r.side as MessageSide,
        kind: r.kind as MessageKind,
        body: r.body,
        ruleCodes: cleanRuleCodes(r.ruleCodes),
        createdAt: r.createdAt.toISOString(),
        author: r.side === 'TEAM' && viewer.side === 'STUDIO' ? null : r.authorId ? name.get(r.authorId) || null : null,
        mine: r.authorId === viewer.userId,
    }));
}

/** An email is never shown as a name. */
const safeName = (n: string) => (n.includes('@') ? '' : n.slice(0, 60));

export type PostResult = { ok: true; id: string } | { ok: false; error: 'busy' };

/** A plain message from one side; at most MAX_MESSAGES_PER_DAY per side and submission in 24 hours. */
export async function postMessage(submissionId: string, side: MessageSide, authorId: string, body: string, now: Date = new Date()): Promise<PostResult> {
    const since = new Date(now.getTime() - 86_400_000);
    // Count and write under one lock per thread and side, so parallel sends cannot pass the cap.
    // Only notes count: a QA verdict or a resubmission never eats into the 20 messages a day.
    return prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${'submission-message:' + submissionId + ':' + side}, 0))`;
        const recent = await tx.submissionMessage.count({ where: { submissionId, side, kind: 'NOTE', createdAt: { gte: since } } });
        if (recent >= MAX_MESSAGES_PER_DAY) return { ok: false, error: 'busy' } as const;
        const row = await tx.submissionMessage.create({ data: { submissionId, authorId, side, kind: 'NOTE', body }, select: { id: true } });
        return { ok: true, id: row.id } as const;
    });
}

export async function messageCounts(ids: string[]): Promise<Map<string, number>> {
    if (!ids.length) return new Map();
    const rows = await prisma.submissionMessage.groupBy({ by: ['submissionId'], where: { submissionId: { in: ids } }, _count: { _all: true } });
    return new Map(rows.map((r) => [r.submissionId, r._count._all]));
}
