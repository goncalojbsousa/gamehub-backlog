import { NextResponse } from 'next/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { currentViewer } from '@/src/lib/expert/auth';
import { JAM_ERROR_STATUS, jamError } from '@/src/lib/jams/server';
import { judgeSeat } from '@/src/lib/jams/judging';
import { nextPair } from '@/src/lib/jams/pairs';

/** POST /api/jams/{slug}/pairs — doc 79: the blind pair waiting for this judge, or a new one. No title, studio or address while a pair is left; the answered pairs with their names once none is. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await currentViewer();
    if (!v) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { slug } = await params;
    const seat = await judgeSeat(slug, v.id, v.isAdmin);
    if (!seat?.canScore) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    try {
        return NextResponse.json(await nextPair(seat, slug, v.id, new URL(request.url).origin), { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
}
