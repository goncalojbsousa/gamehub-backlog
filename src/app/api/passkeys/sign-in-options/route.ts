import { NextResponse } from 'next/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { CHALLENGE_COOKIE, challengeCookie, issueChallenge } from '@/src/lib/passkey/challenge';
import { relyingParty } from '@/src/lib/passkey/relying-party';
import { signInOptions } from '@/src/lib/passkey/server';

/**
 * POST /api/passkeys/sign-in-options: a challenge for signing in. Names no account and writes nothing;
 * the answer goes to Auth.js (provider "passkey" in src/lib/auth/authConfig.ts).
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const rp = relyingParty(request.headers);
    const issued = rp && issueChallenge('sign-in', null);
    if (!issued) return NextResponse.json({ error: 'Not available', code: 'passkey.unavailable' }, { status: 503 });

    const res = NextResponse.json(await signInOptions(rp, issued.challenge), { headers: { 'Cache-Control': 'no-store' } });
    res.cookies.set(CHALLENGE_COOKIE, issued.cookie, challengeCookie(request.headers));
    return res;
}
