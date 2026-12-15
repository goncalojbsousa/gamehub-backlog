import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { isStudioSlug } from '@/src/lib/catalog/shared';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { gameStats } from '@/src/lib/studio/stats';

/** GET /api/studio/games/{slug} — E2: one game's numbers for members of its studio. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { slug } = await params;
    if (!isStudioSlug(slug)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const game = await prisma.catalogGame.findUnique({ where: { slug }, select: { studioId: true } });
    if (!game?.studioId || !(await studioRole(user.id, game.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const stats = await gameStats(slug);
    if (!stats) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(stats, { headers: { 'Cache-Control': 'no-store' } });
}
