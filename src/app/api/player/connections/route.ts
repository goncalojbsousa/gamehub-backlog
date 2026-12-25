import { NextResponse } from 'next/server';
import { z } from 'zod';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { callbackUrl } from '@/src/lib/connector/oauth';
import { PENDING_COOKIE, pendingCookie, pendingFrom, ticketMatches } from '@/src/lib/connector/pending';
import { SCOPES } from '@/src/lib/connector/rules';
import { createCode, disconnect, linkAccount, listConnections, renew } from '@/src/lib/connector/store';

/** The player's connections to Claude (docs/nghiep-vu/138 mục 4). */
const NO_STORE = { headers: { 'Cache-Control': 'no-store' } };
const refuse = (status: number, code: string) => NextResponse.json({ error: 'Not done', code }, { status, ...NO_STORE });

/** Sent by a page of this site, not by another one. */
function sameOrigin(request: Request): boolean {
    try {
        return new URL(request.headers.get('origin') ?? '').host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host'));
    } catch {
        return false;
    }
}

export async function GET() {
    const userId = await getUserId();
    const list = userId && (await listConnections(userId));
    return list ? NextResponse.json(list, NO_STORE) : refuse(401, 'connector.unauthorized');
}

const consentSchema = z.object({ ticket: z.string().max(100), scopes: z.array(z.enum(SCOPES)).min(1).max(SCOPES.length) });

/** "Đồng ý" on /oauth/authorize: answers with the address that takes the player back to Claude. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    if (!sameOrigin(request)) return refuse(403, 'connector.origin');
    const userId = await getUserId();
    if (!userId) return refuse(401, 'connector.unauthorized');
    const body = consentSchema.safeParse(await request.json().catch(() => null));
    const pending = pendingFrom(request.headers);
    if (!body.success || !pending || !ticketMatches(body.data.ticket, pending, userId)) return refuse(400, 'connector.start_again');
    const scopes = pending.scopes.filter((s) => body.data.scopes.includes(s));
    if (!scopes.length) return refuse(400, 'connector.start_again');
    const account = await linkAccount(userId);
    if (!account || account.refusal) return refuse(403, `connector.${account?.refusal ?? 'unauthorized'}`);

    const code = await createCode(userId, pending.challenge, scopes);
    const res = NextResponse.json({ redirectTo: callbackUrl({ code, state: pending.state }) }, NO_STORE);
    res.cookies.set(PENDING_COOKIE, '', { ...pendingCookie(request.headers), maxAge: 0 });
    return res;
}

const idSchema = z.object({ id: z.string().uuid() });
async function change(request: Request, job: (userId: string, id: string) => Promise<boolean>) {
    if (!sameOrigin(request)) return refuse(403, 'connector.origin');
    const userId = await getUserId();
    if (!userId) return refuse(401, 'connector.unauthorized');
    const body = idSchema.safeParse(await request.json().catch(() => null));
    if (!body.success || !(await job(userId, body.data.id))) return refuse(404, 'connector.not_found');
    return NextResponse.json({ ok: true }, NO_STORE);
}

/** Extend a connection that ends within 30 days. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    return change(request, renew);
}

/** "Ngắt": works on Claude's next read. */
export async function DELETE(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    return change(request, disconnect);
}
