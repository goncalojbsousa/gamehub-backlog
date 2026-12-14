'use server';

import { NextResponse } from 'next/server';
import { optOut } from '@/src/lib/gamification/family';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * POST /api/gamification/family/opt-out
 *
 * Turn the family view off and delete what it stored: links (either side),
 * invitations, participation, suggestions and dismissals. Irreversible by
 * design — re-opting in starts a new epoch and cannot revive an old invite.
 */
export async function POST() {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    try {
        await optOut(auth.userId);
        return NextResponse.json({ optedIn: false });
    } catch (error) {
        console.error('Error opting out of family view:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
