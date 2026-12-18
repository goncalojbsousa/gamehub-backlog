/**
 * The address the owner named as official (12/2026). Used only when no
 * address is configured: production sets NEXTAUTH_URL (and may set SITE_URL).
 *
 * Note (18/12/2026): the live site still redirects www.game9k.com → game9k.com
 * and NEXTAUTH_URL is https://game9k.com, so canonical links follow the apex
 * until the owner makes www the primary domain on Vercel and sets SITE_URL
 * (reports/seo/README.md). A canonical must name the address that answers 200.
 */
export const DEFAULT_SITE_URL = 'https://www.game9k.com';

/** The origin of the first value that is an http(s) address; DEFAULT_SITE_URL otherwise. */
export function siteUrl(...values: Array<string | undefined>): string {
    for (const value of values) {
        try {
            if (!value) continue;
            const url = new URL(value);
            if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin;
        } catch {
            // not an address: try the next one
        }
    }
    return DEFAULT_SITE_URL;
}

/**
 * The public address of the site, without a trailing slash: canonical links,
 * sitemap, robots.txt, structured data, share previews. SITE_URL wins (a
 * mirror such as the Hyperlift build sets it so search engines see one site),
 * then NEXTAUTH_URL, then DEFAULT_SITE_URL.
 */
export const SITE_URL = siteUrl(process.env.SITE_URL, process.env.NEXTAUTH_URL);

/** An absolute address on the site for a path (`/play/x`); an absolute URL stays as it is. */
export function absoluteUrl(path: string): string {
    return new URL(path, SITE_URL).href;
}

/**
 * The origin canonical links and og:url are built on (claude/g9k-test-ky-thuat's
 * name for it): the same value as SITE_URL, the apex while NEXTAUTH_URL is the apex.
 */
export const CANONICAL_ORIGIN = SITE_URL;
