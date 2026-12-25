import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { adminActionSchema, adminActions, currentMilestone, needsNote, vnDate, type RoundStatus } from '@/src/lib/launchpad/rules';
import { LAUNCHPAD_TAG, isRoundId } from '@/src/lib/launchpad/server';
import { clientIp } from '@/src/lib/studio/server';
import { logAdminAction } from '@/src/utils/adminLogger';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** PATCH /api/admin/launchpad/{id} {action, note, funding} — review a plan, start the work, accept a milestone on its proof. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;
    const parsed = adminActionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success || !isRoundId(id)) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const { action, funding } = parsed.data;
    const note = parsed.data.note || null;
    if (needsNote(action) && !note) return NextResponse.json({ error: 'note_required' }, { status: 400 });
    if (action === 'start' && !funding) return NextResponse.json({ error: 'funding_required' }, { status: 400 });

    const result = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM "VersionRound" WHERE "id" = ${id}::uuid FOR UPDATE`;
        const round = await tx.versionRound.findUnique({ where: { id }, include: { milestones: true } });
        if (!round) return null;
        const current = currentMilestone(round.milestones);
        const from = round.status as RoundStatus;
        if (!adminActions(from, current).includes(action)) return { error: 'bad_state' };
        // A plan that waited too long for review may open with a milestone already late: ask for new dates instead.
        if (action === 'open' && round.milestones.some((m) => m.dueOn.toISOString().slice(0, 10) <= vnDate())) return { error: 'dates' };
        const now = new Date();
        const by = { reviewedById: admin.id, updatedAt: now };
        let to = from;

        if (action === 'open') to = 'OPEN';
        if (action === 'changes') to = 'CHANGES';
        if (action === 'reject') to = 'REJECTED';
        if (action === 'start') to = 'BUILDING';
        if ((action === 'accept' || action === 'redo') && current) {
            await tx.roundMilestone.update({
                where: { id: current.id },
                data: action === 'accept' ? { status: 'ACCEPTED', acceptedAt: now, reviewNote: note } : { status: 'CHANGES', reviewNote: note },
            });
            // The last milestone accepted: the version is out and the next one may be planned.
            if (action === 'accept' && round.milestones.every((m) => m.id === current.id || m.status === 'ACCEPTED')) to = 'DELIVERED';
        }
        await tx.versionRound.update({
            where: { id },
            data: {
                ...by,
                status: to,
                ...(action === 'open' ? { openedAt: now } : {}),
                ...(action === 'start' ? { funding } : {}),
                ...(action === 'open' || action === 'changes' || action === 'reject' ? { reviewNote: note } : {}),
                ...(to === 'DELIVERED' || to === 'REJECTED' ? { closedAt: now } : {}),
            },
        });
        return { from, to, title: round.title, gameSlug: round.gameSlug, milestone: current?.position ?? null };
    });
    if (!result) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 409 });

    revalidateTag(LAUNCHPAD_TAG);
    await logAdminAction({
        action: 'LAUNCHPAD_REVIEW',
        adminId: admin.id,
        adminEmail: admin.email,
        targetId: id,
        targetType: 'VERSION_ROUND',
        details: JSON.stringify({ ...result, action, funding: funding ?? null, note }),
        ipAddress: clientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return NextResponse.json({ ok: true, status: result.to });
}
