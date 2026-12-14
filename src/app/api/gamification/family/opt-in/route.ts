'use server';

import { NextResponse } from 'next/server';
import { optIn, getFamilyProfile } from '@/src/lib/gamification/family';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * POST /api/gamification/family/opt-in
 *
 * Turn the family view on for the signed-in player. Idempotent: calling it
 * twice keeps the same epoch. Nothing is recorded before this call — that is
 * the "opt in before recording account activity" rule.
 */
export async function POST() {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    try {
        const profile = await optIn(auth.userId);
        return NextResponse.json({ optedIn: true, epoch: profile.epoch, consentedAt: profile.optedInAt });
    } catch (error) {
        console.error('Error opting in to family view:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}

/** GET: whether the signed-in user is currently opted in. */
export async function GET() {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const profile = await getFamilyProfile(auth.userId);
    return NextResponse.json({ optedIn: Boolean(profile), epoch: profile?.epoch ?? null });
}
