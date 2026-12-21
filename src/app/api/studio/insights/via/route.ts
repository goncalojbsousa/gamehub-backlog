import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireStudioUser } from '@/src/lib/studio/server';
import { studioVia } from '@/src/lib/studio/via';

export const dynamic = 'force-dynamic';

/**
 * GET /api/studio/insights/via — G5: each of the member's ACTIVE studios, its
 * own link per live game, and the link's daily totals over the last 28 days
 * (opens, sessions, minutes), each under 20 hidden. Only the member's own
 * studios: never another studio's code or numbers.
 */
export async function GET() {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const memberships = await prisma.studioMember.findMany({
        where: { userId: user.id, studio: { status: 'ACTIVE' } },
        select: { studioId: true },
    });
    if (!memberships.length) return NextResponse.json({ error: 'no_studio' }, { status: 403 });
    const data = await studioVia(memberships.map((m) => m.studioId));
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
}
