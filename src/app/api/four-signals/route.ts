import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { resolveWriter } from '@/src/lib/player/server';
import { isUuid } from '@/src/lib/friends/http';
import { emptyView, fourSignalsFor } from '@/src/lib/four-signals/server';
import { campaignClock } from '@/src/lib/four-signals/test-clock';
import { demoView } from '@/src/lib/four-signals/demo';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** Who asks: a guest by its device headers, else the signed-in account's player, else nobody. */
async function viewer(request: Request): Promise<string | null> {
    if (request.headers.get('x-player-id')) {
        const w = await resolveWriter(request, null);
        return w instanceof NextResponse ? null : w.playerId;
    }
    const userId = await getUserId();
    return userId ? ensurePrimaryPlayer(userId) : null;
}

/**
 * GET /api/four-signals[?group=<id>] — "Bốn tín hiệu": the player's own progress and each of their
 * groups' (members only: a group the player is not in is simply not there), and the words decoded.
 */
export async function GET(request: Request) {
    const clock = campaignClock(request.url);
    if (clock.demo !== null) return NextResponse.json(demoView(clock.now, clock.demo), { headers: NO_STORE });
    const group = new URL(request.url).searchParams.get('group');
    if (group !== null && !isUuid(group)) return NextResponse.json({ error: 'Invalid request', code: 'signals.invalid' }, { status: 400, headers: NO_STORE });
    const playerId = await viewer(request).catch(() => null);
    if (!playerId) return NextResponse.json(emptyView(clock.now, false), { headers: NO_STORE });
    try {
        return NextResponse.json(await fourSignalsFor(playerId, { now: clock.now, groupId: group, write: clock.real }), { headers: NO_STORE });
    } catch (error) {
        console.error('four-signals read failed', error);
        return NextResponse.json(emptyView(clock.now, true, true), { headers: NO_STORE });
    }
}
