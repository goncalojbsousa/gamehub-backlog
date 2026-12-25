import { NextResponse } from 'next/server';
import { PROMOTED_AGE } from '@/src/data/age-ratings';
import { homeShelves, SHELVES_TTL_S } from '@/src/lib/shelves/server';

const AGE_LIMITS = new Set(['ALL', '12+', '16+', '18+']);

/**
 * GET /api/shelves?for=home[&age=12+] — the need-based home shelves (A1).
 * The same for every viewer of an age band, so shared caches may keep it;
 * taste ordering happens on the device. Without `age`, games for 16 and over
 * are left out.
 */
export async function GET(request: Request) {
    const url = new URL(request.url);
    if ((url.searchParams.get('for') ?? 'home') !== 'home') {
        return NextResponse.json({ error: 'Unknown shelf set', code: 'shelves.unknown' }, { status: 400 });
    }
    const age = url.searchParams.get('age') ?? PROMOTED_AGE;
    if (!AGE_LIMITS.has(age)) {
        return NextResponse.json({ error: 'Unknown age limit', code: 'shelves.age' }, { status: 400 });
    }
    const data = await homeShelves(age);
    return NextResponse.json(data, {
        headers: { 'Cache-Control': `public, s-maxage=${SHELVES_TTL_S}, stale-while-revalidate=${SHELVES_TTL_S}` },
    });
}
