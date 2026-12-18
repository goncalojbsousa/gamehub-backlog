import type { MetadataRoute } from 'next';

/**
 * robots.txt (RFC 9309). Blocked: pages and endpoints no crawler should
 * fetch at all. Pages that only must stay out of the index (profiles, share
 * links, search results) are NOT blocked here: they carry `noindex`, which a
 * crawler can only see if it may fetch them. `/api/arcade` stays open
 * because the arcade fetches its rows from it while Google renders the page
 * (the longest matching rule wins, RFC 9309 §2.2.2).
 */
export const ROBOTS_DISALLOW = ['/admin', '/api/', '/auth/', '/me/', '/test-security', '/studio/submit', '/studio/games/', '/studio/launchpad'];
export const ROBOTS_ALLOW = ['/', '/api/arcade'];

export function robotsFor(siteUrl: string): MetadataRoute.Robots {
    return {
        rules: { userAgent: '*', allow: ROBOTS_ALLOW, disallow: ROBOTS_DISALLOW },
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}
