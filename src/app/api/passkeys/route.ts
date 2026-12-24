import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { passkeyAccount } from '@/src/lib/passkey/account';
import { CHALLENGE_COOKIE, challengeCookie, challengeFrom } from '@/src/lib/passkey/challenge';
import { relyingParty } from '@/src/lib/passkey/relying-party';
import { deviceFrom, type PasskeyList } from '@/src/lib/passkey/rules';
import { MAX_RESPONSE_LENGTH, passkeysReady, savePasskey, toItem } from '@/src/lib/passkey/server';

const NO_STORE = { headers: { 'Cache-Control': 'no-store' } };

/** GET /api/passkeys: the account's own passkeys, and whether it may add one now (docs/nghiep-vu/115). */
export async function GET(request: Request) {
    if (!relyingParty(request.headers) || !(await passkeysReady(prisma))) {
        return NextResponse.json({ available: false, refusal: null, items: [] } satisfies PasskeyList, NO_STORE);
    }
    const account = await passkeyAccount();
    if (!account) return NextResponse.json({ error: 'Sign in first', code: 'passkey.unauthorized' }, { status: 401, ...NO_STORE });
    return NextResponse.json({ available: true, refusal: account.refusal, items: account.passkeys.map(toItem) } satisfies PasskeyList, NO_STORE);
}

/** POST /api/passkeys: the browser's answer to /api/passkeys/registration-options. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const rp = relyingParty(request.headers);
    if (!rp || !(await passkeysReady(prisma))) return NextResponse.json({ error: 'Not available', code: 'passkey.unavailable' }, { status: 503 });
    const account = await passkeyAccount();
    if (!account) return NextResponse.json({ error: 'Sign in first', code: 'passkey.unauthorized' }, { status: 401 });
    if (account.refusal) return NextResponse.json({ error: 'Not allowed now', code: account.refusal }, { status: 403 });

    const challenge = challengeFrom(request.headers, 'add', account.id);
    const text = await request.text();
    let body: unknown = null;
    try {
        if (text.length <= MAX_RESPONSE_LENGTH) body = JSON.parse(text);
    } catch {
        // Refused just below.
    }
    if (!challenge || !body || typeof body !== 'object') {
        return NextResponse.json({ error: 'Start again', code: 'passkey.invalid' }, { status: 400 });
    }
    const saved = await savePasskey(prisma, {
        rp,
        userId: account.id,
        challenge,
        response: body as Parameters<typeof savePasskey>[1]['response'],
        device: deviceFrom(request.headers.get('user-agent')),
    });
    const res = saved.ok
        ? NextResponse.json({ passkey: saved.passkey }, { status: 201 })
        : NextResponse.json({ error: 'Not saved', code: saved.code }, { status: saved.code === 'passkey.invalid' ? 400 : 409 });
    res.cookies.set(CHALLENGE_COOKIE, '', { ...challengeCookie(request.headers), maxAge: 0 });
    return res;
}
