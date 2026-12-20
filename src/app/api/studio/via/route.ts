import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { vnDay } from '@/src/lib/player/ids';
import { isViaCode, viaSlugs } from '@/src/lib/studio/via-rules';
import { VIA_IP_HEADER, VIA_SIG_HEADER, VIA_SIG_TTL_MS, VIA_TS_HEADER, viaSecret, viaSignature } from '@/src/lib/studio/via-edge';
import { allowOpen, floodKey, recordViaOpen } from '@/src/lib/studio/via';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

/**
 * POST /api/studio/via { code, segment } — G5: one open of a studio link,
 * posted only by the middleware (HMAC with AUTH_SECRET). Adds 1 to the day's
 * total for that studio and game; stores nothing about the visitor. Always 204,
 * so the answer tells a caller nothing about codes.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const done = new NextResponse(null, { status: 204 });
    const secret = viaSecret();
    if (!secret) return done;
    let body: { code?: unknown; segment?: unknown };
    try {
        body = await request.json();
    } catch {
        return done;
    }
    const code = body.code;
    const segment = typeof body.segment === 'string' ? body.segment.slice(0, 200) : '';
    if (!isViaCode(code) || !segment) return done;

    const ts = request.headers.get(VIA_TS_HEADER) ?? '';
    const ip = request.headers.get(VIA_IP_HEADER) ?? '';
    const sig = request.headers.get(VIA_SIG_HEADER) ?? '';
    const age = Date.now() - Number(ts);
    if (!(age >= -VIA_SIG_TTL_MS && age <= VIA_SIG_TTL_MS)) return done;
    const want = Buffer.from(await viaSignature(secret, code, segment, ts, ip));
    const got = Buffer.from(sig);
    if (want.length !== got.length || !timingSafeEqual(want, got)) return done;

    const day = vnDay(new Date());
    if (!allowOpen(floodKey(ip, segment, day, secret), day)) return done;
    try {
        await recordViaOpen(code, viaSlugs(segment));
    } catch (error) {
        console.error('[studio/via] open not counted', error);
    }
    return done;
}
