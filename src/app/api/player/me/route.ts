import { NextResponse } from 'next/server';
import { badgeStats, progressSnapshot, resolveWriter } from '@/src/lib/player/server';

/**
 * GET /api/player/me — the server's view of the player's progress (XP, level,
 * streak, today). Guests authenticate with X-Player-Id / X-Player-Secret,
 * signed-in players with their session. The server's numbers win over the
 * device's local projection.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const [snapshot, stats] = await Promise.all([progressSnapshot(writer.playerId), badgeStats(writer.playerId)]);
    return NextResponse.json({ ...snapshot, stats }, {
        headers: { 'Cache-Control': 'private, no-store' },
    });
}
