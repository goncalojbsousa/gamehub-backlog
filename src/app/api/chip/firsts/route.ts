import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { playerFirsts } from '@/src/lib/chip/firsts-server';

/**
 * Sổ tay hành trình (docs/nghiep-vu/75-sua-tram-9kship.md §8.1): GET with the player's credentials →
 * their own first times, oldest first. Only the player reads it.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        return NextResponse.json({ firsts: await playerFirsts(writer.playerId) }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('chip firsts read failed', error);
        return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
    }
}
