'use server';

import { NextResponse } from 'next/server';
import { buildMePayload } from '@/src/lib/gamification/mePayload';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * GET /api/gamification/me
 *
 * The signed-in player's XP/HP snapshot: total XP, level and progress to the
 * next one, HP and the regeneration anchor, streak, whether the family view is
 * opted in, and the most recent ledger entries.
 */
export async function GET() {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    try {
        // Same builder the /gamification page runs during SSR - one shape,
        // one implementation, two call sites.
        return NextResponse.json(await buildMePayload(auth.userId));
    } catch (error) {
        console.error('Error reading gamification profile:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
