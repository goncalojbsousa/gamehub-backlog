import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { FriendsError } from './server';

/** C3 routes: sign-in required; the account's primary player is the member. */
export async function friendsRoute(run: (playerId: string) => Promise<unknown>, status = 200): Promise<NextResponse> {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Sign in to use friend groups', code: 'friends.sign_in' }, { status: 401 });
    try {
        const playerId = await ensurePrimaryPlayer(userId);
        const body = await run(playerId);
        return NextResponse.json(body ?? { ok: true }, { status, headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        if (error instanceof FriendsError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status });
        throw error;
    }
}

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const badRequest = () => NextResponse.json({ error: 'Invalid request', code: 'friends.invalid' }, { status: 400 });
