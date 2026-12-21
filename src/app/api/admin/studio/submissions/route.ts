import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { readDeclaration } from '@/src/lib/studio/declaration';
import { SUBMISSION_STATUSES, parseQaGates, workingDaysBetween } from '@/src/lib/studio/rules';
import { messageCounts } from '@/src/lib/studio/messages';

/** GET /api/admin/studio/submissions?status=SUBMITTED — the QA queue, oldest first. */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const param = new URL(request.url).searchParams.get('status') ?? 'SUBMITTED';
    const status = (SUBMISSION_STATUSES as readonly string[]).includes(param) ? param : 'SUBMITTED';
    const done = status === 'APPROVED' || status === 'REJECTED' || status === 'CHANGES' || status === 'WITHDRAWN';

    const [rows, counts] = await Promise.all([
        prisma.gameSubmission.findMany({
            where: { status },
            orderBy: { submittedAt: done ? 'desc' : 'asc' },
            take: 100,
            include: { studio: { select: { name: true, status: true, contactEmail: true } }, declarations: { orderBy: { createdAt: 'desc' }, take: 1 } },
        }),
        prisma.gameSubmission.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const now = new Date();
    const messages = await messageCounts(rows.map((r) => r.id));
    return NextResponse.json({
        counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
        rows: rows.map((r) => ({
            id: r.id,
            studioName: r.studio.name,
            studioEmail: r.studio.contactEmail,
            declaration: r.declarations[0] ? { ...readDeclaration(r.declarations[0].declaration), signedAt: r.declarations[0].createdAt.toISOString() } : null,
            studioActive: r.studio.status === 'ACTIVE',
            title: r.title,
            playUrl: r.playUrl,
            imageUrl: r.imageUrl,
            gameSlug: r.gameSlug,
            qaGates: parseQaGates(r.qaGates),
            category: r.category,
            description: r.description,
            ageRating: r.ageRating,
            primarySkill: r.primarySkill,
            orientation: r.orientation,
            stage: r.stage,
            usesSdk: r.usesSdk,
            status: r.status,
            reviewerNote: r.reviewerNote,
            ruleCodes: r.ruleCodes,
            messages: messages.get(r.id) ?? 0,
            resubmitCount: r.resubmitCount,
            rejectedCount: r.rejectedCount,
            submittedAt: r.submittedAt.toISOString(),
            waitingDays: done ? 0 : workingDaysBetween(r.submittedAt, now),
        })),
    });
}
