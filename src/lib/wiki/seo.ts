/** What search engines read of the wiki: metadata, structured data and sitemap entries (doc 117). */
import type { Metadata } from 'next';
import type { LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { ORGANIZATION_ID } from '@/src/lib/seo/jsonld';
import { pageMeta } from '@/src/lib/seo/meta';
import type { SitemapEntry } from '@/src/lib/seo/sitemap';
import { absoluteUrl } from '@/src/lib/site';
import { WIKI_COPY } from './copy';
import { WIKI, WIKI_CATEGORIES, WIKI_LOCALES, wikiIn, wikiLang, wikiPath, wikiText } from './pages';
import type { WikiCategory, WikiPage } from './types';

/** The front page and the lists: Vietnamese and English; the ten other languages name the English one as canonical. */
export function wikiListMetadata(locale: LocaleCode, category?: WikiCategory): Metadata {
    const lang = wikiLang(locale);
    const copy = WIKI_COPY[lang];
    return pageMeta({
        title: category ? `${copy.categories[category].name} | ${copy.name}` : copy.name,
        description: category ? copy.categories[category].line : copy.description,
        path: category ? `/wiki/${category}` : '/wiki',
        locale: lang,
        only: WIKI_LOCALES,
        // A list with nothing in it yet is no search result.
        noindex: category ? wikiIn(category).length === 0 : false,
    });
}

/** Without an English text, every other language shows the Vietnamese page: noindex, with the Vietnamese address as canonical. */
export function wikiMetadata(page: WikiPage, locale: LocaleCode): Metadata {
    const { lang, text } = wikiText(page, locale);
    const meta = pageMeta({
        title: `${text.title} | ${WIKI_COPY[lang].name}`,
        description: text.summary,
        path: wikiPath(page),
        locale: lang,
        only: page.text.en ? WIKI_LOCALES : ['vi'],
        noindex: lang !== wikiLang(locale),
    });
    return { ...meta, openGraph: { ...meta.openGraph, type: 'article', modifiedTime: page.updated } };
}

/** schema.org DefinedTerm for a glossary page, Article for all others. */
export function wikiJsonLd(page: WikiPage, locale: LocaleCode): Record<string, unknown> {
    const { lang, text } = wikiText(page, locale);
    const url = absoluteUrl(localePath(wikiPath(page), lang));
    if (page.category === 'glossary') {
        return {
            '@context': 'https://schema.org',
            '@type': 'DefinedTerm',
            name: text.title,
            description: text.summary,
            inLanguage: lang,
            url,
            inDefinedTermSet: { '@type': 'DefinedTermSet', name: `${WIKI_COPY[lang].categories.glossary.name} | ${WIKI_COPY[lang].name}`, url: absoluteUrl(localePath('/wiki/glossary', lang)) },
        };
    }
    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: text.title,
        description: text.summary,
        dateModified: page.updated,
        inLanguage: lang,
        mainEntityOfPage: url,
        author: { '@id': ORGANIZATION_ID },
        publisher: { '@id': ORGANIZATION_ID },
        ...(page.sources.length ? { citation: page.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url })) } : {}),
    };
}

/** Each page in the languages it is written in. */
export function wikiSitemapEntries(): SitemapEntry[] {
    return [
        { loc: absoluteUrl('/wiki'), only: WIKI_LOCALES },
        ...WIKI_CATEGORIES.filter((c) => wikiIn(c).length).map((c) => ({ loc: absoluteUrl(`/wiki/${c}`), only: WIKI_LOCALES })),
        ...WIKI.map((p) => ({ loc: absoluteUrl(wikiPath(p)), lastmod: p.updated, only: p.text.en ? WIKI_LOCALES : (['vi'] as const) })),
    ];
}
