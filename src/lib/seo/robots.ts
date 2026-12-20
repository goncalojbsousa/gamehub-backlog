import type { MetadataRoute } from 'next';
import { isLocalizablePath } from '@/src/lib/i18n/locale-path';
import { PREFIXED_LOCALES } from '@/src/lib/i18n/locale-codes';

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

/** The same pages in the 11 prefixed languages (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md); /api/ has no language. */
export const ROBOTS_DISALLOW_ALL = [
    ...ROBOTS_DISALLOW,
    ...PREFIXED_LOCALES.flatMap((code) => ROBOTS_DISALLOW.filter((path) => isLocalizablePath(path)).map((path) => `/${code}${path}`)),
];

export function robotsFor(siteUrl: string): MetadataRoute.Robots {
    return {
        rules: { userAgent: '*', allow: ROBOTS_ALLOW, disallow: ROBOTS_DISALLOW_ALL },
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}
