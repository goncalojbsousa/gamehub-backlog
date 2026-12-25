/**
 * The request Claude opened, kept while the player signs in and decides
 * (docs/nghiep-vu/138, mục 4). It lives in a signed HttpOnly cookie for ten
 * minutes: nothing is written to the database before "Đồng ý", and the way back
 * after sign-in is the short /oauth/authorize, so safeReturnPath() (512 letters)
 * and the sign-in analytics never see the request.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { isScope, type Scope } from './rules';

export const PENDING_COOKIE = 'g9k_connect';
export const PENDING_TTL_MS = 10 * 60_000;

export interface Pending {
    state: string | null;
    challenge: string;
    scopes: Scope[];
    nonce: string;
    issuedAt: number;
}

function mac(purpose: string, payload: string): string | null {
    const key = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
    return key ? createHmac('sha256', key).update(`connector-${purpose}:${payload}`).digest('base64url') : null;
}
function same(a: string, b: string | null): boolean {
    if (!b) return false;
    const x = Buffer.from(a), y = Buffer.from(b);
    return x.length === y.length && timingSafeEqual(x, y);
}

/** The cookie value, or null when the server has no secret to sign with. */
export function sealPending(p: Pick<Pending, 'state' | 'challenge' | 'scopes'>, now = Date.now()): string | null {
    const body: Pending = { ...p, nonce: randomBytes(16).toString('base64url'), issuedAt: now };
    const payload = Buffer.from(JSON.stringify(body)).toString('base64url');
    const signature = mac('pending', payload);
    return signature && `${payload}.${signature}`;
}

/** The request in a cookie value; null when it is missing, forged or older than ten minutes. */
export function openPending(value: string | null | undefined, now = Date.now()): Pending | null {
    const [payload, signature, more] = value?.split('.') ?? [];
    if (!payload || !signature || more !== undefined || !same(signature, mac('pending', payload))) return null;
    const p = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Pending;
    if (p.issuedAt > now || now - p.issuedAt > PENDING_TTL_MS || !p.scopes.every(isScope)) return null;
    return p;
}

export function pendingFrom(headers: Headers): Pending | null {
    return openPending(new RegExp(`(?:^|;\\s*)${PENDING_COOKIE}=([^;]+)`).exec(headers.get('cookie') ?? '')?.[1]);
}

/** SameSite=Lax: Claude opens the page from its own site, and Google sends the player back from another. */
export function pendingCookie(headers: Headers) {
    const secure = Boolean(process.env.VERCEL) || headers.get('x-forwarded-proto') === 'https';
    return { httpOnly: true, sameSite: 'lax' as const, secure, path: '/', maxAge: PENDING_TTL_MS / 1000 };
}

/** Ties the "Đồng ý" button to this request and to the account the screen named. */
export const consentTicket = (p: Pending, userId: string) => mac('ticket', `${p.nonce}:${userId}`);
export const ticketMatches = (ticket: unknown, p: Pending, userId: string) => typeof ticket === 'string' && same(ticket, consentTicket(p, userId));
