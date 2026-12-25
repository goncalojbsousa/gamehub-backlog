import { NextResponse } from 'next/server';
import { callbackUrl } from '@/src/lib/connector/oauth';
import { PENDING_COOKIE, pendingCookie, pendingFrom } from '@/src/lib/connector/pending';

export const dynamic = 'force-dynamic';

/** GET /api/oauth/cancel: "Không". Claude only hears access_denied, never why (docs/nghiep-vu/138 mục 5). */
export function GET(request: Request) {
    const pending = pendingFrom(request.headers);
    const to = pending ? callbackUrl({ error: 'access_denied', state: pending.state }) : '/';
    const res = new NextResponse(null, { status: 303, headers: { Location: to, 'Cache-Control': 'no-store' } });
    res.cookies.set(PENDING_COOKIE, '', { ...pendingCookie(request.headers), maxAge: 0 });
    return res;
}
