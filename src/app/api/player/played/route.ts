import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { playedGames } from '@/src/lib/player/played';

/**
 * GET /api/player/played — every game this player has played.
 *
 * Owner only, always: a guest by its device secret, an account by its session. There is no id to ask
 * for someone else, and no setting that makes the list public (owner's decision, 25/12/2026).
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    return NextResponse.json({ games: await playedGames(writer) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
