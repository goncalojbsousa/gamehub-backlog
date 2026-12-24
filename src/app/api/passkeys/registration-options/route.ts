import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { passkeyAccount } from '@/src/lib/passkey/account';
import { CHALLENGE_COOKIE, challengeCookie, issueChallenge } from '@/src/lib/passkey/challenge';
import { relyingParty } from '@/src/lib/passkey/relying-party';
import { passkeysReady, registrationOptions } from '@/src/lib/passkey/server';

/** POST /api/passkeys/registration-options: what the browser needs to make a passkey. Adults who signed in just now only (docs/nghiep-vu/115). */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const rp = relyingParty(request.headers);
    if (!rp || !(await passkeysReady(prisma))) return NextResponse.json({ error: 'Not available', code: 'passkey.unavailable' }, { status: 503 });
    const account = await passkeyAccount();
    if (!account) return NextResponse.json({ error: 'Sign in first', code: 'passkey.unauthorized' }, { status: 401 });
    if (account.refusal) return NextResponse.json({ error: 'Not allowed now', code: account.refusal }, { status: 403 });
    const issued = issueChallenge('add', account.id);
    if (!issued) return NextResponse.json({ error: 'Not available', code: 'passkey.unavailable' }, { status: 503 });

    const res = NextResponse.json(await registrationOptions(rp, account, account.passkeys, issued.challenge), { headers: { 'Cache-Control': 'no-store' } });
    res.cookies.set(CHALLENGE_COOKIE, issued.cookie, challengeCookie(request.headers));
    return res;
}
