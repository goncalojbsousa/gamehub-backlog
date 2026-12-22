import { NextResponse } from 'next/server';
import { z } from 'zod';
import { currentViewer } from '@/src/lib/expert/auth';
import { judgeSeat } from '@/src/lib/jams/judging';
import { PAIR_SIDES, pairPlayUrl } from '@/src/lib/jams/pairs';

/**
 * GET /api/jams/{slug}/pairs/{id}/play?side=A|B — doc 79: opened by the game's frame on the judging page. It
 * sends the frame on to the game, so the page itself never holds the address (which may name the studio).
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
    const { slug, id } = await params;
    const side = z.enum(PAIR_SIDES).safeParse(new URL(request.url).searchParams.get('side'));
    if (!side.success || !z.uuid().safeParse(id).success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const v = await currentViewer();
    if (!v) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const seat = await judgeSeat(slug, v.id, v.isAdmin);
    if (!seat?.canScore) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const url = await pairPlayUrl(seat, id, v.id, side.data);
    if (!url || !URL.canParse(url) || !/^https?:$/.test(new URL(url).protocol)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const res = NextResponse.redirect(url, 302);
    res.headers.set('Cache-Control', 'private, no-store');
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
}
