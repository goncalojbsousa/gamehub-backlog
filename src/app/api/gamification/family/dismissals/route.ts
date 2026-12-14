'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { restoreDismissed } from '@/src/lib/gamification/family';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * DELETE /api/gamification/family/dismissals
 *
 * Remove one game from the player's suppression list. Restoring does not
 * re-send the suggestion — it only makes that game suggestable again.
 */
const schema = z
    .object({
        gameId: z.number().int().positive().optional(),
        playComboId: z.string().max(64).optional(),
    })
    .refine((v) => (v.gameId === undefined) !== (v.playComboId === undefined), {
        message: 'Exactly one of gameId or playComboId is required',
    });

export async function DELETE(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const limited = await enforceRateLimit();
    if (limited) return limited;

    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON in request body', ERROR_KEYS.JSON_BODY);

    const parsed = schema.safeParse(body);
    if (!parsed.success) return jsonError(400, 'Invalid dismissal request', ERROR_KEYS.VALIDATION);

    try {
        const result = await restoreDismissed(auth.userId, parsed.data);
        if (!result.ok) return jsonError(400, 'Invalid game target', ERROR_KEYS.VALIDATION);
        return NextResponse.json({ restored: true });
    } catch (error) {
        console.error('Error restoring dismissed suggestion:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
