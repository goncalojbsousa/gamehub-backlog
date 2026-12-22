import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { playerFirsts, playerNews } from '@/src/lib/chip/firsts-server';

/**
 * Sổ tay hành trình (docs/nghiep-vu/75-sua-tram-9kship.md §8.1): GET with the player's credentials →
 * their own first times, oldest first. `?news=1` (the logbook) adds a page for each finished stage
 * of their ship (§8.2). Only the player reads it.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        const firsts = await playerFirsts(writer.playerId);
        const news = new URL(request.url).searchParams.get('news') === '1' ? await playerNews(writer.playerId, firsts) : [];
        return NextResponse.json({ firsts, news }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('chip firsts read failed', error);
        return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
    }
}
