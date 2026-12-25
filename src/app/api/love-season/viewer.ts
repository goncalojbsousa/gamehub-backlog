import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { resolveWriter } from '@/src/lib/player/server';

export const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** Who asks: a guest by its device headers, else the signed-in account's player, else nobody. */
export async function viewer(request: Request): Promise<string | null> {
    if (request.headers.get('x-player-id')) {
        const w = await resolveWriter(request, null);
        return w instanceof NextResponse ? null : w.playerId;
    }
    const userId = await getUserId();
    return userId ? ensurePrimaryPlayer(userId) : null;
}
