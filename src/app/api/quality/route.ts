import { NextResponse } from 'next/server';
import { qualityMap } from '@/src/lib/shelves/quality';

/** GET /api/quality — A2: Q and its six parts per game, for the card badges. */
export async function GET() {
    return NextResponse.json(await qualityMap(), {
        headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600' },
    });
}
