import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { findGame } from '@/src/lib/catalog/studio';
import { senderKeyOf } from '@/src/lib/feedback/sender';
import { writeNote } from '@/src/lib/game-voice/notes';
import { parseNote } from '@/src/lib/game-voice/rules';
import { jsonError, readJson } from '@/src/lib/gamification/http';
import { ensurePrimaryPlayer, optionalWriter } from '@/src/lib/player/server';

/**
 * POST /api/game-feedback/notes { game, kind, text, build?, lang? } — private words about a game, from anyone:
 * children and guests included (owner 23/12/2026, doc 95 §3.2). Never shown publicly. Personal details are
 * covered before anything is stored; the answer says so and gives back the text as it was kept.
 *
 * The writer is only an anonymous player id: the device's own (proved by its secret), the account's player,
 * or none when the device keeps no identity. An id merely claimed in the body is never read.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const input = parseNote(await readJson(request));
    if (!input) return jsonError(400, 'Invalid note', ERROR_KEYS.VALIDATION);
    try {
        if (!(await findGame(input.game))) return jsonError(404, 'Unknown game', ERROR_KEYS.VALIDATION);
        const writer = await optionalWriter(request);
        const userId = writer ? null : await getUserId();
        const playerId = writer?.playerId ?? (userId ? await ensurePrimaryPlayer(userId) : null);
        const result = await writeNote(input, playerId, await senderKeyOf());
        if (!result.ok) return jsonError(429, 'Too many notes this hour', ERROR_KEYS.GENERIC);
        return NextResponse.json({ text: result.text, masked: result.masked }, { status: 201, headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        // Never the text: only what went wrong.
        console.error('game note failed', error instanceof Error ? error.name : 'unknown');
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
