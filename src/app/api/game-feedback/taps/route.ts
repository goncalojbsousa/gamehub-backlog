import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findGame } from '@/src/lib/catalog/studio';
import { senderKeyOf } from '@/src/lib/feedback/sender';
import { tapTag } from '@/src/lib/game-voice/db';
import { isId, isSlug } from '@/src/lib/game-voice/rules';
import { jsonError, readJson } from '@/src/lib/gamification/http';

/**
 * POST /api/game-feedback/taps { game, tag } — one tap on a góp ý tag of a game. Anyone, guests and
 * children included (P3): nothing but the tag, the game and the daily sender key is stored.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const body = (await readJson(request)) as { game?: unknown; tag?: unknown } | null;
    if (!body || !isSlug(body.game) || !isId(body.tag)) return jsonError(400, 'Invalid tap', ERROR_KEYS.VALIDATION);
    try {
        if (!(await findGame(body.game))) return jsonError(404, 'Unknown game', ERROR_KEYS.VALIDATION);
        const result = await tapTag(body.game, body.tag, await senderKeyOf());
        if (result.ok) return NextResponse.json({ count: result.count }, { status: 201 });
        return result.error === 'rate' ? jsonError(429, 'Too many taps this hour', ERROR_KEYS.GENERIC) : jsonError(404, 'Unknown tag', ERROR_KEYS.VALIDATION);
    } catch (error) {
        console.error('game feedback tap failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
