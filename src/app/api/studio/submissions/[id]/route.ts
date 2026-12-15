import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { canResubmit, failedGates, parseQaGates, resubmitSchema, type SubmissionStatus } from '@/src/lib/studio/rules';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';

/** GET /api/studio/submissions/{id} — the fields of one submission, to fill the resubmit form. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const row = await prisma.gameSubmission.findUnique({ where: { id } }).catch(() => null);
    if (!row || !(await studioRole(user.id, row.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const status = row.status as SubmissionStatus;
    return NextResponse.json({
        id: row.id,
        studioId: row.studioId,
        title: row.title,
        playUrl: row.playUrl,
        imageUrl: row.imageUrl ?? '',
        category: row.category,
        description: row.description,
        ageRating: row.ageRating,
        primarySkill: row.primarySkill,
        orientation: row.orientation,
        usesSdk: row.usesSdk,
        status,
        reviewerNote: status === 'CHANGES' || status === 'REJECTED' ? row.reviewerNote : null,
        failedGates: status === 'CHANGES' || status === 'REJECTED' ? failedGates(parseQaGates(row.qaGates)) : [],
        canResubmit: canResubmit(status, row.rejectedCount),
    });
}

/** PUT /api/studio/submissions/{id} — send again after CHANGES (any time) or REJECTED (once). */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;

    const parsed = resubmitSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input', fields: parsed.error.issues.map((i) => String(i.path[0])) }, { status: 400 });

    const row = await prisma.gameSubmission.findUnique({ where: { id }, select: { studioId: true, status: true, rejectedCount: true } }).catch(() => null);
    if (!row || !(await studioRole(user.id, row.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (!canResubmit(row.status as SubmissionStatus, row.rejectedCount)) return NextResponse.json({ error: 'locked' }, { status: 409 });

    // Guard on the status read above, so a review landing in between wins.
    const done = await prisma.gameSubmission.updateMany({
        where: { id, status: row.status },
        data: {
            ...parsed.data,
            status: 'SUBMITTED',
            // E3: a new version is checked again from scratch.
            qaGates: {},
            submittedById: user.id,
            resubmitCount: { increment: 1 },
            submittedAt: new Date(),
            updatedAt: new Date(),
        },
    });
    if (done.count !== 1) return NextResponse.json({ error: 'locked' }, { status: 409 });
    return NextResponse.json({ ok: true });
}
