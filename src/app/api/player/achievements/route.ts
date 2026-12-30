import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { playerAchievements } from '@/src/lib/achievements/server';

/**
 * Achievements by game (docs/nghiep-vu/154-thanh-tuu-tung-game.md): GET with the player's credentials →
 * { achievements: { "<game>/<achievement>": first time } }. Only the player reads it. Written by POST /api/player/sync.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        return NextResponse.json({ achievements: await playerAchievements(writer.playerId) }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('[player/achievements] read failed', error);
        return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
    }
}
