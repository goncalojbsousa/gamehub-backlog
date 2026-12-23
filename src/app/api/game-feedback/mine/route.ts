import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { votedIdeas } from '@/src/lib/game-voice/db';
import { isSlug } from '@/src/lib/game-voice/rules';

const PRIVATE = { 'Cache-Control': 'private, no-store' };

/** GET /api/game-feedback/mine?game=slug — the ideas of this game the signed-in player already wants. */
export async function GET(request: Request) {
    const game = new URL(request.url).searchParams.get('game');
    if (!isSlug(game)) return NextResponse.json({ error: 'Invalid game' }, { status: 400, headers: PRIVATE });
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: PRIVATE });
    try {
        return NextResponse.json({ ideas: await votedIdeas(userId, game) }, { headers: PRIVATE });
    } catch (error) {
        console.error('my game ideas failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500, headers: PRIVATE });
    }
}
