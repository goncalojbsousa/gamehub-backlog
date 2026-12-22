import { NextResponse } from 'next/server';
import { currentViewer } from '@/src/lib/expert/auth';
import { jamStudios, judgeSeat, judgingEntries } from '@/src/lib/jams/judging';
import { pairsFinished } from '@/src/lib/jams/pairs';

/**
 * GET /api/jams/{slug}/judging — doc 70 §7a: the games of the jam with this judge's own marks. Judges of the jam and admins only.
 * While the jam is judged in blind pairs (doc 79) a scoring judge gets no game, only the studio names for
 * declaring ties; `?names=1` gives the list once they have no pair left to compare.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const v = await currentViewer();
    if (!v) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { slug } = await params;
    const seat = await judgeSeat(slug, v.id, v.isAdmin);
    if (!seat) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { jamId: _jamId, ...can } = seat;
    const blind = can.mode !== 'SINGLE' && can.canScore;
    const asked = new URL(request.url).searchParams.get('names') === '1' && (can.mode === 'BOTH' || can.canFactCheck);
    const named = !blind || (asked && (can.published || (await pairsFinished(slug, v.id))));
    const [entries, studios] = await Promise.all([named ? judgingEntries(seat, v.id) : [], blind ? jamStudios(seat, v.id) : []]);
    return NextResponse.json({ ...can, entries, studios }, { headers: { 'Cache-Control': 'private, no-store' } });
}
