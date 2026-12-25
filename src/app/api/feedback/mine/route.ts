import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { extra, markSeen, myFeedback, unreadCount } from '@/src/lib/feedback/server';
import { myIdeas } from '@/src/lib/game-voice/db';
import { myNotes } from '@/src/lib/game-voice/notes';
import { playHref } from '@/src/components/play/play-extras';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { ideaAnchor } from '@/src/lib/game-voice/rules';

const PRIVATE = { 'Cache-Control': 'private, no-store' };

/**
 * GET /api/feedback/mine — "Góp ý của tôi": the signed-in player's own Góp ý and the
 * Game9K team's replies, and the ideas of a game they tapped "+1" on (doc 95). `?count=1` answers only how many have news (the avatar dot).
 * Guests get 401: without an account there is no way to know which Góp ý were theirs.
 */
export async function GET(request: Request) {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE });
    try {
        if (new URL(request.url).searchParams.get('count') === '1') {
            return NextResponse.json({ unread: await unreadCount(userId) }, { headers: PRIVATE });
        }
        const [items, voted, written] = await Promise.all([myFeedback(userId), extra(myIdeas(userId), []), extra(myNotes(userId), [])]);
        const ideas = await Promise.all(
            voted.map(async ({ gameSlug, ...idea }) => {
                const game = await findAnyGame(gameSlug);
                return { ...idea, game: game?.title ?? null, href: game ? `${playHref(game.id, game.title)}#${ideaAnchor(idea.id)}` : null };
            })
        );
        const notes = await Promise.all(
            written.map(async ({ gameSlug, ...note }) => {
                const game = await findAnyGame(gameSlug);
                return { ...note, game: game?.title ?? null, href: game ? `${playHref(game.id, game.title)}#${note.idea ? ideaAnchor(note.idea.id) : 'feedback'}` : null };
            })
        );
        return NextResponse.json({ items, ideas, notes, unread: [...items, ...ideas, ...notes].filter((i) => i.unread).length }, { headers: PRIVATE });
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
