import { NextResponse } from 'next/server';
import { isUuid } from '@/src/lib/friends/http';
import { emptyView, seasonFor } from '@/src/lib/love-season/server';
import { campaignClock } from '@/src/lib/love-season/test-clock';
import { demoView } from '@/src/lib/love-season/demo';
import { NO_STORE, viewer } from './viewer';
import { within } from '@/src/lib/within';

/** A database that does not answer must not hold the page open: it gets the empty view instead. */
const VIEWER_MS = 5_000;
const SEASON_MS = 8_000;

/**
 * GET /api/love-season[?group=<id>] — "Mùa Giáng Sinh": the player's own progress and each of their
 * groups' (members only: a group the player is not in is simply not there), and the chapters done.
 */
export async function GET(request: Request) {
    const clock = campaignClock(request.url);
    if (clock.demo !== null) return NextResponse.json(demoView(clock.now, Math.min(3, clock.demo)), { headers: NO_STORE });
    const group = new URL(request.url).searchParams.get('group');
    if (group !== null && !isUuid(group)) return NextResponse.json({ error: 'Invalid request', code: 'love.invalid' }, { status: 400, headers: NO_STORE });
    let playerId: string | null;
    try {
        playerId = await within(VIEWER_MS, viewer(request).catch(() => null));
    } catch (error) {
        console.error('love-season viewer timed out', error);
        return NextResponse.json(emptyView(clock.now, true, true), { headers: NO_STORE });
    }
    if (!playerId) return NextResponse.json(emptyView(clock.now, false), { headers: NO_STORE });
    try {
        return NextResponse.json(await within(SEASON_MS, seasonFor(playerId, { now: clock.now, groupId: group, write: clock.real })), { headers: NO_STORE });
    } catch (error) {
        console.error('love-season read failed', error);
        return NextResponse.json(emptyView(clock.now, true, true), { headers: NO_STORE });
    }
}
