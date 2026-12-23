import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { senderKeyOf } from '@/src/lib/feedback/sender';
import { voteIdea } from '@/src/lib/game-voice/db';
import { isId } from '@/src/lib/game-voice/rules';
import { jsonError, readJson } from '@/src/lib/gamification/http';

/**
 * POST /api/game-feedback/votes { idea } — "+1 Mình cũng muốn". Once per account; a guest once per
 * daily sender key (their browser remembers it after that). Repeating it is fine and counts once.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const body = (await readJson(request)) as { idea?: unknown } | null;
    if (!body || !isId(body.idea)) return jsonError(400, 'Invalid vote', ERROR_KEYS.VALIDATION);
    try {
        const result = await voteIdea(body.idea, (await getUserId()) ?? null, await senderKeyOf());
        if (result.ok) return NextResponse.json({ count: result.count }, { status: 201 });
        return result.error === 'rate' ? jsonError(429, 'Too many votes this hour', ERROR_KEYS.GENERIC) : jsonError(409, 'This idea is closed', ERROR_KEYS.VALIDATION);
    } catch (error) {
        console.error('game idea vote failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
