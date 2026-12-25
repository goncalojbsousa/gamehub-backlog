import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { curationPatchSchema, needsReason } from '@/src/lib/admin/curation';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** PATCH /api/admin/curation/{slug} — E5: change one game's shelf, age, skills or panel score. */
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;

    const { slug } = await params;
    const parsed = curationPatchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const patch = parsed.data;

    const current = await prisma.gameCuration.findUnique({ where: { gameSlug: slug } });
    if (!current) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const shelf = (patch.shelf ?? current.shelf) as Parameters<typeof needsReason>[0];
    const reason = patch.hiddenReason !== undefined ? patch.hiddenReason : current.hiddenReason;
    if (needsReason(shelf, reason)) return NextResponse.json({ error: 'reason_required' }, { status: 400 });
    const primary = patch.primarySkill !== undefined ? patch.primarySkill : current.primarySkill;
    const secondary = patch.secondarySkill !== undefined ? patch.secondarySkill : current.secondarySkill;
    if (primary && secondary && primary === secondary) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const updated = await prisma.gameCuration.update({
        where: { gameSlug: slug },
        data: {
            ...patch,
            // A reason only belongs to a game that is off the shelf.
            hiddenReason: shelf === 'HIDDEN' || shelf === 'REMOVED' ? reason?.trim() || null : null,
            updatedAt: new Date(),
            updatedById: admin.id,
        },
    });

    await logAdminAction({
        action: 'CURATION_UPDATE',
        adminId: admin.id,
        adminEmail: admin.email,
        targetType: 'GAME',
        details: JSON.stringify({ slug, from: { shelf: current.shelf, ageRating: current.ageRating, panelScore: current.panelScore }, patch }),
        ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined,
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    revalidateTag(CURATION_TAG);

    return NextResponse.json({ ok: true, updatedAt: updated.updatedAt.toISOString() });
}
