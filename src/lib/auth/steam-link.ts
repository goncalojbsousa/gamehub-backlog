/**
 * The `steam_link_user_id` cookie says which signed-in account a Steam sign-in
 * should be attached to. It used to hold the bare user id, so anyone could set
 * it to another person's id in their own browser, sign in with their own Steam
 * and have that Steam login moved onto the other account (QA 19/12/2026).
 *
 * The value is now `<userId>.<expiry ms>.<HMAC-SHA256>` signed with AUTH_SECRET,
 * written only by /api/auth/link/steam for the signed-in user, valid 10 minutes.
 * Anything else reads as no target.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const STEAM_LINK_COOKIE = 'steam_link_user_id';
export const STEAM_LINK_TTL_MS = 10 * 60_000;

function secret(): string | null {
    return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || null;
}

function mac(key: string, payload: string): string {
    return createHmac('sha256', key).update(`steam-link:${payload}`).digest('base64url');
}

/** Cookie value for `userId`, or null when the server has no secret to sign with. */
export function signSteamLink(userId: string, now: number = Date.now()): string | null {
    const key = secret();
    if (!key || !userId || userId.includes('.')) return null;
    const payload = `${userId}.${now + STEAM_LINK_TTL_MS}`;
    return `${payload}.${mac(key, payload)}`;
}

/** The user id a cookie value was signed for, or undefined if it is missing, forged or expired. */
export function readSteamLink(value: string | null | undefined, now: number = Date.now()): string | undefined {
    const key = secret();
    if (!key || !value) return undefined;
    const parts = value.split('.');
    if (parts.length !== 3) return undefined;
    const [userId, expiry, signature] = parts;
    const expected = Buffer.from(mac(key, `${userId}.${expiry}`));
    const given = Buffer.from(signature);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return undefined;
    const until = Number(expiry);
    if (!Number.isFinite(until) || until < now || until > now + STEAM_LINK_TTL_MS + 60_000) return undefined;
    return userId || undefined;
}
