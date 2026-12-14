'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { suggestGame, dismissSuggestion } from '@/src/lib/gamification/family';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { isPlayComboId, targetFrom } from '@/src/lib/gameTarget';

/**
 * POST /api/gamification/family/suggestions
 *
 * A parent suggests a game to a linked player. `tone` is `gentle` or `direct`;
 * the player always sees it labelled as a suggestion and can dismiss it.
 * `{ action: 'dismiss', suggestionId }` is the player's side of the same
 * endpoint: it withdraws the suggestion and suppresses that game across all of
 * the player's links.
 */
const schema = z.discriminatedUnion('action', [
    z.object({
        action: z.literal('suggest'),
        linkId: z.string().uuid(),
        playComboId: z.string().max(64).optional(),
        gameId: z.number().int().positive().optional(),
        tone: z.enum(['gentle', 'direct']).default('gentle'),
    }),
    z.object({
        action: z.literal('dismiss'),
        suggestionId: z.string().uuid(),
    }),
]);

const SUGGEST_ERROR_STATUS: Record<string, number> = {
    'not-found': 404,
    'unknown-game': 400,
    limit: 409,
    // Deliberately indistinguishable from "not found": the parent must not be
    // able to read the player's suppression list.
    unavailable: 404,
};

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const limited = await enforceRateLimit();
    if (limited) return limited;

    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON in request body', ERROR_KEYS.JSON_BODY);

    const parsed = schema.safeParse(body);
    if (!parsed.success) return jsonError(400, 'Invalid suggestion request', ERROR_KEYS.VALIDATION);

    try {
        if (parsed.data.action === 'dismiss') {
            const result = await dismissSuggestion(auth.userId, parsed.data.suggestionId);
            if (!result.ok) return jsonError(404, 'Suggestion not found', ERROR_KEYS.VALIDATION);
            return NextResponse.json({ dismissed: true });
        }

        const target = targetFrom({ gameId: parsed.data.gameId, playComboId: parsed.data.playComboId });
        if (!target) return jsonError(400, 'A game target is required', ERROR_KEYS.VALIDATION);
        if (target.source === 'PLAYCOMBO' && !isPlayComboId(target.playComboId)) {
            return jsonError(400, 'Unknown game', ERROR_KEYS.VALIDATION);
        }

        const result = await suggestGame({
            parentId: auth.userId,
            linkId: parsed.data.linkId,
            target,
            tone: parsed.data.tone,
        });
        if (!result.ok) {
            const status = SUGGEST_ERROR_STATUS[result.error] ?? 400;
            return NextResponse.json(
                { error: result.error, code: ERROR_KEYS.VALIDATION },
                { status }
            );
        }
        return NextResponse.json({ suggested: true }, { status: 201 });
    } catch (error) {
        console.error('Error handling family suggestion:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
