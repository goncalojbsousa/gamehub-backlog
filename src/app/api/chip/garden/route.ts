import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { familyGarden } from '@/src/lib/chip/garden-server';
import { EMPTY_GARDEN } from '@/src/lib/chip/garden';

/**
 * Nuôi Chip · vườn chung (docs/nghiep-vu/45-nuoi-chip.md, mục 18): GET with the player's
 * credentials → the player's family group, its sharing members' nicknames and the diary of
 * the last 7 days (who cared for Chip, which day; never the time). Only members see it.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        return NextResponse.json(await familyGarden(writer.playerId), { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('chip garden read failed', error);
        return NextResponse.json(EMPTY_GARDEN, { status: 200, headers: { 'Cache-Control': 'private, no-store' } });
    }
}
