import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { clientIp } from '@/src/lib/studio/server';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { claimReviewSchema, claimTransition, type ClaimStatus } from '@/src/lib/copyright/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

const OFF_SHELF = ['HIDDEN', 'REMOVED'];

/** PATCH /api/admin/copyright/{id} {action, note} — hide, reject, restore, remove, or carry out an official order. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;
    const parsed = claimReviewSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const { action } = parsed.data;
    const note = parsed.data.note?.trim() || null;

    const claim = await prisma.copyrightClaim.findUnique({ where: { id } }).catch(() => null);
    if (!claim) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const now = new Date();
    const next = claimTransition({ ...claim, status: claim.status as ClaimStatus }, action, note, now);
    if (!next.ok) return NextResponse.json({ error: next.error }, { status: next.error === 'note_required' ? 400 : 409 });

    const slug = claim.gameSlug;
    const ok = await prisma.$transaction(async (tx) => {
        const current = await tx.gameCuration.findUnique({ where: { gameSlug: slug }, select: { shelf: true } });
        const others = await tx.copyrightClaim.findMany({
            where: { gameSlug: slug, id: { not: id }, status: { in: OFF_SHELF } },
            select: { status: true, previousShelf: true },
        });
        // Where the game goes back to: its shelf now, unless another claim already took it off.
        const previousShelf =
            claim.previousShelf ?? (current && OFF_SHELF.includes(current.shelf) ? (others.find((o) => o.previousShelf)?.previousShelf ?? current.shelf) : (current?.shelf ?? 'SHELF'));

        const moved = await tx.copyrightClaim.updateMany({
            where: { id, status: claim.status, counterAt: claim.counterAt },
            data: {
                status: next.to,
                handledById: admin.id,
                updatedAt: now,
                ...(note ? { note } : {}),
                ...(next.to === 'HIDDEN' ? { hiddenAt: now, previousShelf } : {}),
                ...(next.to === 'HIDDEN' || next.to === 'REJECTED' ? {} : { previousShelf }),
                ...(next.to === 'HIDDEN' ? {} : { resolvedAt: now }),
            },
        });
        if (moved.count !== 1) return false;
        if (next.to === 'REJECTED') return true;

        let shelf = next.to === 'RESTORED' ? previousShelf : next.to;
        // Another claim still holds the game: it stays off.
        if (next.to === 'RESTORED' && others.length) shelf = others.some((o) => o.status === 'REMOVED') ? 'REMOVED' : 'HIDDEN';
        const data = {
            shelf,
            hiddenReason: OFF_SHELF.includes(shelf) ? `Khiếu nại bản quyền ${id.slice(0, 8)}` : null,
            updatedAt: now,
            updatedById: admin.id,
        };
        await tx.gameCuration.upsert({ where: { gameSlug: slug }, create: { gameSlug: slug, ...data }, update: data });
        return true;
    });
    if (!ok) return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    if (next.to !== 'REJECTED') revalidateTag(CURATION_TAG);

    await logAdminAction({
        action: 'COPYRIGHT_CLAIM_REVIEW',
        adminId: admin.id,
        adminEmail: admin.email,
        targetId: id,
        targetType: 'COPYRIGHT_CLAIM',
        details: JSON.stringify({ slug, from: claim.status, to: next.to, action, note }),
        ipAddress: clientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return NextResponse.json({ ok: true, status: next.to });
}
