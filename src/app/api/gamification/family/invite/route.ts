'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createInvite, normaliseNickname, INVITE_TTL_MS } from '@/src/lib/gamification/family';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * POST /api/gamification/family/invite
 *
 * Issue a one-use invite code (valid 24 h). The raw code is kept alongside its
 * SHA-256 hash only while the invite is live, so the SAME code (and its QR) can
 * be re-displayed for the full 24 h; while one is alive, asking again returns
 * it unchanged instead of minting a new one. `role` is the role the
 * issuer will take in the link: a player must be opted in first; a parent
 * does not need to be.
 */
const inviteSchema = z.object({
    role: z.enum(['PLAYER', 'PARENT']),
    nickname: z.string().min(1).max(40),
});

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const limited = await enforceRateLimit();
    if (limited) return limited;

    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON in request body', ERROR_KEYS.JSON_BODY);

    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) return jsonError(400, 'Invalid invite request', ERROR_KEYS.VALIDATION);

    const nickname = normaliseNickname(parsed.data.nickname);
    if (!nickname) return jsonError(400, 'Invalid nickname', ERROR_KEYS.VALIDATION);

    try {
        const result = await createInvite({ userId: auth.userId, role: parsed.data.role, nickname });
        if ('error' in result) {
            return jsonError(403, 'Opt in to the family view before inviting', ERROR_KEYS.FORBIDDEN);
        }
        return NextResponse.json(
            {
                code: result.code,
                expiresAt: result.expiresAt.toISOString(),
                ttlHours: INVITE_TTL_MS / 3_600_000,
                // The code must not be put in a URL, analytics or logs.
                note: 'One-use code valid for 24 hours. It stays on your gamification page until it expires or is used; asking again returns the same code. Share it in person or in a private message.',
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating family invite:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
