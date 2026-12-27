import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { isOwnGame } from '@/src/data/own-games';
import { ownGameReviewSchema } from '@/src/lib/admin/own-game-gates';

/** PUT /api/admin/own-games/review/{slug} — save the five-gate review of one own game (admins only). */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;

    const { slug } = await params;
    if (!isOwnGame(slug)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const parsed = ownGameReviewSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const body = parsed.data;
    const data = {
        gScore: body.gScore,
        launchedOn: body.launchedOn ? new Date(`${body.launchedOn}T00:00:00Z`) : null,
        percentile: body.percentile,
        fixedOnce: body.fixedOnce,
        checks: [...new Set(body.checks)],
    };

    try {
        const before = await prisma.ownGameReview.findUnique({ where: { gameSlug: slug } });
        const updated = await prisma.ownGameReview.upsert({
            where: { gameSlug: slug },
            create: { gameSlug: slug, ...data, updatedAt: new Date(), updatedById: admin.id },
            update: { ...data, updatedAt: new Date(), updatedById: admin.id },
        });

        await logAdminAction({
            action: 'OWN_GAME_REVIEW_UPDATE',
            adminId: admin.id,
            adminEmail: admin.email,
            targetType: 'GAME',
            details: JSON.stringify({
                slug,
                from: before ? { gScore: before.gScore, percentile: before.percentile, fixedOnce: before.fixedOnce } : null,
                to: { gScore: data.gScore, percentile: data.percentile, fixedOnce: data.fixedOnce, checks: data.checks.length },
            }),
            ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined,
            userAgent: request.headers.get('user-agent') ?? undefined,
        });

        return NextResponse.json({ ok: true, updatedAt: updated.updatedAt.toISOString() });
    } catch (e) {
        if (typeof e === 'object' && e !== null && 'code' in e && (e as { code?: unknown }).code === 'P2021') {
            return NextResponse.json({ error: 'not_migrated' }, { status: 503 });
        }
        throw e;
    }
}
