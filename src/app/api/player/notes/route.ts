import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { playerNotes, playerReviews } from '@/src/lib/learn/server';

/**
 * The study notebook (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md): GET with the player's credentials →
 * { notes: { "<game>/<note>": first time }, reviews: { "<game>/<note>": { step, at } } }. Only the player reads it. Notes are written by POST /api/player/sync.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        const [notes, reviews] = await Promise.all([playerNotes(writer.playerId), playerReviews(writer.playerId)]);
        return NextResponse.json({ notes, reviews }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('[player/notes] read failed', error);
        return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
    }
}
