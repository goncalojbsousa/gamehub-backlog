import { NextResponse } from 'next/server';
import votes from '@/src/data/player-votes.json';
import { qualityMap } from '@/src/lib/shelves/quality';
import { playCounts } from '@/src/lib/shelves/play-counts';

/** GET /api/quality — A2: Q and its six parts per game, the players' votes at the publisher, and rounds played here from 1,000 up (doc 79), for the cards. */
export async function GET() {
    const [quality, plays] = await Promise.all([qualityMap(), playCounts()]);
    return NextResponse.json({ ...quality, votes, plays }, {
        headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600' },
    });
}
