/**
 * G7 · The real QA queue behind each "expected result" date
 * (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md). Only counts across studios
 * are used: a studio never learns whose games are ahead. Server only.
 */
import { prisma } from '@/src/lib/prisma';
import { PACE_WINDOW_MS, qaEta, qaPace, queueAhead, type QaEta } from './qa-eta';

/** The queue is small (5 waiting games per studio); this bounds a bad day. */
const QUEUE_LIMIT = 2000;

/** Expected result for each of these waiting submissions; others are left out. */
export async function waitingEtas(items: { id: string; submittedAt: Date }[], now: Date = new Date()): Promise<Map<string, QaEta>> {
    if (!items.length) return new Map();
    const [queue, closed] = await Promise.all([
        prisma.gameSubmission.findMany({
            where: { status: { in: ['SUBMITTED', 'IN_QA'] } },
            select: { id: true, status: true, submittedAt: true },
            orderBy: { submittedAt: 'asc' },
            take: QUEUE_LIMIT,
        }),
        prisma.gameSubmission.count({ where: { status: { in: ['APPROVED', 'CHANGES', 'REJECTED'] }, reviewedAt: { gte: new Date(now.getTime() - PACE_WINDOW_MS) } } }),
    ]);
    const ahead = queueAhead(queue);
    const perDay = qaPace(closed);
    const out = new Map<string, QaEta>();
    for (const it of items) {
        const n = ahead.get(it.id);
        if (n !== undefined) out.set(it.id, qaEta({ submittedAt: it.submittedAt, ahead: n, perDay, now }));
    }
    return out;
}
