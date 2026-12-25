/**
 * The WebAuthn challenge travels in a signed HttpOnly cookie, so a guest
 * opening the sign-in page writes nothing to the database.
 *
 * Value: `<purpose>.<userId or ->.<issued ms>.<challenge>.<HMAC-SHA256>`, signed
 * with AUTH_SECRET, valid 5 minutes. A sign-in challenge works once: signInWithPasskey()
 * refuses one issued no later than the last one the passkey was used with.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const CHALLENGE_COOKIE = 'g9k_passkey';
export const CHALLENGE_TTL_MS = 5 * 60_000;

export type Purpose = 'add' | 'sign-in';
export interface Challenge {
    challenge: string;
    issuedAt: number;
}

function mac(payload: string): string | null {
    const key = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
    return key ? createHmac('sha256', key).update(`passkey:${payload}`).digest('base64url') : null;
}

/** A new challenge and its cookie value, or null when the server has no secret to sign with. */
export function issueChallenge(purpose: Purpose, userId: string | null, now: number = Date.now()): { challenge: Uint8Array<ArrayBuffer>; cookie: string } | null {
    const challenge = new Uint8Array(randomBytes(32));
    const payload = `${purpose}.${userId ?? '-'}.${now}.${Buffer.from(challenge).toString('base64url')}`;
    const signature = mac(payload);
    return signature ? { challenge, cookie: `${payload}.${signature}` } : null;
}

/** The challenge in a cookie value, or null when it is missing, forged, expired, or made for something or someone else. */
export function readChallenge(value: string | null | undefined, purpose: Purpose, userId: string | null, now: number = Date.now()): Challenge | null {
    const parts = value?.split('.') ?? [];
    if (parts.length !== 5) return null;
    const signature = Buffer.from(parts[4]);
    const expected = Buffer.from(mac(parts.slice(0, 4).join('.')) ?? '');
    if (!expected.length || signature.length !== expected.length || !timingSafeEqual(signature, expected)) return null;
    const issuedAt = Number(parts[2]);
    if (parts[0] !== purpose || parts[1] !== (userId ?? '-')) return null;
    if (issuedAt > now || now - issuedAt > CHALLENGE_TTL_MS) return null;
    return { challenge: parts[3], issuedAt };
}

export function challengeFrom(headers: Headers, purpose: Purpose, userId: string | null): Challenge | null {
    const match = new RegExp(`(?:^|;\\s*)${CHALLENGE_COOKIE}=([^;]+)`).exec(headers.get('cookie') ?? '');
    return readChallenge(match?.[1], purpose, userId);
}

/** Set-Cookie options; Path=/api covers both /api/passkeys and Auth.js's own callback. */
export function challengeCookie(headers: Headers) {
    const secure = Boolean(process.env.VERCEL) || headers.get('x-forwarded-proto') === 'https';
    return { httpOnly: true, sameSite: 'strict' as const, secure, path: '/api', maxAge: CHALLENGE_TTL_MS / 1000 };
}
