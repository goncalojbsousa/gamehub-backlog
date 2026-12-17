import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { syncPlayerJourney } from '@/src/lib/journey/server';
import { toShipState } from '@/src/components/journey/solar/ship';

/**
 * GET /journey/system/ship — the player's own ship for H4/H5. Guests send X-Player-Id /
 * X-Player-Secret, signed-in players their session (same rules as /api/player/me). Never cached.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const journey = await syncPlayerJourney(writer.playerId);
    return NextResponse.json(toShipState(journey, null), { headers: { 'Cache-Control': 'private, no-store' } });
}
