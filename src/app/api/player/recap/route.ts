import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { playerIds } from '@/src/lib/player/time';
import { weekRecap, yearRecap } from '@/src/lib/recap/server';
import { lastWeekStart, openRecapYear } from '@/src/lib/recap/window';

/**
 * GET /api/player/recap — B5, owner only.
 *
 * `week`: last full week (Monday to Sunday, Vietnam time). `year`: the year
 * recap while it is open (15/12–15/2), else null. Includes play time, which
 * never leaves this route: the shared card shows public numbers only.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const ids = await playerIds(writer);
    const year = openRecapYear();
    const [week, yearly] = await Promise.all([weekRecap(ids, lastWeekStart()), year ? yearRecap(ids, year) : Promise.resolve(null)]);
    return NextResponse.json({ week, year: yearly }, { headers: { 'Cache-Control': 'private, no-store' } });
}
