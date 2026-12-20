import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { canCancel, canDeliver, currentMilestone, studioActionSchema, type RoundStatus } from '@/src/lib/launchpad/rules';
import { LAUNCHPAD_TAG, isRoundId } from '@/src/lib/launchpad/server';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** PATCH /api/launchpad/rounds/{id} — the studio edits a plan sent back, stops it, or hands in the current milestone. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const parsed = studioActionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input', fields: parsed.error.issues.map((i) => String(i.path.at(-1))) }, { status: 400 });
    const body = parsed.data;

    const row = isRoundId(id) ? await prisma.versionRound.findUnique({ where: { id }, select: { studioId: true, gameSlug: true } }) : null;
    const role = row && (await studioRole(user.id, row.studioId));
    if (!row || !role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (body.action === 'cancel' && role !== 'OWNER') return NextResponse.json({ error: 'owner' }, { status: 403 });
    if (body.action === 'edit' && body.plan.gameSlug !== row.gameSlug) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const error = await prisma.$transaction(async (tx) => {
        // One change at a time per plan.
        await tx.$queryRaw`SELECT 1 FROM "VersionRound" WHERE "id" = ${id}::uuid FOR UPDATE`;
        const round = await tx.versionRound.findUniqueOrThrow({ where: { id }, include: { milestones: true } });
        const status = round.status as RoundStatus;
        const now = new Date();

        if (body.action === 'edit') {
            if (status !== 'CHANGES') return 'bad_state';
            const { milestones, gameSlug: _same, ...plan } = body.plan;
            await tx.roundMilestone.deleteMany({ where: { roundId: id } });
            await tx.versionRound.update({
                where: { id },
                data: {
                    ...plan,
                    status: 'REVIEW',
                    submittedAt: now,
                    updatedAt: now,
                    milestones: { create: milestones.map((m, i) => ({ ...m, dueOn: new Date(m.dueOn), position: i + 1 })) },
                },
            });
            return null;
        }
        if (body.action === 'cancel') {
            if (!canCancel(status)) return 'bad_state';
            // Players have seen it: tell them why it stops.
            if (round.openedAt && body.reason.length < 20) return 'reason';
            await tx.versionRound.update({ where: { id }, data: { status: 'CANCELLED', closingNote: body.reason || null, closedAt: now, updatedAt: now } });
            return null;
        }
        const current = currentMilestone(round.milestones);
        if (!current || !canDeliver(status, current)) return 'bad_state';
        await tx.roundMilestone.update({ where: { id: current.id }, data: { status: 'SUBMITTED', evidenceUrl: body.evidenceUrl, report: body.report, submittedAt: now } });
        await tx.versionRound.update({ where: { id }, data: { updatedAt: now } });
        return null;
    });
    if (error) return NextResponse.json({ error }, { status: error === 'reason' ? 400 : 409 });
    revalidateTag(LAUNCHPAD_TAG);
    return NextResponse.json({ ok: true });
}
