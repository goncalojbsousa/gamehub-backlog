import { NextResponse } from 'next/server';
import { openMoment } from '@/src/lib/moments/server';
import { FriendsError } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/moments/{id}/open — the moment itself, once for each member (doc 48 §3.3).
 * Again: 410 moment.seen. Past 24 hours or taken back: 410 moment.expired. Not theirs to see: 404.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    let seenGame: unknown = null;
    const response = await friendsRoute(async (playerId) => {
        const result = await openMoment(playerId, id);
        if (result.status === 'seen') {
            seenGame = result.game;
            throw new FriendsError('moment.seen', 410);
        }
        if (result.status === 'expired') throw new FriendsError('moment.expired', 410);
        if (result.status === 'missing') throw new FriendsError('moment.missing', 404);
        if (!('moment' in result)) throw new FriendsError('moment.missing', 404);
        return { own: result.status === 'own', moment: result.moment };
    });
    // "Seen" still names the game, so the viewer can offer it.
    if (seenGame) return NextResponse.json({ error: 'moment.seen', code: 'moment.seen', game: seenGame }, { status: 410, headers: { 'Cache-Control': 'private, no-store' } });
    return response;
}

export function GET() {
    return NextResponse.json({ error: 'Use POST', code: 'moment.invalid' }, { status: 405 });
}
