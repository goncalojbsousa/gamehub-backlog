import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { isOwnGame } from '@/src/data/own-games';
import { isStudioSlug } from '@/src/lib/catalog/shared';
import { madeByReviewSchema, parseMadeBy, reviewMadeBy } from '@/src/lib/made-by/rules';
import { madeByColumn } from '@/src/lib/made-by/server';
import { CURATION_TAG } from '@/src/lib/shelves/tags';

/**
 * PUT /api/admin/curation/{slug}/made-by {madeBy, confirmed} — doc 115: confirm what a studio declared
 * (never rewrite it), or declare a Game9K game. 409 when the studio's answers are no longer those on screen.
 */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    const parsed = madeByReviewSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const { madeBy, confirmed } = parsed.data;
    const kind = isStudioSlug(slug) ? 'studio' : isOwnGame(slug) ? 'own' : 'other';

    // The row is locked while the answers are compared: a new build going live waits its turn.
    const result = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM "GameCuration" WHERE "gameSlug" = ${slug} FOR UPDATE`;
        const row = await tx.gameCuration.findUnique({ where: { gameSlug: slug }, select: { madeBy: true, madeByConfirmedAt: true } });
        if (!row) return { error: 'Not found' as const };
        const stored = parseMadeBy(row.madeBy);
        const check = reviewMadeBy(kind, stored, madeBy, confirmed);
        if (!check.ok) return { error: check.error };
        await tx.gameCuration.update({
            where: { gameSlug: slug },
            data: { ...(kind === 'own' ? { madeBy: madeByColumn(madeBy) } : {}), madeByConfirmedAt: confirmed ? new Date() : null, updatedAt: new Date(), updatedById: admin.id },
            select: { gameSlug: true },
        });
        return { from: { madeBy: stored, confirmed: row.madeByConfirmedAt !== null } };
    });
    if ('error' in result) {
        const status = result.error === 'Not found' ? 404 : result.error === 'changed' ? 409 : 400;
        return NextResponse.json({ error: result.error }, { status });
    }

    await logAdminAction({
        action: 'CURATION_MADE_BY',
        adminId: admin.id,
        adminEmail: admin.email,
        targetType: 'GAME',
        details: JSON.stringify({ slug, from: result.from, to: { madeBy, confirmed } }),
        ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined,
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    revalidateTag(CURATION_TAG);
    return NextResponse.json({ ok: true });
}
