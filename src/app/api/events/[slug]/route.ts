import { NextResponse } from 'next/server';
import { optionalWriter } from '@/src/lib/player/server';
import { eventBoards, eventView, findEvent } from '@/src/lib/events/server';

/**
 * GET /api/events/{slug} — C5 seasonal event: the calendar (past and today's
 * games only), today's challenge, and, when the request carries a player, that
 * player's points. Signed-in players also get one board per friend group.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const event = findEvent(slug);
    if (!event) return NextResponse.json({ error: 'Not found', code: 'event.not_found' }, { status: 404 });
    try {
        const writer = await optionalWriter(request);
        const playerId = writer?.playerId ?? null;
        const accountPlayer = writer?.kind === 'account' ? writer.playerId : null;
        const [view, boards] = await Promise.all([
            eventView(event, playerId),
            accountPlayer ? eventBoards(event, accountPlayer) : Promise.resolve(null),
        ]);
        return NextResponse.json({ ...view, boards, signedIn: Boolean(accountPlayer) }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('event read failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'event.error' }, { status: 500 });
    }
}
