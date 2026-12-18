/** The official address since 12/2026 (game9k.com moves to www). */
export const DEFAULT_SITE_URL = 'https://www.game9k.com';

/**
 * The public address of the site, without a trailing slash: canonical links,
 * sitemap, robots.txt, structured data, share previews.
 *
 * `NEXT_PUBLIC_SITE_URL` overrides it (a staging copy, a local server). It is
 * deliberately not taken from `NEXTAUTH_URL`: sign-in may live on another host,
 * and a canonical address must name the one host search engines should keep.
 */
export function siteUrl(value: string | undefined = process.env.NEXT_PUBLIC_SITE_URL): string {
    try {
        const url = new URL(value ?? '');
        if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin;
    } catch {
        // fall through
    }
    return DEFAULT_SITE_URL;
}
export const SITE_URL = siteUrl();

/** An absolute address on the site for a path (`/play/x`) or an absolute URL left as it is. */
export function absoluteUrl(path: string): string {
    return new URL(path, SITE_URL).href;
}
