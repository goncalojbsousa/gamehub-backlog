import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { CATALOG_TAG } from '@/src/lib/catalog/shared';
import { canWithdraw, type SubmissionStatus } from '@/src/lib/studio/rules';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/studio/submissions/{id}/withdraw — the studio's owner takes a game back; a live one leaves the arcade at once. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const row = await prisma.gameSubmission.findUnique({ where: { id }, select: { studioId: true, status: true } }).catch(() => null);
    const role = row && (await studioRole(user.id, row.studioId));
    if (!row || !role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (role !== 'OWNER') return NextResponse.json({ error: 'owner' }, { status: 403 });
    if (!canWithdraw(row.status as SubmissionStatus)) return NextResponse.json({ error: 'withdraw_locked' }, { status: 409 });

    const now = new Date();
    const ok = await prisma.$transaction(async (tx) => {
        const done = await tx.gameSubmission.updateMany({ where: { id, status: row.status }, data: { status: 'WITHDRAWN', updatedAt: now } });
        if (done.count !== 1) return false;
        await tx.catalogGame.updateMany({ where: { submissionId: id }, data: { active: false, updatedAt: now } });
        return true;
    });
    if (!ok) return NextResponse.json({ error: 'withdraw_locked' }, { status: 409 });
    revalidateTag(CATALOG_TAG);
    return NextResponse.json({ ok: true });
}
