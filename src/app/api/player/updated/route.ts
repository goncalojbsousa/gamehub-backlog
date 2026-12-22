import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { resolveWriter } from '@/src/lib/player/server';
import { playerIds } from '@/src/lib/player/time';
import { updatedForYou } from '@/src/lib/shelves/updated-for-you';

/**
 * GET /api/player/updated — kệ "Có bản mới cho bạn" (doc 71), owner only.
 *
 * Guests too: a Player exists from the first play. Up to 8 games the player
 * really played that have a new version since; an empty list hides the shelf.
 * Kept 60 seconds per player on the server, never in the browser: this URL is the
 * same for every player, and a shared phone must not show one player's shelf to another.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    try {
        const [ids, user] = await Promise.all([
            playerIds(writer),
            writer.kind === 'account' ? prisma.user.findUnique({ where: { id: writer.userId }, select: { birthYear: true } }) : Promise.resolve(null),
        ]);
        const games = await updatedForYou(ids, user?.birthYear ?? null);
        return NextResponse.json({ games }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        // A shelf that cannot load is left out, never reported to the player.
        console.warn('[player/updated] unavailable', error instanceof Error ? error.message : error);
        return NextResponse.json({ games: [] }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
}
