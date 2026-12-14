'use server';

import { NextResponse } from 'next/server';
import { parentOverview } from '@/src/lib/gamification/family';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * GET /api/gamification/family/overview?linkId=...
 *
 * The parent's view of one linked player: a *summary* only — state counts,
 * level/XP, streak, participation points and suggestions — never raw session
 * logs. If the player paused sharing on that link, the response says so and
 * carries nothing else.
 */
export async function GET(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const url = new URL(request.url);
    const linkId = url.searchParams.get('linkId');
    if (!linkId) return jsonError(400, 'linkId is required', ERROR_KEYS.VALIDATION);

    try {
        const result = await parentOverview(auth.userId, linkId);
        if (!result.ok) return jsonError(404, 'Link not found', ERROR_KEYS.VALIDATION);
        return NextResponse.json(result.overview);
    } catch (error) {
        console.error('Error reading family overview:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
