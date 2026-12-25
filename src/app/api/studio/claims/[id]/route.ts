import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { canObject, counterSchema, type ClaimStatus } from '@/src/lib/copyright/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** PUT /api/studio/claims/{id} — the studio's signed objection while its game is hidden. */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const parsed = counterSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const claim = await prisma.copyrightClaim.findUnique({ where: { id } }).catch(() => null);
    const game = claim && (await prisma.catalogGame.findUnique({ where: { slug: claim.gameSlug }, select: { studioId: true } }));
    if (!claim || !game?.studioId || !(await studioRole(user.id, game.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (!canObject({ ...claim, status: claim.status as ClaimStatus })) return NextResponse.json({ error: 'claim_locked' }, { status: 409 });

    const now = new Date();
    const done = await prisma.copyrightClaim.updateMany({
        where: { id, status: 'HIDDEN', counterAt: null },
        data: {
            counterText: parsed.data.text,
            counterUrl: parsed.data.evidenceUrl || null,
            counterSigner: parsed.data.signerName,
            counterById: user.id,
            counterAt: now,
            updatedAt: now,
        },
    });
    if (done.count !== 1) return NextResponse.json({ error: 'claim_locked' }, { status: 409 });
    return NextResponse.json({ ok: true });
}
