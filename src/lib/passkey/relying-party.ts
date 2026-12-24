/**
 * Which address passkeys belong to. The browser ties every passkey to the
 * relying party id, so changing PASSKEY_DOMAIN makes all of them useless.
 *
 * The host header picks one entry from a fixed list and is never trusted as is.
 */
export const PASSKEY_DOMAIN = 'game9k.com';

export interface RelyingParty {
    id: string;
    origins: string[];
}

type Env = Record<string, string | undefined>;

/** The relying party for this request, or null on an address where passkeys are off (e.g. game9k-com.vercel.app). */
export function relyingParty(headers: Headers, env: Env = process.env): RelyingParty | null {
    const host = (headers.get('x-forwarded-host') ?? headers.get('host') ?? '').split(',')[0].trim().toLowerCase();
    if (host === PASSKEY_DOMAIN) return { id: PASSKEY_DOMAIN, origins: [`https://${PASSKEY_DOMAIN}`] };
    if (env.VERCEL) {
        // A preview deployment keeps passkeys of its own, under its own address.
        const preview = env.VERCEL_ENV === 'preview' && [env.VERCEL_URL, env.VERCEL_BRANCH_URL].includes(host);
        return preview && host ? { id: host, origins: [`https://${host}`] } : null;
    }
    return /^localhost(:\d+)?$/.test(host) ? { id: 'localhost', origins: [`http://${host}`, `https://${host}`] } : null;
}
