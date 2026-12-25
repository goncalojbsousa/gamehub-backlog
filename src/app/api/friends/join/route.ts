import { NextResponse } from 'next/server';
import { z } from 'zod';
import { joinByCode, previewInvite } from '@/src/lib/friends/server';
import { INVITE_CODE_RE, normaliseCode } from '@/src/lib/friends/rules';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * GET /api/friends/join?code= — which group a code opens (name, size).
 * POST { code, nickname } — join. Codes are the only way in (also for under-18s).
 */
export async function GET(request: Request) {
    const code = normaliseCode(new URL(request.url).searchParams.get('code') ?? '');
    if (!INVITE_CODE_RE.test(code)) return badRequest();
    return friendsRoute(async () => {
        const group = await previewInvite(code);
        return group ? { group } : { group: null, code: 'friends.invite_invalid' };
    });
}

const joinSchema = z.object({ code: z.string().max(20), nickname: z.string().min(1).max(60) });

export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = joinSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return badRequest();
    const code = normaliseCode(parsed.data.code);
    if (!INVITE_CODE_RE.test(code)) return NextResponse.json({ error: 'friends.invite_invalid', code: 'friends.invite_invalid' }, { status: 404 });
    // No per-player throttle: 31^8 codes (hashed, 24 h, revocable) are not guessable,
    // and the throttle would refuse the first join right after sign-in.
    return friendsRoute((playerId) => joinByCode(code, playerId, parsed.data.nickname));
}
