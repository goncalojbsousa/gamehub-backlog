'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { setSharePaused, unlink } from '@/src/lib/gamification/family';
import { buildLinksPayload } from '@/src/lib/gamification/linksPayload';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * GET /api/gamification/family/links
 *
 * Everything the signed-in user needs for the family corner: their links as a
 * player and as a parent, whether they are opted in, the pending suggestions
 * addressed to them, and their own suppression list (which only they can see).
 */
export async function GET() {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    try {
        // Same builder the /gamification page runs during SSR - one shape,
        // one implementation, two call sites.
        return NextResponse.json(await buildLinksPayload(auth.userId));
    } catch (error) {
        console.error('Error listing family links:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}

/**
 * PATCH /api/gamification/family/links
 *
 * Two player-side actions on a link:
 *  - `{ linkId, action: 'pause', paused: true|false }` — pause/resume sharing
 *  - `{ linkId, action: 'unlink' }` — delete the link and its suggestions
 */
const patchSchema = z.discriminatedUnion('action', [
    z.object({
        action: z.literal('pause'),
        linkId: z.string().uuid(),
        paused: z.boolean(),
    }),
    z.object({
        action: z.literal('unlink'),
        linkId: z.string().uuid(),
    }),
]);

export async function PATCH(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const limited = await enforceRateLimit();
    if (limited) return limited;

    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON in request body', ERROR_KEYS.JSON_BODY);

    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return jsonError(400, 'Invalid family link request', ERROR_KEYS.VALIDATION);

    try {
        if (parsed.data.action === 'pause') {
            const result = await setSharePaused(auth.userId, parsed.data.linkId, parsed.data.paused);
            if (!result.ok) return jsonError(404, 'Link not found', ERROR_KEYS.VALIDATION);
            return NextResponse.json({ sharePaused: result.sharePaused });
        }
        const result = await unlink(auth.userId, parsed.data.linkId);
        if (!result.ok) return jsonError(404, 'Link not found', ERROR_KEYS.VALIDATION);
        return NextResponse.json({ unlinked: true });
    } catch (error) {
        console.error('Error updating family link:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
