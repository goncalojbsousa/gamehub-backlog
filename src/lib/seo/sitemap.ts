/**
 * Sitemaps by the sitemaps.org protocol (https://www.sitemaps.org/protocol.html)
 * with Google's image extension: one index at /sitemap.xml and one file per
 * kind of page under /sitemaps/. Only pages that may be indexed go in:
 * nothing private (admin, API, sign-in, a player's own pages, profiles), no
 * share links (/s, /c), no search results, no removed or hidden game.
 * Pure: the routes gather the data, these functions only write the XML.
 */

import type { LocaleCode } from '@/src/constants/locales';

/** Public pages search engines may list, beyond games, categories and events. */
export const SITEMAP_PAGES = [
    '/',
    '/play',
    '/games/education',
    '/daily',
    '/chip',
    '/chip/home',
    '/chip/station',
    '/chip/family',
    '/chip/bakery',
    '/chip/holiday-card',
    '/chip/tv',
    '/chip/how-far',
    '/events',
    '/events/christmas-season',
    '/leaderboard',
    '/gamification',
    '/playground',
    '/playground/box-puzzle',
    '/playground/memory-cards',
    '/playground/test-game',
    '/journey/system/lab',
    '/about',
    '/parents',
    '/roadmap',
    '/feedback/updates',
    '/studio',
    '/studio/rules',
    '/studio/submit',
    '/studio/starter-kit',
    '/studio/terms',
    '/launchpad',
    '/support',
    '/press',
    '/news',
    '/privacy',
    '/terms',
    '/copyright',
    '/security',
] as const;

/** The parts of the site, one sitemap file each (/sitemaps/<name>.xml). */
export const SITEMAP_FILES = ['pages', 'categories', 'games'] as const;
export type SitemapFile = (typeof SITEMAP_FILES)[number];

/**
 * Addresses never offered to search engines. robots.txt blocks the first
 * group; the rest carry `noindex` (a crawler must be able to read it).
 */
export const PRIVATE_PREFIXES = ['/admin', '/api/', '/auth/', '/me/', '/oauth/', '/user/', '/s/', '/c/', '/search', '/family', '/friends', '/universe', '/expert', '/studio/games', '/studio/preview', '/studio/launchpad', '/test-security', '/game/', '/plus'];

export function isPrivatePath(path: string): boolean {
    // /en/admin is as private as /admin (doc 52).
    const bare = /^\/(en|zh|es|hi|ar|fr|pt|ru|ja|ko|it|vi)(?=$|[/?])/.test(path) ? path.slice(3) || '/' : path;
    return PRIVATE_PREFIXES.some((prefix) => {
        const base = prefix.replace(/\/$/, '');
        return bare === base || bare.startsWith(`${base}/`) || bare.startsWith(`${base}?`);
    });
}

export interface SitemapEntry {
    /** Absolute address. */
    loc: string;
    /** W3C date (YYYY-MM-DD), only when it is known to be true. */
    lastmod?: string;
    /** Absolute image addresses (Google image sitemap extension). */
    images?: string[];
    /** The languages the page exists in, when it is not all 12 (articles: Vietnamese and English). */
    only?: readonly LocaleCode[];
    /** Every language version of the page, x-default included (`<xhtml:link rel="alternate">`). */
    alternates?: Array<{ hreflang: string; href: string }>;
}

/** XML text: &, <, >, quotes. */
export function xmlEscape(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export function urlsetXml(entries: SitemapEntry[]): string {
    const hasImages = entries.some((e) => e.images?.length);
    const hasAlternates = entries.some((e) => e.alternates?.length);
    const body = entries
        .map((e) => {
            const parts = [`<loc>${xmlEscape(e.loc)}</loc>`];
            if (e.lastmod) parts.push(`<lastmod>${xmlEscape(e.lastmod)}</lastmod>`);
            for (const link of e.alternates ?? []) parts.push(`<xhtml:link rel="alternate" hreflang="${xmlEscape(link.hreflang)}" href="${xmlEscape(link.href)}"/>`);
            for (const image of e.images ?? []) parts.push(`<image:image><image:loc>${xmlEscape(image)}</image:loc></image:image>`);
            return `<url>${parts.join('')}</url>`;
        })
        .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${hasImages ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ''}${hasAlternates ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}>\n${body}\n</urlset>\n`;
}

export function sitemapIndexXml(locs: string[]): string {
    const body = locs.map((loc) => `<sitemap><loc>${xmlEscape(loc)}</loc></sitemap>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

/** sitemaps.org: at most 50,000 addresses and 50 MB per file. */
export const SITEMAP_MAX_URLS = 50_000;

export const XML_HEADERS = {
    'Content-Type': 'application/xml; charset=utf-8',
    // Crawlers may keep it an hour; the CDN serves the cached copy meanwhile.
    'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
};

/**
 * The 12 language versions of each page (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md):
 * one `<url>` per version, each listing all 12 and x-default (Google wants the
 * full set on every version, itself included). Images stay on every version.
 * `links(path)` gives the versions of a site path; `pathOf(loc)` reads the path back.
 */
export function localizedEntries(
    entries: SitemapEntry[],
    links: (path: string, only?: readonly LocaleCode[]) => Array<{ hreflang: string; href: string }>,
    pathOf: (loc: string) => string = (loc) => {
        const url = new URL(loc);
        return `${url.pathname}${url.search}`;
    },
): SitemapEntry[] {
    return entries.flatMap((entry) => {
        const alternates = links(pathOf(entry.loc), entry.only);
        return alternates
            .filter((a) => a.hreflang !== 'x-default')
            .map((a) => ({ ...entry, loc: a.href, alternates }));
    });
}
