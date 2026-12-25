import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireStudioUser } from '@/src/lib/studio/server';
import { studioInsights } from '@/src/lib/studio/insights';

export const dynamic = 'force-dynamic';

/**
 * GET /api/studio/insights — market numbers for members of an active studio:
 * aggregates only, every cell under 10 players hidden, plus how the studio's
 * own games sit against their category (median and percentile, never another
 * game's number).
 */
export async function GET() {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const memberships = await prisma.studioMember.findMany({
        where: { userId: user.id, studio: { status: 'ACTIVE' } },
        select: { studioId: true },
    });
    if (!memberships.length) return NextResponse.json({ error: 'no_studio' }, { status: 403 });
    const data = await studioInsights(memberships.map((m) => m.studioId));
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
}
