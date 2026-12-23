import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { playerNotes } from '@/src/lib/learn/server';

/**
 * The study notebook (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md): GET with the player's credentials →
 * { notes: { "<game>/<note>": first time } }. Only the player reads it. Notes are written by POST /api/player/sync.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        return NextResponse.json({ notes: await playerNotes(writer.playerId) }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('[player/notes] read failed', error);
        return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
    }
}
