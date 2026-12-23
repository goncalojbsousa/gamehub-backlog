/**
 * What search engines read of an article: its metadata and its structured data. The page and the SEO
 * check of the admin area (src/lib/admin/share-seo/seo-check.ts) use the same two functions, so the
 * check looks at what is really served.
 */
import type { Metadata } from 'next';
import type { LocaleCode } from '@/src/constants/locales';
import { OG_LOCALES } from '@/src/constants/ogLocales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { ORGANIZATION_ID } from '@/src/lib/seo/jsonld';
import { pageMeta } from '@/src/lib/seo/meta';
import { absoluteUrl } from '@/src/lib/site';
import { NEWS_LOCALES, newsOgImage, newsPath, type NewsMeta } from './articles';
import { newsLang, newsText } from './read';

const published = (news: NewsMeta) => `${news.date}:00+07:00`;

/** `locale`: the page's. The ten languages that show the English article name /en/news/… as the canonical one. */
export function newsMetadata(news: NewsMeta, locale: LocaleCode): Metadata {
    const lang = newsLang(locale);
    const text = newsText(news, lang);
    const meta = pageMeta({
        title: text.title,
        description: text.dek,
        path: newsPath(news.slug),
        locale: lang,
        only: NEWS_LOCALES,
        images: [{ url: newsOgImage(news, lang), width: 1200, height: 630, alt: text.title }],
        card: 'summary_large_image',
    });
    return { ...meta, openGraph: { ...meta.openGraph, type: 'article', publishedTime: published(news), locale: OG_LOCALES[lang] } };
}

/** schema.org BlogPosting, the kind of Article a blog post is; Google reads it as an Article. */
export function newsJsonLd(news: NewsMeta, locale: LocaleCode): Record<string, unknown> {
    const lang = newsLang(locale);
    const text = newsText(news, lang);
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: text.title,
        description: text.dek,
        image: absoluteUrl(newsOgImage(news, lang)),
        datePublished: published(news),
        inLanguage: lang,
        mainEntityOfPage: absoluteUrl(localePath(newsPath(news.slug), lang)),
        author: { '@id': ORGANIZATION_ID },
        publisher: { '@id': ORGANIZATION_ID },
    };
}
