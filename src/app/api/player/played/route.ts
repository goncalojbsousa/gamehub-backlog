import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { playedGames, playedGamesOfUser } from '@/src/lib/player/played';

/**
 * GET /api/player/played — every game this player has played.
 *
 * The owner sees their own: a guest by its device secret, an account by its session. `?user=<id>` is
 * another account's list, for an admin only. No setting makes the list public (owner's decision, 25/12/2026).
 */
export async function GET(request: Request) {
    const headers = { 'Cache-Control': 'private, no-store' };
    const user = new URL(request.url).searchParams.get('user');
    if (user) {
        const admin = await requireAdmin();
        if (admin instanceof NextResponse) return admin;
        return NextResponse.json({ games: await playedGamesOfUser(user) }, { headers });
    }
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    return NextResponse.json({ games: await playedGames(writer) }, { headers });
}
