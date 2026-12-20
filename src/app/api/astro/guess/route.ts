import { z } from 'zod';
import { friendsRoute } from '@/src/lib/friends/http';
import { sendGuess, AstroError } from '@/src/lib/astro/server';
import { isAstroId } from '@/src/lib/astro/events';
import { NextResponse } from 'next/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

const body = z.object({ eventId: z.string().max(48).refine(isAstroId), groupId: z.uuid(), guessAt: z.iso.datetime() }).strict();

/** POST /api/astro/guess — A3 "Tự tìm ngày thẳng hàng": the group's guess, changeable until the deadline. Free. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request', code: 'astro.invalid' }, { status: 400 });
    try {
        return await friendsRoute(async (playerId) => {
            await sendGuess(playerId, parsed.data.eventId, parsed.data.groupId, new Date(parsed.data.guessAt));
            return { ok: true };
        });
    } catch (error) {
        if (error instanceof AstroError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status });
        console.error('astro guess failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'astro.error' }, { status: 500 });
    }
}
