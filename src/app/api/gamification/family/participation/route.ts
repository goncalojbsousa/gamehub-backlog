'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { recordParticipation, getFamilyProfile } from '@/src/lib/gamification/family';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * POST /api/gamification/family/participation
 *
 * Record that the player started an arcade game. This is *participation*, not
 * completion: one point per game per UTC day, at most ten per day, only while
 * the player is opted in. Called automatically when an arcade game's page
 * opens; safe to call repeatedly.
 */
const participationSchema = z.object({
    playComboId: z.string().min(1).max(64),
});

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const limited = await enforceRateLimit();
    if (limited) return limited;

    const profile = await getFamilyProfile(auth.userId);
    if (!profile) {
        // Not opted in: the feature is inert, and a page load is not an error.
        return NextResponse.json({ recorded: false, reason: 'not-opted-in' });
    }

    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON in request body', ERROR_KEYS.JSON_BODY);

    const parsed = participationSchema.safeParse(body);
    if (!parsed.success) return jsonError(400, 'Invalid participation request', ERROR_KEYS.VALIDATION);

    try {
        const result = await recordParticipation(auth.userId, parsed.data.playComboId);
        return NextResponse.json(result);
    } catch (error) {
        console.error('Error recording family participation:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
