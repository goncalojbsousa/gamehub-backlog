import { NextResponse } from 'next/server';
import { z } from 'zod';
import { journeyPlayer, NO_STORE } from '../auth';
import { markSeen } from '../hub';
import { refuseBanned } from '@/src/lib/auth/active-user';

const body = z.object({ ids: z.array(z.number().int().positive()).min(1).max(10) });

/** POST /api/journey/seen — the H3 moments of these stages were watched or skipped: never again for this player. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request', code: 'journey.invalid' }, { status: 400 });
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    try {
        return NextResponse.json({ marked: await markSeen(playerId, parsed.data.ids) }, { headers: NO_STORE });
    } catch (error) {
        console.error('journey seen failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'journey.error' }, { status: 500 });
    }
}
