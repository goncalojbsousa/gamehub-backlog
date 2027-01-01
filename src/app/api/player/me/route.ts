import { NextResponse } from 'next/server';
import { badgeStats, progressSnapshot, resolveWriter } from '@/src/lib/player/server';
import { redeemedOfPlayer } from '@/src/lib/plus-points/server';
import { ageInfo } from '@/src/lib/player/time';

/**
 * GET /api/player/me — the server's view of the player's progress (XP, level,
 * streak, today). Guests authenticate with X-Player-Id / X-Player-Secret,
 * signed-in players with their session. The server's numbers win over the
 * device's local projection.
 *
 * D3: `age` carries the birth year, the minor flag and today's play time
 * summed over every device of the account, so a limit reached on one device
 * holds on the others.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const [snapshot, stats, age, redeemed] = await Promise.all([
        progressSnapshot(writer.playerId),
        badgeStats(writer.playerId),
        ageInfo(writer),
        redeemedOfPlayer(writer.playerId),
    ]);
    return NextResponse.json({ ...snapshot, stats, age, redeemed }, {
        headers: { 'Cache-Control': 'private, no-store' },
    });
}
