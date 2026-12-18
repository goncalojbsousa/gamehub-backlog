import type { Metadata } from 'next';
import { defaultLocale } from '@/src/constants/locales';
import { translations, type TranslationKey } from '@/src/constants/translations';
import { OG_LOCALES } from '@/src/constants/ogLocales';
import { BRAND, SEO_PAGES, SEO_PATHS, brandTitle, fillTokens, type SeoPage } from './pages';

/**
 * Metadata in Vietnamese, the site's main language. Every language lives at
 * the same address (the choice is kept on the device), so crawlers get this
 * version and no hreflang is declared; the tab is renamed in the player's
 * language in the browser (DocumentTitle).
 */
const vi = translations[defaultLocale];

export const vnText = (key: TranslationKey, values?: Record<string, string | number>): string => fillTokens(vi[key] ?? key, values);

/** The share image used when a page has none of its own (1200×630). */
export const DEFAULT_OG_IMAGE = { url: '/og-default.jpg', width: 1200, height: 630, alt: vi['a11y.ogImage'] };

/** Search results show about 155 characters; cut at a word and mark the cut. */
export function clip(text: string, max = 160): string {
    const flat = text.replace(/\s+/g, ' ').trim();
    if (flat.length <= max) return flat;
    const cut = flat.slice(0, max - 1);
    const at = cut.lastIndexOf(' ');
    return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,.;:–—-]+$/, '')}…`;
}

interface PageMetaOptions {
    title: string;
    description: string;
    /** The canonical address, a path without tracking parameters. */
    path: string;
    images?: Array<{ url: string; width?: number; height?: number; alt?: string }>;
    noindex?: boolean;
    /** `summary` for square covers, `summary_large_image` for 1200×630. */
    card?: 'summary' | 'summary_large_image';
    /** Longest description kept (160: what results show); a page whose rules must all be read may keep more. */
    maxDescription?: number;
}

/** Title, description, canonical, Open Graph and Twitter Card of one page, all consistent. */
export function pageMeta({ title, description, path, images, noindex, card, maxDescription }: PageMetaOptions): Metadata {
    const full = brandTitle(title);
    const text = clip(description, maxDescription);
    const shown = images?.length ? images : [DEFAULT_OG_IMAGE];
    return {
        title: full,
        description: text,
        alternates: { canonical: path },
        openGraph: {
            type: 'website',
            siteName: BRAND,
            locale: OG_LOCALES[defaultLocale],
            url: path,
            title: full,
            description: text,
            images: shown,
        },
        twitter: { card: card ?? (images?.length ? 'summary' : 'summary_large_image'), title: full, description: text, images: shown.map((i) => i.url) },
        ...(noindex ? { robots: { index: false, follow: true } } : {}),
    };
}

/** Metadata of one of the fixed public pages (SEO_PAGES). */
export function seoMetadata(page: SeoPage, values?: Record<string, string | number>, extra?: Partial<PageMetaOptions>): Metadata {
    const keys = SEO_PAGES[page];
    return pageMeta({
        title: vnText(keys.title, values),
        description: vnText(keys.description, values),
        path: SEO_PATHS[page],
        ...extra,
    });
}
