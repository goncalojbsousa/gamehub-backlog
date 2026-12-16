import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { UniverseError } from './server';

const noStore = { 'Cache-Control': 'private, no-store' };

/** S2 routes: sign-in required; the account's primary player gives hearts (as in friend groups). */
export async function universeRoute(run: (playerId: string) => Promise<unknown>, status = 200): Promise<NextResponse> {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Sign in to visit the 9K universe', code: 'universe.sign_in' }, { status: 401, headers: noStore });
    try {
        const playerId = await ensurePrimaryPlayer(userId);
        const body = await run(playerId);
        return NextResponse.json(body ?? { ok: true }, { status, headers: noStore });
    } catch (error) {
        if (error instanceof UniverseError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status, headers: noStore });
        // The universe tables are not on this database yet (migration waiting to be applied).
        if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2010' || error.code === 'P2021')) {
            console.error('universe: tables missing', error.code);
            return NextResponse.json({ error: 'Map unavailable', code: 'universe.unavailable' }, { status: 503, headers: noStore });
        }
        throw error;
    }
}

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const badRequest = () => NextResponse.json({ error: 'Invalid request', code: 'universe.invalid' }, { status: 400, headers: noStore });
