import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { isSlug } from '@/src/lib/game-voice/rules';
import { studioFeedback, studioGames } from '@/src/lib/game-voice/notes';
import { requireStudioUser } from '@/src/lib/studio/server';

export const dynamic = 'force-dynamic';
const PRIVATE = { 'Cache-Control': 'private, no-store' };

/**
 * GET /api/studio/feedback — the games of the caller's active studios; `?game=slug` — what players tapped and
 * wrote about one of them (doc 95 §3.2), each note with the version played and a code that means nothing to
 * another studio. Another studio's game looks missing. Hidden notes are never mentioned.
 */
export async function GET(request: Request) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const slug = new URL(request.url).searchParams.get('game');
    try {
        const memberships = await prisma.studioMember.findMany({ where: { userId: user.id, studio: { status: 'ACTIVE' } }, select: { studioId: true } });
        const studioIds = memberships.map((m) => m.studioId);
        if (slug === null) return NextResponse.json({ games: await studioGames(studioIds) }, { headers: PRIVATE });
        const feedback = isSlug(slug) ? await studioFeedback(slug, studioIds) : null;
        return feedback ? NextResponse.json(feedback, { headers: PRIVATE }) : NextResponse.json({ error: 'Not found' }, { status: 404, headers: PRIVATE });
    } catch (error) {
        console.error('studio feedback failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500, headers: PRIVATE });
    }
}
