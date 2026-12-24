/** Server pieces shared by the wiki's pages (docs/nghiep-vu/117-wiki-game9k.md): none of this is page JavaScript. */
import type { ReactNode } from 'react';
import Link from '@/src/components/locale-link';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { CARD, FOCUS } from '@/src/components/news/news-bits';
import type { LocaleCode } from '@/src/constants/locales';
import { jsonLdText } from '@/src/lib/seo/jsonld';
import { WIKI_COPY } from '@/src/lib/wiki/copy';
import { WIKI_CATEGORIES, readingMinutes, wikiIn, wikiLang, wikiPath, wikiText } from '@/src/lib/wiki/pages';
import type { WikiCategory, WikiPage } from '@/src/lib/wiki/types';
import { clothOf } from './bookshelf';

export const COLUMNS = 'lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-x-5 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]';
export const PLAIN_BUTTON = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text hover:bg-color_hover ${FOCUS}`;

const ICONS: Record<WikiCategory, string> = { games: '🎮', space: '🔭', life: '🌱', chemistry: '⚗️', world: '🦊', events: '🎉', studios: '🛠️', glossary: '📖' };
export const iconOf = (category: WikiCategory): string => ICONS[category];

export function WikiFrame({ jsonLd, children }: { jsonLd: Array<Record<string, unknown>>; children: ReactNode }) {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-36 lg:pt-24">
            <Navbar />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(jsonLd) }} />
            <div className="mx-auto w-full max-w-[1680px] px-4 lg:px-6 2xl:px-8">{children}</div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

/** A page in a list: a strip in its section's colour, title, one-line summary and reading time. */
export function WikiCard({ page, locale, showCategory = false }: { page: WikiPage; locale: LocaleCode; showCategory?: boolean }) {
    const { lang, text } = wikiText(page, locale);
    const copy = WIKI_COPY[wikiLang(locale)];
    return (
        <Link href={wikiPath(page)} className={`${CARD} flex h-full overflow-hidden transition hover:border-color_accent ${FOCUS}`}>
            <span aria-hidden="true" className={`w-2 shrink-0 ${clothOf(page.category)}`} />
            <span className="min-w-0 p-3.5">
                <span lang={lang} className="block font-bold leading-snug text-color_text">{text.title}</span>
                <span className="block text-xs text-color_text_sec">
                    {showCategory ? `${copy.categories[page.category].name} · ` : ''}
                    {copy.minutes(readingMinutes(text))}
                </span>
                <span lang={lang} className="mt-1 line-clamp-3 text-sm text-color_text_sec">{text.summary}</span>
            </span>
        </Link>
    );
}

/** The eight categories with their number of pages. */
export function CategoryList({ locale, current }: { locale: LocaleCode; current?: WikiCategory }) {
    const copy = WIKI_COPY[wikiLang(locale)];
    return (
        <nav aria-label={copy.allCategories} className={`${CARD} p-3`}>
            <h2 className="px-2 pb-1 text-lg font-bold text-color_text">{copy.allCategories}</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-1">
                {WIKI_CATEGORIES.map((c) => (
                    <li key={c}>
                        <Link
                            href={`/wiki/${c}`}
                            aria-current={c === current ? 'page' : undefined}
                            className={`flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-color_text hover:bg-color_hover aria-[current=page]:bg-color_hover aria-[current=page]:font-bold ${FOCUS}`}
                        >
                            <span aria-hidden="true">{iconOf(c)}</span>
                            <span className="min-w-0 flex-1">{copy.categories[c].name}</span>
                            <span className="text-sm font-normal text-color_text_sec">{copy.pages(wikiIn(c).length)}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export function RandomButton({ locale }: { locale: LocaleCode }) {
    return (
        // A redirect made by the server: never fetched ahead of the press.
        <Link href="/wiki/random" prefetch={false} rel="nofollow" className={PLAIN_BUTTON}>
            <span aria-hidden="true">🎲</span> {WIKI_COPY[wikiLang(locale)].random}
        </Link>
    );
}
