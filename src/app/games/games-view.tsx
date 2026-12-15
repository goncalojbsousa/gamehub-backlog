'use client';

import Link from 'next/link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { PlayComboCard } from '@/src/components/play/playcombo-card';
import { useLanguage } from '@/src/context/languageContext';
import type { PlayComboGame, PlayComboCategoryId } from '@/src/data/playcombo';
import { CATEGORY_SORTS, type CategorySort } from '@/src/lib/shelves/category';
import type { TranslationKey } from '@/src/constants/translations';

const SORT_LABEL: Record<CategorySort, TranslationKey> = { q: 'games.sortQ', new: 'games.sortNew', popular: 'games.sortPopular' };

/**
 * Category listing view — full grid of one arcade category plus numbered
 * pagination, modelled on the `giochi-playcombo` reference (dense grid,
 * ◄ 1 2 ► at the bottom) and tuned for phones first: 2 columns, then
 * 3/4/5/6 as the viewport grows, every pager target ≥44px.
 */
export function GamesView({
    categoryId,
    sort = 'q',
    label,
    games,
    page,
    totalPages,
    total,
}: {
    categoryId: PlayComboCategoryId;
    sort?: CategorySort;
    label: string;
    games: PlayComboGame[];
    page: number;
    totalPages: number;
    total: number;
}) {
    const { t } = useLanguage();

    const href = (n: number, by: CategorySort) =>
        `/games?category=${categoryId}${by !== 'q' ? `&sort=${by}` : ''}${n > 1 ? `&page=${n}` : ''}`;
    const pageHref = (n: number) => href(n, sort);

    return (
        <main className="min-h-screen bg-background pt-36 transition-colors duration-200 sm:pt-32 lg:pt-24">
            <Navbar />

            <div className="container mx-auto px-4 py-6 lg:px-8">
                <nav aria-label="breadcrumb" className="mb-3 text-sm text-color_text_sec">
                    <Link href="/" className="hover:underline">
                        {t('nav.home')}
                    </Link>
                    <span aria-hidden="true"> › </span>
                    <span aria-current="page" className="font-medium text-color_text">
                        {label}
                    </span>
                </nav>

                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h1 className="text-xl font-bold text-color_text sm:text-2xl lg:text-3xl">
                        {label}
                        <span className="ml-2 text-sm font-normal text-color_text_sec sm:text-base">
                            {total}
                        </span>
                    </h1>
                    <p className="text-sm text-color_text_sec">
                        {t('pagination.page', { n: page })} / {totalPages}
                    </p>
                </div>

                {/* A5: sort choices; the default is Q (then P, then the name). */}
                <nav aria-label={t('games.sortBy')} className="mb-4 flex flex-wrap gap-2">
                    {CATEGORY_SORTS.map((by) => (
                        <Link
                            key={by}
                            href={href(1, by)}
                            aria-current={by === sort ? 'page' : undefined}
                            className={`rounded-full border px-3 py-1.5 text-sm ${by === sort ? 'border-color_text bg-color_reverse text-color_main' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                        >
                            {t(SORT_LABEL[by])}
                        </Link>
                    ))}
                </nav>

                {/* Same mobile-first grid as /play: 2 cols on a phone, growing
                    with the viewport — cards keep their 4:3 covers so the
                    rows never jump while images stream in. */}
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                    {games.map((game) => (
                        <li key={game.id}>
                            <PlayComboCard game={game} />
                        </li>
                    ))}
                </ul>

                {totalPages > 1 && (
                    <nav
                        aria-label={t('play.browseAll', { count: total })}
                        className="mt-8 flex items-center justify-center gap-1.5 sm:gap-2"
                    >
                        <PageArrow href={page > 1 ? pageHref(page - 1) : undefined} direction="prev" label={t('pagination.prev')} />

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                            <Link
                                key={n}
                                href={pageHref(n)}
                                aria-current={n === page ? 'page' : undefined}
                                aria-label={t('pagination.page', { n })}
                                className={`flex h-11 min-w-[44px] items-center justify-center rounded-lg px-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${
                                    n === page
                                        ? 'bg-color_reverse_sec text-color_main'
                                        : 'border border-border_detail bg-color_sec text-color_text hover:bg-color_hover'
                                }`}
                            >
                                {n}
                            </Link>
                        ))}

                        <PageArrow
                            href={page < totalPages ? pageHref(page + 1) : undefined}
                            direction="next"
                            label={t('pagination.next')}
                        />
                    </nav>
                )}
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

/** Prev/next pager button — a Link when there is a target, a disabled twin when not. */
function PageArrow({
    href,
    direction,
    label,
}: {
    href?: string;
    direction: 'prev' | 'next';
    label: string;
}) {
    const glyph = direction === 'prev' ? '‹' : '›';
    const className =
        'flex h-11 w-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec text-lg text-color_text transition hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    if (!href) {
        return (
            <span aria-hidden="true" className={`${className} opacity-40`}>
                {glyph}
            </span>
        );
    }
    return (
        <Link href={href} aria-label={label} className={className}>
            <span aria-hidden="true">{glyph}</span>
        </Link>
    );
}
