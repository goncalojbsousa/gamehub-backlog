import { createHmac, timingSafeEqual } from 'node:crypto';

/** Older or newer than this, a signed request may be a replay. */
const TOLERANCE_S = 5 * 60;

/**
 * Checks a webhook signed the way Resend signs (Svix): HMAC-SHA256 of "id.timestamp.body" with the
 * base64 key after "whsec_"; `svix-signature` lists "v1,<base64>" values separated by spaces, one per
 * active key. The body must be the text exactly as received.
 */
export function validSignature(body: string, headers: Headers, secret: string, now: number = Date.now()): boolean {
    const id = headers.get('svix-id');
    const timestamp = headers.get('svix-timestamp');
    const signatures = headers.get('svix-signature');
    if (!id || !timestamp || !signatures || !/^\d+$/.test(timestamp)) return false;
    if (Math.abs(now / 1000 - Number(timestamp)) > TOLERANCE_S) return false;
    const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
    if (!key.length) return false;
    const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest();
    return signatures.split(' ').some((s) => {
        const [version, value] = s.split(',');
        if (version !== 'v1' || !value) return false;
        const given = Buffer.from(value, 'base64');
        return given.length === expected.length && timingSafeEqual(given, expected);
    });
}
