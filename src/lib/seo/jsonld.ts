import { SITE_URL, absoluteUrl } from '@/src/lib/site';
import { BRAND } from './pages';

/**
 * schema.org data for search engines (https://schema.org, Google's structured
 * data guidelines). Only what is true and visible on the page: no rating, no
 * review, no player count we cannot show.
 */
type Json = Record<string, unknown>;

/** A `<script type="application/ld+json">` body that no text inside it can close. */
export function jsonLdText(data: Json | Json[]): string {
    return JSON.stringify(data).replace(/</g, '\\u003c');
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Who runs the site (Google: Organization structured data → logo and name in results). */
export function organizationJsonLd(): Json {
    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': ORGANIZATION_ID,
        name: BRAND,
        url: `${SITE_URL}/`,
        logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
        email: 'admin@game9k.com',
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: 'admin@game9k.com', availableLanguage: ['vi', 'en'] },
    };
}

/** The site itself and its search (Google: site name; schema.org SearchAction). */
export function websiteJsonLd(): Json {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        name: BRAND,
        alternateName: ['Game 9K', 'game9k.com'],
        url: `${SITE_URL}/`,
        inLanguage: 'vi',
        publisher: { '@id': ORGANIZATION_ID },
        potentialAction: {
            '@type': 'SearchAction',
            target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?term={search_term_string}` },
            'query-input': 'required name=search_term_string',
        },
    };
}

/** Trang chủ › … › this page (Google: BreadcrumbList). The last item may omit its address. */
export function breadcrumbJsonLd(items: Array<{ name: string; path?: string }>): Json {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: item.name,
            ...(item.path ? { item: absoluteUrl(item.path) } : {}),
        })),
    };
}

/** The games listed on a page, in order (schema.org ItemList of URLs, Google's "summary page" form). */
export function itemListJsonLd(name: string, paths: string[], start = 1): Json {
    return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name,
        numberOfItems: paths.length,
        itemListElement: paths.map((path, i) => ({ '@type': 'ListItem', position: start + i, url: absoluteUrl(path) })),
    };
}
