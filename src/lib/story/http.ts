import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { StoryError } from './server';

/** Story routes: sign-in required; the account's primary player is the reader. Never cached. */
export async function storyRoute(run: (playerId: string) => Promise<unknown>): Promise<NextResponse> {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Sign in to read the story', code: 'story.sign_in' }, { status: 401 });
    try {
        const playerId = await ensurePrimaryPlayer(userId);
        const body = await run(playerId);
        return NextResponse.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        if (error instanceof StoryError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status });
        throw error;
    }
}

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const badRequest = () => NextResponse.json({ error: 'Invalid request', code: 'story.invalid' }, { status: 400 });
