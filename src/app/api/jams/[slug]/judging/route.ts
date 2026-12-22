import { NextResponse } from 'next/server';
import { currentViewer } from '@/src/lib/expert/auth';
import { judgeSeat, judgingEntries } from '@/src/lib/jams/judging';

/** GET /api/jams/{slug}/judging — doc 70 §7a: the games of the jam with this judge's own marks. Judges of the jam and admins only. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const v = await currentViewer();
    if (!v) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const seat = await judgeSeat((await params).slug, v.id, v.isAdmin);
    if (!seat) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { jamId: _jamId, ...can } = seat;
    return NextResponse.json({ ...can, entries: await judgingEntries(seat, v.id) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
