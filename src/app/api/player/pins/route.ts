import { NextResponse } from 'next/server';
import { z } from 'zod';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { playerIds } from '@/src/lib/player/time';
import { listPins, MAX_PINS, PinError, setPin } from '@/src/lib/player/pins';
import { refuseBanned } from '@/src/lib/auth/active-user';

const body = z.object({
    gameSlug: z.string().min(1).max(64).regex(/^[a-z0-9][a-z0-9-]*$/),
    pinned: z.boolean(),
});

/** GET /api/player/pins — B1: this account's pinned records (guests: none). */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const pins = writer.kind === 'account' ? await listPins(await playerIds(writer)) : [];
    return NextResponse.json({ pins, max: MAX_PINS }, { headers: { 'Cache-Control': 'private, no-store' } });
}

/** POST /api/player/pins { gameSlug, pinned } — pin needs sign-in, a synced record and a free slot. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return playerError(400, 'pin.invalid', 'Invalid pin');
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    if (writer.kind !== 'account') return playerError(401, 'pin.sign_in', 'Sign in to pin records');
    try {
        const pins = await setPin(writer.userId, writer.playerId, parsed.data.gameSlug, parsed.data.pinned);
        return NextResponse.json({ pins, max: MAX_PINS });
    } catch (error) {
        if (error instanceof PinError) return playerError(error.status, error.code, error.code);
        console.error('pin write failed', error);
        return playerError(500, 'pin.error', 'Internal Server Error');
    }
}
