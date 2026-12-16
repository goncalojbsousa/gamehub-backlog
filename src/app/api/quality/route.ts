import { NextResponse } from 'next/server';
import votes from '@/src/data/player-votes.json';
import { qualityMap } from '@/src/lib/shelves/quality';

/** GET /api/quality — A2: Q and its six parts per game, and the players' votes at the publisher, for the card badges. */
export async function GET() {
    return NextResponse.json({ ...(await qualityMap()), votes }, {
        headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600' },
    });
}
