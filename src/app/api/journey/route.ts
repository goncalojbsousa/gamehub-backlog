import { NextResponse } from 'next/server';
import { journeyPlayer, NO_STORE } from './auth';
import { playerPayload } from './hub';

/** GET /api/journey — the player's own ship (H1 · J3), brought up to date, with unseen H3 moments. */
export async function GET(request: Request) {
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    try {
        return NextResponse.json(await playerPayload(playerId), { headers: NO_STORE });
    } catch (error) {
        console.error('journey read failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'journey.error' }, { status: 500 });
    }
}
