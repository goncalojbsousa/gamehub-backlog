import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { markSeen, myFeedback, unreadCount } from '@/src/lib/feedback/server';

const PRIVATE = { 'Cache-Control': 'private, no-store' };

/**
 * GET /api/feedback/mine — "Góp ý của tôi": the signed-in player's own Góp ý and the
 * Game9K team's replies. `?count=1` answers only how many have news (the avatar dot).
 * Guests get 401: without an account there is no way to know which Góp ý were theirs.
 */
export async function GET(request: Request) {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE });
    try {
        if (new URL(request.url).searchParams.get('count') === '1') {
            return NextResponse.json({ unread: await unreadCount(userId) }, { headers: PRIVATE });
        }
        const items = await myFeedback(userId);
        return NextResponse.json({ items, unread: items.filter((i) => i.unread).length }, { headers: PRIVATE });
    } catch (error) {
        console.error('my feedback failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500, headers: PRIVATE });
    }
}

/** POST /api/feedback/mine — the player has seen the news; the dot goes away. */
export async function POST() {
    const banned = await refuseBanned();
    if (banned) return banned;
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE });
    try {
        await markSeen(userId);
        return NextResponse.json({ ok: true }, { headers: PRIVATE });
    } catch (error) {
        console.error('feedback seen failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500, headers: PRIVATE });
    }
}
