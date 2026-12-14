'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { acceptInvite, normaliseNickname } from '@/src/lib/gamification/family';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * POST /api/gamification/family/accept
 *
 * Redeem an invite code. The accepter's `nickname` is the name the other side
 * will see. Success returns the new link id and which side of it the caller
 * ended up on (opposite of the issuer's role).
 */
const acceptSchema = z.object({
    code: z.string().min(4).max(40),
    nickname: z.string().min(1).max(40),
});

const ERROR_STATUS: Record<string, number> = {
    invalid: 404,
    expired: 410,
    used: 410,
    self: 400,
    'already-linked': 409,
    'not-opted-in': 403,
    'player-not-opted-in': 410,
};

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const limited = await enforceRateLimit();
    if (limited) return limited;

    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON in request body', ERROR_KEYS.JSON_BODY);

    const parsed = acceptSchema.safeParse(body);
    if (!parsed.success) return jsonError(400, 'Invalid accept request', ERROR_KEYS.VALIDATION);

    const nickname = normaliseNickname(parsed.data.nickname);
    if (!nickname) return jsonError(400, 'Invalid nickname', ERROR_KEYS.VALIDATION);

    try {
        const result = await acceptInvite({ userId: auth.userId, code: parsed.data.code, nickname });
        if (!result.ok) {
            const status = ERROR_STATUS[result.error] ?? 400;
            return NextResponse.json(
                { error: result.error, code: ERROR_KEYS.VALIDATION },
                { status }
            );
        }
        return NextResponse.json({ linked: true, linkId: result.linkId, role: result.role }, { status: 201 });
    } catch (error) {
        console.error('Error accepting family invite:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
