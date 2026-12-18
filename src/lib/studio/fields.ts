/** Field checks shared by the studio forms and the copyright form. Client-safe. */
import { z } from 'zod';

/** One line of text, inner spaces tidied. */
export const text = (min: number, max: number) =>
    z
        .string()
        .transform((v) => v.replace(/\s+/g, ' ').trim())
        .pipe(z.string().min(min).max(max));

/** Several lines. */
export const paragraph = (min: number, max: number) => z.string().trim().min(min).max(max);

/** An https address with a host and no credentials. */
export function isHttpsUrl(v: string): boolean {
    try {
        const u = new URL(v);
        return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password;
    } catch {
        return false;
    }
}

export const httpsUrl = z.string().trim().max(500).refine(isHttpsUrl, 'https only');
/** Left empty, or an https address. */
export const optionalUrl = z.string().trim().max(500).refine((v) => v === '' || isHttpsUrl(v), 'https only').default('');

/**
 * P0 · Game9K's own hosts. A studio game may never be served from them: in a
 * frame with allow-same-origin it would read Game9K's cookies and storage.
 * Self-hosted builds go to a separate domain (docs/nghiep-vu/25-ten-mien-rieng-cho-ban-build.md).
 */
export const GAME9K_HOSTS = ['game9k.com', 'game9khub.vercel.app', '9kholdings.com'] as const;
/** Vercel preview deployments of the site: game9khub-git-…-x.vercel.app. */
const GAME9K_PREVIEW = /^game9khub(?:-[a-z0-9-]+)?\.vercel\.app$/;

/** Is this host Game9K itself? `extra` adds the host the server runs on (NEXTAUTH_URL, the request). */
export function isGame9kHost(host: string, extra: readonly string[] = []): boolean {
    const h = host.trim().toLowerCase().replace(/\.$/, '');
    if (!h) return false;
    const own = [...GAME9K_HOSTS, ...extra.map((x) => x.trim().toLowerCase()).filter(Boolean)];
    return own.some((o) => h === o || h.endsWith(`.${o}`)) || GAME9K_PREVIEW.test(h);
}

/** Is this address on Game9K itself (the site, a subdomain or a preview)? */
export function isGame9kUrl(value: string, extra: readonly string[] = []): boolean {
    try {
        return isGame9kHost(new URL(value).hostname, extra);
    } catch {
        return false;
    }
}
