import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { actBy, objectionDaysLeft, type ClaimStatus } from '@/src/lib/copyright/rules';

/** GET /api/admin/copyright?closed=1 — open claims, the most urgent first; or the last closed ones. */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const closed = new URL(request.url).searchParams.get('closed') === '1';
    const rows = await prisma.copyrightClaim.findMany({
        where: { status: { in: closed ? ['RESTORED', 'REMOVED', 'REJECTED'] : ['RECEIVED', 'HIDDEN'] } },
        orderBy: closed ? { resolvedAt: 'desc' } : { receivedAt: 'asc' },
        take: 100,
    });
    const studios = new Map(
        (
            await prisma.catalogGame.findMany({
                where: { slug: { in: rows.map((r) => r.gameSlug) } },
                select: { slug: true, studio: { select: { name: true, contactEmail: true } } },
            })
        ).map((g) => [g.slug, g.studio])
    );
    const now = new Date();
    const list = rows.map(({ handledById: _h, counterById: _c, ...r }) => {
        const clock = { ...r, status: r.status as ClaimStatus };
        return { ...r, actBy: actBy(clock)?.toISOString() ?? null, daysLeft: objectionDaysLeft(clock, now), studio: studios.get(r.gameSlug) ?? null };
    });
    if (!closed) list.sort((a, b) => (a.actBy ?? '9').localeCompare(b.actBy ?? '9'));
    return NextResponse.json({ rows: list }, { headers: { 'Cache-Control': 'no-store' } });
}
