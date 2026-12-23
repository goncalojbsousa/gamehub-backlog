import type { Metadata } from 'next';
import { defaultLocale, isLocaleCode, type LocaleCode } from '@/src/constants/locales';
import { localeAlternates } from '@/src/lib/seo/alternates';
import { localePath } from '@/src/lib/i18n/locale-path';
import { translations, type TranslationKey } from '@/src/constants/translations';
import { OG_LOCALES } from '@/src/constants/ogLocales';
import { BRAND, SEO_PAGES, SEO_PATHS, brandTitle, fillTokens, type SeoPage } from './pages';

/**
 * Metadata in the page's language (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md):
 * Vietnamese at the root, the 11 others under their prefix, each version with
 * its own canonical and the 12 versions plus x-default as hreflang.
 */
const vi = translations[defaultLocale];

export const vnText = (key: TranslationKey, values?: Record<string, string | number>): string => fillTokens(vi[key] ?? key, values);

/** A catalogue string in one language, Vietnamese when that language lacks it. */
export const pageText = (locale: LocaleCode, key: TranslationKey, values?: Record<string, string | number>): string =>
    fillTokens(translations[locale]?.[key] ?? vi[key] ?? key, values);

/** The language of a `[lang]` route's params; Vietnamese for anything else. */
export const langParam = (params: { lang?: string } | undefined): LocaleCode => (isLocaleCode(params?.lang) ? params.lang : defaultLocale);

/**
 * `generateMetadata` for a page whose metadata only depends on its language:
 * `export const generateMetadata = metadataFor((locale) => seoMetadata('events', undefined, { locale }));`
 */
export const metadataFor =
    (build: (locale: LocaleCode) => Metadata | Promise<Metadata>) =>
    async ({ params }: { params: Promise<{ lang?: string }> }): Promise<Metadata> =>
        build(langParam(await params));

/** The share image used when a page has none of its own (1200×630). */
export const DEFAULT_OG_IMAGE = { url: '/og-default.jpg?v=20261221', width: 1200, height: 630, alt: vi['a11y.ogImage'] };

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
    /** The version's language: its canonical, hreflang and og:locale. Vietnamese by default. */
    locale?: LocaleCode;
    /** The languages the page is written in, when it is not all 12: only those are in hreflang. */
    only?: readonly LocaleCode[];
}

/** Title, description, canonical, Open Graph and Twitter Card of one page, all consistent. */
export function pageMeta({ title, description, path, images, noindex, card, maxDescription, locale = defaultLocale, only }: PageMetaOptions): Metadata {
    const full = brandTitle(title);
    const text = clip(description, maxDescription);
    const shown = images?.length ? images : [DEFAULT_OG_IMAGE];
    return {
        title: full,
        description: text,
        alternates: localeAlternates(path, locale, only),
        openGraph: {
            type: 'website',
            siteName: BRAND,
            locale: OG_LOCALES[locale],
            url: localePath(path.split('#')[0], locale),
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
    const locale = extra?.locale ?? defaultLocale;
    return pageMeta({
        title: pageText(locale, keys.title, values),
        description: pageText(locale, keys.description, values),
        path: SEO_PATHS[page],
        ...extra,
    });
}
