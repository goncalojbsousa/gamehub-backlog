import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { reviewSchema, reviewTransition, type SubmissionStatus } from '@/src/lib/studio/rules';
import { clientIp } from '@/src/lib/studio/server';

/** PATCH /api/admin/studio/submissions/{id} {action, note} — take into QA, ask for changes, reject or approve. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;

    const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const { action, note } = parsed.data;

    const row = await prisma.gameSubmission.findUnique({ where: { id }, select: { status: true, title: true } }).catch(() => null);
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const from = row.status as SubmissionStatus;
    const next = reviewTransition(from, action, note);
    if (!next.ok) return NextResponse.json({ error: next.error }, { status: next.error === 'bad_state' ? 409 : 400 });

    const now = new Date();
    const done = await prisma.gameSubmission.updateMany({
        where: { id, status: from },
        data: {
            status: next.to,
            reviewedById: admin.id,
            updatedAt: now,
            ...(action === 'take' ? {} : { reviewedAt: now, reviewerNote: note?.trim() || null }),
            ...(action === 'reject' ? { rejectedCount: { increment: 1 } } : {}),
        },
    });
    if (done.count !== 1) return NextResponse.json({ error: 'bad_state' }, { status: 409 });

    await logAdminAction({
        action: 'STUDIO_SUBMISSION_REVIEW',
        adminId: admin.id,
        adminEmail: admin.email,
        targetId: id,
        targetType: 'GAME_SUBMISSION',
        details: JSON.stringify({ title: row.title, from, to: next.to, note: note?.trim() || null }),
        ipAddress: clientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return NextResponse.json({ ok: true, status: next.to });
}
