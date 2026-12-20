import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { isStudioSlug } from '@/src/lib/catalog/shared';
import { isStudioAge } from '@/src/lib/studio/rules';
import { studioRole } from '@/src/lib/studio/server';
import { gameDossier } from '@/src/lib/studio/dossier';
import { dossierAccess } from '@/src/lib/studio/dossier-rules';

export const dynamic = 'force-dynamic';

const ERRORS = { 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not found' } as const;

/**
 * GET /api/studio/games/{slug}/dossier — G4: the launch dossier of one studio
 * game. Members of the game's ACTIVE studio, or an admin (dossierAccess).
 * Another studio gets the same 404 as a game that does not exist.
 * Aggregates only; see src/lib/studio/dossier-rules.ts.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const session = await auth();
    const userId = session?.user?.id ?? null;
    const me = userId ? await prisma.user.findUnique({ where: { id: userId }, select: { role: true, isBanned: true, birthYear: true } }) : null;
    const game = isStudioSlug(slug) ? await prisma.catalogGame.findUnique({ where: { slug }, select: { studioId: true } }) : null;
    const admin = me?.role === 'ADMIN';
    const member = Boolean(userId && game?.studioId && !admin && (await studioRole(userId, game.studioId)));

    const access = dossierAccess({
        signedIn: Boolean(userId && me),
        banned: Boolean(me?.isBanned),
        admin,
        adult: isStudioAge(me?.birthYear ?? null),
        studioGame: Boolean(game?.studioId),
        memberOfGameStudio: member,
    });
    if (access !== 200) return NextResponse.json({ error: access === 403 && me && !me.isBanned && !admin ? 'age' : ERRORS[access] }, { status: access });

    const dossier = await gameDossier(slug);
    if (!dossier) return NextResponse.json({ error: ERRORS[404] }, { status: 404 });
    return NextResponse.json(dossier, { headers: { 'Cache-Control': 'private, no-store' } });
}
