/** The public address of the site, without a trailing slash: canonical links, sitemap, share previews. */
function siteUrl(): string {
    try {
        return new URL(process.env.NEXTAUTH_URL ?? '').origin;
    } catch {
        return 'https://game9khub.vercel.app';
    }
}
export const SITE_URL = siteUrl();
