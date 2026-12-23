/** Technical SEO of one article, passed or not (docs/nghiep-vu/96-chia-se-va-seo.md §4). Reads what the page really serves. */
import type { Metadata } from 'next';
import { locales } from '@/src/constants/locale-labels';
import type { LocaleCode } from '@/src/constants/locales';
import { SHARE_IMAGES } from '@/src/lib/news/all.generated';
import { NEWS_LOCALES, newsPath, type NewsMeta } from '@/src/lib/news/articles';
import { newsLang } from '@/src/lib/news/read';
import { newsJsonLd, newsMetadata } from '@/src/lib/news/seo';
import type { NewsText } from '@/src/lib/news/types';
import { localePath } from '@/src/lib/i18n/locale-path';
import { absoluteUrl } from '@/src/lib/site';
import type { SitemapEntry } from '@/src/lib/seo/sitemap';
import type { SeoCheck } from './types';

/** Letters of the whole <title>, " | Game9K" included. Longer ones are cut in the results. */
export const TITLE_RANGE = [15, 70] as const;
export const DESCRIPTION_RANGE = [60, 160] as const;

const within = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max;

const VI_LETTER = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
/** Words only English has. "to", "in", "a", "do", "no", "so" are Vietnamese syllables too, so they are left out. */
const EN_WORD = /\b(the|and|of|is|are|was|with|you|your|for|this|that|from|when|which|have|has|will|can|not|but|they|its|into|each|then|every|what|how|play|game's)\b/gi;

/** The first English sentence in Vietnamese lines, or null. One English name in a sentence is fine. */
export function englishSentence(lines: string[]): string | null {
    for (const line of lines) {
        for (const sentence of line.split(/(?<=[.!?:;…])\s+/)) {
            if (VI_LETTER.test(sentence) || sentence.split(/\s+/).length < 4) continue;
            if (new Set(sentence.toLowerCase().match(EN_WORD)).size >= 2) return sentence;
        }
    }
    return null;
}

export const textLines = (t: NewsText): string[] => [t.title, t.dek, ...t.story, ...t.steps, ...t.tips, ...t.facts, t.who, t.time, t.dare, t.note ?? '', ...Object.values(t.heads ?? {})];

const titleOf = (m: Metadata) => (typeof m.title === 'string' ? m.title : '');
const imagesOf = (m: Metadata) => [m.openGraph?.images ?? []].flat().map((i) => (typeof i === 'string' || i instanceof URL ? String(i) : String(i.url)));

export interface SeoSource {
    metadata: (locale: LocaleCode) => Metadata;
    jsonLd: (locale: LocaleCode) => Record<string, unknown>;
    sitemap: SitemapEntry[];
    shareImages: readonly string[];
}

export function checkArticle(news: NewsMeta, sitemap: SitemapEntry[], source: Partial<SeoSource> = {}): SeoCheck[] {
    const metadata = source.metadata ?? ((l) => newsMetadata(news, l));
    const jsonLd = source.jsonLd ?? ((l) => newsJsonLd(news, l));
    const shareImages = source.shareImages ?? SHARE_IMAGES;
    const metas = NEWS_LOCALES.map((lang) => ({ lang, meta: metadata(lang) }));
    const lengths = (pick: (m: Metadata) => string) => metas.map(({ lang, meta }) => ({ lang, n: pick(meta).length }));
    const sizes = (id: 'title' | 'description', list: { lang: string; n: number }[], range: readonly [number, number]): SeoCheck => ({
        id,
        ok: list.every((x) => within(x.n, range)),
        detail: `${list.map((x) => `${x.lang} ${x.n}`).join(' · ')} (${range[0]}–${range[1]})`,
    });

    const path = newsPath(news.slug);
    const inSitemap = (lang: LocaleCode) => sitemap.some((e) => e.loc === absoluteUrl(localePath(path, lang)));
    const missingMap = NEWS_LOCALES.filter((l) => !inSitemap(l));

    // Written in vi and en: both, and x-default, in hreflang; the ten others need their card line.
    const noHreflang = metas.flatMap(({ meta }) => [...NEWS_LOCALES, 'x-default'].filter((l) => !(l in (meta.alternates?.languages ?? {}))));
    const noCard = locales.map((l) => l.code).filter((l) => l !== 'vi' && l !== 'en' && !news.cards[l]?.trim());
    const missingLang = [...new Set([...noHreflang, ...noCard])];

    const badLd = NEWS_LOCALES.filter((l) => {
        const d = jsonLd(l);
        return !['Article', 'BlogPosting', 'NewsArticle'].includes(String(d['@type'])) || !['headline', 'image', 'datePublished', 'author', 'mainEntityOfPage'].every((k) => d[k]);
    });
    const badCanonical = locales.map((l) => l.code).filter((l) => metadata(l).alternates?.canonical !== localePath(path, newsLang(l)));
    const badImage = metas.filter(({ meta }) => !imagesOf(meta).length || imagesOf(meta).some((src) => !shareImages.includes(src))).map((m) => m.lang);
    const english = englishSentence([...textLines(news.vi), ...news.shots.map((s) => s.vi)]);

    const found = (id: SeoCheck['id'], bad: string[]): SeoCheck => ({ id, ok: bad.length === 0, ...(bad.length ? { detail: bad.join(', ') } : {}) });
    return [
        sizes('title', lengths(titleOf), TITLE_RANGE),
        sizes('description', lengths((m) => m.description ?? ''), DESCRIPTION_RANGE),
        found('ogImage', badImage),
        found('sitemap', missingMap),
        found('languages', missingLang),
        found('jsonLd', badLd),
        found('canonical', badCanonical),
        found('viOnly', english ? [english.slice(0, 120)] : []),
    ];
}
