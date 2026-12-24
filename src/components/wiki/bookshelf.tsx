/** The library look of the wiki (doc 117): books and shelves in plain HTML and CSS, drawn on the server. */
import Link from '@/src/components/locale-link';
import { FOCUS } from '@/src/components/news/news-bits';
import type { LocaleCode } from '@/src/constants/locales';
import { WIKI_COPY } from '@/src/lib/wiki/copy';
import { readingMinutes, wikiLang, wikiPath, wikiText } from '@/src/lib/wiki/pages';
import type { WikiCategory, WikiPage } from '@/src/lib/wiki/types';

/** Two cloths per section, dark enough for white letters. */
const CLOTH: Record<WikiCategory, [string, string]> = {
    games: ['bg-blue-700', 'bg-blue-800'],
    space: ['bg-indigo-800', 'bg-indigo-950'],
    life: ['bg-green-700', 'bg-green-800'],
    chemistry: ['bg-purple-700', 'bg-purple-800'],
    world: ['bg-orange-700', 'bg-orange-800'],
    events: ['bg-red-700', 'bg-red-800'],
    studios: ['bg-teal-700', 'bg-teal-800'],
    glossary: ['bg-amber-800', 'bg-amber-900'],
};
export const clothOf = (category: WikiCategory): string => CLOTH[category][0];

const HEIGHTS = ['h-44', 'h-48', 'h-[11.5rem]', 'h-[12.5rem]'];

/** The same book always has the same height and cloth. */
const pick = (slug: string): number => [...slug].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

function Book({ page, locale }: { page: WikiPage; locale: LocaleCode }) {
    const { lang, text } = wikiText(page, locale);
    const minutes = WIKI_COPY[wikiLang(locale)].minutes(readingMinutes(text));
    const n = pick(page.slug);
    return (
        <Link
            href={wikiPath(page)}
            title={text.title}
            data-wiki-book=""
            className={`${CLOTH[page.category][n % 2]} ${HEIGHTS[(n >>> 1) % 4]} flex w-[7.25rem] flex-col rounded-t-md rounded-b-sm border-x border-black/20 bg-gradient-to-r from-black/25 via-white/10 to-black/25 text-center text-white shadow-md transition-transform hover:-translate-y-1.5 motion-reduce:transition-none ${FOCUS}`}
        >
            <span aria-hidden="true" className="mt-3 h-1.5 border-y border-amber-200/70" />
            <span lang={lang} className="flex min-h-0 flex-1 items-center justify-center px-2">
                <span className="line-clamp-5 text-sm font-bold leading-snug hyphens-auto [overflow-wrap:anywhere]">{text.title}</span>
            </span>
            <span aria-hidden="true" className="h-1.5 border-y border-amber-200/70" />
            <span className="py-2 text-xs">{minutes}</span>
        </Link>
    );
}

/**
 * Books standing on wooden boards. Phones: always one row, scrolled sideways inside its own box. From `lg`, `rows` lets
 * them fill several boards; the boards are one repeating background, as tall as a row (13.5rem).
 */
export function Shelf({ pages, locale, label, rows = false }: { pages: WikiPage[]; locale: LocaleCode; label: string; rows?: boolean }) {
    return (
        <ul
            aria-label={label}
            data-testid="wiki-shelf"
            tabIndex={0}
            className={`flex snap-x gap-x-1.5 overflow-x-auto rounded-md bg-color_hover bg-[repeating-linear-gradient(to_bottom,transparent_0_12.75rem,#a16207_12.75rem_13rem,#713f12_13rem_13.5rem)] px-2.5 ${rows ? 'lg:h-full lg:flex-wrap lg:content-start lg:overflow-visible' : ''} ${FOCUS}`}
        >
            {pages.map((p) => (
                <li key={wikiPath(p)} className="flex h-[13.5rem] shrink-0 snap-start items-end pb-3">
                    <Book page={p} locale={locale} />
                </li>
            ))}
        </ul>
    );
}
