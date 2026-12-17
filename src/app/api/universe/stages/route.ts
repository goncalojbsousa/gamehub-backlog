import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { universeStops } from '@/src/lib/universe/server';

/**
 * GET /api/universe/stages — J4 · how many ships are on each of the 10 stages (H6).
 * Public, no sign-in: totals only, never a name. Cached a minute at the edge.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        return NextResponse.json(await universeStops(), { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
    } catch (error) {
        // The journey table is not on this database yet (migration waiting to be applied).
        if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2010' || error.code === 'P2021')) {
            console.error('universe stages: tables missing', error.code);
            return NextResponse.json({ error: 'Map unavailable', code: 'universe.unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
        }
        throw error;
    }
}
