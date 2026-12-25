'use client';

import dynamic from 'next/dynamic';
import { ChipSideFrame } from '@/src/components/chip-ask/chip-side-frame';
import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { Pager } from '@/src/components/pager';
import { PlayComboCard } from '@/src/components/play/playcombo-card';
import { useLanguage } from '@/src/context/languageContext';
import { categoryLabel, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import type { HomeShelfId } from '@/src/lib/shelves/shared';
import { CATEGORY_SORTS, type CategorySort } from '@/src/lib/shelves/category';
import { lightFirst } from '@/src/lib/shelves/shared';
import { useLightDevice } from '@/src/lib/device/use-light-device';
import { FACT_CHECKED } from '@/src/lib/shelves/games-route';
import type { TranslationKey } from '@/src/constants/translations';

// The player's own card: its code and numbers load after the page, into a box that is already there.
const ChipSideCard = dynamic(() => import('@/src/components/chip-ask/chip-side-card').then((m) => m.ChipSideCard), { ssr: false, loading: () => <ChipSideFrame /> });

const SORT_LABEL: Record<CategorySort, TranslationKey> = { q: 'games.sortQ', new: 'games.sortNew', popular: 'games.sortPopular' };

/**
 * Listing view — every game of one arcade category or of one home shelf, plus
 * numbered pagination, modelled on the `giochi-playcombo` reference (dense grid,
 * ◄ 1 2 ► at the bottom) and tuned for phones first: 2 columns, then
 * 3/4/5/6 as the viewport grows, every pager target ≥44px.
 */
export function GamesView({
    list,
    sort = 'q',
    heading,
    games,
    page,
    totalPages,
    total,
    factChecked = false,
}: {
    /** What is listed: the query that names it, e.g. `category=puzzle` or `shelf=quick`. */
    list: string;
    sort?: CategorySort;
    /** Named on the client, in the player's language: the page itself is cached for everyone. */
    heading: { shelf: HomeShelfId | typeof FACT_CHECKED } | { category: PlayComboCategoryId };
    games: PlayComboGame[];
    page: number;
    totalPages: number;
    total: number;
    /** Some game carries the knowledge label (doc 76): offer the filter. */
    factChecked?: boolean;
}) {
    const { t } = useLanguage();
    // Doc 80: on a light device the light games of this page lead. "Mới nhất" and "Chơi nhiều" are the
    // player's own choice of order, so they stay. globals.css (.fit-grid) paints this order from the start.
    const lead = useLightDevice() && sort === 'q';
    const shown = lead ? lightFirst(games) : games;
    const onlyChecked = 'shelf' in heading && heading.shelf === FACT_CHECKED;
    const label = onlyChecked ? t('kc.badge.title') : 'shelf' in heading ? t(`home.shelf.${heading.shelf}` as TranslationKey) : categoryLabel(heading.category, t);
    const subtitle = onlyChecked ? t('kc.badge.shelf') : 'shelf' in heading ? t(`home.shelf.${heading.shelf}Sub` as TranslationKey) : undefined;

    const href = (n: number, by: CategorySort) =>
        `/games?${list}${by !== 'q' ? `&sort=${by}` : ''}${n > 1 ? `&page=${n}` : ''}`;
    const pageHref = (n: number) => href(n, sort);

    return (
        <main className="min-h-screen bg-background pt-20 transition-colors duration-200 sm:pt-32 lg:pt-24">
            <Navbar />

            <div className="container mx-auto px-4 py-6 lg:px-8">
                {/* Doc 79: from lg the Chip card fills the empty right half of the heading; on phones it is one short block above the games. */}
                <div className="mb-4 lg:grid lg:grid-cols-[minmax(0,1fr)_27rem] lg:items-end lg:gap-x-6">
                    <div className="min-w-0">
                        <nav aria-label="breadcrumb" className="mb-3 text-sm text-color_text_sec">
                            <Link href="/" className="inline-flex min-h-6 items-center hover:underline">
                                {t('nav.home')}
                            </Link>
                            <span aria-hidden="true"> › </span>
                            <span aria-current="page" className="font-medium text-color_text">
                                {label}
                            </span>
                        </nav>

                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h1 className="text-xl font-bold text-color_text sm:text-2xl lg:text-3xl">
                                {label}{' '}
                                <span className="ml-1 text-sm font-normal text-color_text_sec sm:text-base">
                                    {total}
                                </span>
                            </h1>
                            <p className="text-sm text-color_text_sec">
                                {t('pagination.page', { n: page })} / {totalPages}
                            </p>
                        </div>

                        {subtitle ? <p className="mt-1 text-sm text-color_text_sec">{subtitle}</p> : null}

                        {/* A5: sort choices; the default is Q (then P, then the name). */}
                        <nav aria-label={t('games.sortBy')} className="-mx-4 my-4 flex lg:mb-0 gap-2 overflow-x-auto px-4 scrollbar-hide sm:mx-0 sm:flex-wrap sm:px-0">
                            {CATEGORY_SORTS.map((by) => (
                                <Link
                                    key={by}
                                    href={href(1, by)}
                                    aria-current={by === sort ? 'page' : undefined}
                                    className={`flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm ${by === sort ? 'border-color_accent bg-color_accent font-semibold text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                                >
                                    {t(SORT_LABEL[by])}
                                </Link>
                            ))}
                            {factChecked && !onlyChecked ? (
                                <Link href={`/games?shelf=${FACT_CHECKED}`} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border_detail px-4 text-sm text-color_text hover:bg-color_hover">
                                    <span aria-hidden>✓</span>
                                    {t('kc.badge.title')}
                                </Link>
                            ) : null}
                        </nav>
                    </div>
                    <ChipSideCard />
                </div>

                {/* Same mobile-first grid as /play: 2 cols on a phone, growing
                    with the viewport — cards keep their 4:3 covers so the
                    rows never jump while images stream in. */}
                <ul className={`${sort === 'q' ? 'fit-grid ' : ''}grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6`}>
                    {shown.map((game, i) => (
                        <li key={game.id} data-fit={game.fit}>
                            <PlayComboCard game={game} priority={i < 4} />
                        </li>
                    ))}
                </ul>

                <Pager page={page} totalPages={totalPages} href={pageHref} label={t('play.browseAll', { count: total })} />
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
