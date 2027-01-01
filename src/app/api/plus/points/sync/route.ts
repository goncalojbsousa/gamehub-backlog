import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { syncPoints } from '@/src/lib/plus-points/server';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/**
 * POST /api/plus/points/sync: pay the milestones reached so far, within the daily cap, and return the
 * state. Milestones come from the server's own numbers, never from the page.
 */
export async function POST() {
    const banned = await refuseBanned();
    if (banned) return banned;

    const session = await auth();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers: NO_STORE });

    try {
        return NextResponse.json(await syncPoints(userId), { headers: NO_STORE });
    } catch (error) {
        console.error('[plus-points] sync failed:', error);
        return NextResponse.json({ error: 'points_unavailable' }, { status: 503, headers: NO_STORE });
    }
}
