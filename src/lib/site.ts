/** Game9K's public home: https://game9k.com (www.game9k.com redirects to it). */
export const CANONICAL_ORIGIN = 'https://game9k.com';

/**
 * The public address of the site, without a trailing slash: canonical links,
 * sitemap, share previews. SITE_URL wins (a mirror such as the Hyperlift build
 * sets it to https://game9k.com so search engines see one site), then
 * NEXTAUTH_URL, then game9k.com.
 */
function siteUrl(): string {
    for (const value of [process.env.SITE_URL, process.env.NEXTAUTH_URL]) {
        try {
            if (value) return new URL(value).origin;
        } catch {
            // not an address: try the next one
        }
    }
    return CANONICAL_ORIGIN;
}
export const SITE_URL = siteUrl();
