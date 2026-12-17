import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { resolveWriter } from '@/src/lib/player/server';

/**
 * Who is asking: a guest by its device headers (the ship of a player without an account, mục 0),
 * else the signed-in account's primary player, the same player friend groups use.
 */
export async function journeyPlayer(request: Request): Promise<string | NextResponse> {
    if (request.headers.get('x-player-id') || request.headers.get('x-player-secret')) {
        const writer = await resolveWriter(request, null);
        return writer instanceof NextResponse ? writer : writer.playerId;
    }
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Missing player credentials', code: 'player.unauthorized' }, { status: 401 });
    return ensurePrimaryPlayer(userId);
}

export const NO_STORE = { 'Cache-Control': 'private, no-store' };
