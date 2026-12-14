'use client'

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import { PlayComboCard, PlayComboSourceBadge } from '@/src/components/play/playcombo-card';
import RecentlyPlayed from '@/src/components/play/recently-played';
import { SearchIcon } from '@/src/components/svg/search-icon';
import {
    PLAYCOMBO_CATEGORIES,
    categoryLabel,
    type PlayComboCategoryId,
} from '@/src/data/playcombo';
import { playComboGames, playComboCount } from '@/src/data/playcombo-games';

/**
 * The arcade: every PlayCombo game, grouped by category, with the categories
 * above the fold.
 *
 * Layout decisions worth knowing:
 *  - Search sits *first*, then the category chooser, then the chip rail. The
 *    brief (and the reference portal) put the query box before the taxonomy,
 *    because typing a title is the most direct route to one game; the choice of
 *    shelf is the second.
 *  - Changing the category must not touch what was typed. Clearing the field on
 *    every select change meant a visitor who narrowed to "candy" and then picked
 *    a shelf had to retype the query - so the two controls now compose instead
 *    of resetting each other.
 *  - A category is a filter, not a page. Filtering client-side keeps 444 cards in
 *    one document and makes switching instant; the tradeoff is a heavier first
 *    payload, which is why images are lazy and the grid is capped per category
 *    until "show all".
 *  - The source is stated on the page, not implied: these are embedded
 *    third-party games and they are *not* part of the IGDB backlog.
 */

/**
 * Result order for a query, the same rule the navbar dropdown and `/search` use
 * (`searchArcadeGames`): a title match is what the visitor means, a description
 * match is a bonus, and the two are never interleaved.
 *
 * This page used to use a plain `includes` over the title *and* the description
 * with no ordering, so searching "candy" listed "Baby Panda Kids Crafts DIY"
 * above the Candy titles - it merely mentions candy canes in a paragraph. The
 * count is the same either way; what was wrong was the order.
 */
const RANK = { titleStart: 0, titleWord: 1, title: 2, description: 3 } as const;

const fold = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

function searchGames(query: string, category: PlayComboCategoryId | 'all') {
    const needle = fold(query.trim());
    const inCategory = (game: (typeof playComboGames)[number]) =>
        category === 'all' || game.category === category;

    if (!needle) {
        return playComboGames.filter(inCategory).map((game) => ({ game, rank: -1 }));
    }

    const hits: Array<{ game: (typeof playComboGames)[number]; rank: number }> = [];
    for (const game of playComboGames) {
        if (!inCategory(game)) continue;
        const title = fold(game.title);
        let rank: number;
        if (title.startsWith(needle)) rank = RANK.titleStart;
        else if (title.includes(` ${needle}`)) rank = RANK.titleWord;
        else if (title.includes(needle)) rank = RANK.title;
        else if (fold(game.description).includes(needle)) rank = RANK.description;
        else continue;
        hits.push({ game, rank });
    }

    // Stable within a rank: the catalogue order is alphabetical per category, so
    // equal-rank hits stay predictable instead of shuffling between renders.
    hits.sort((a, b) => a.rank - b.rank);
    return hits;
}

export default function PlayArcade() {
    const { t, locale } = useLanguage();
    const [active, setActive] = useState<PlayComboCategoryId | 'all'>('all');
    const [query, setQuery] = useState('');
    const [expanded, setExpanded] = useState<PlayComboCategoryId | null>(null);

    const counts = useMemo(() => {
        const map = new Map<string, number>();
        for (const game of playComboGames) {
            map.set(game.category, (map.get(game.category) ?? 0) + 1);
        }
        return map;
    }, []);

    const results = useMemo(() => searchGames(query, active), [query, active]);
    const isSearching = query.trim().length > 0;
    const label = (id: PlayComboCategoryId) => categoryLabel(id, t, locale);

    /** Selecting a category keeps whatever is already in the search box. */
    const selectCategory = (id: PlayComboCategoryId | 'all') => {
        setActive(id);
        setExpanded(null);
    };

    return (
        <main className="min-h-screen bg-background pt-36 sm:pt-32 lg:pt-24 transition-colors duration-200">
            <Navbar />

            <div className="container mx-auto px-4 lg:px-8 py-8">
                {/* Heading. No eyebrow label, no tracked capitals - those are the
                    two tells the design floor rules out. */}
                <header className="mb-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h1 className="text-3xl lg:text-4xl font-bold text-color_text">
                            {t('play.title')}
                        </h1>
                        <PlayComboSourceBadge />
                    </div>
                    <p className="mt-3 max-w-3xl text-color_text_sec">
                        {t('play.subtitle', { count: playComboCount })}
                    </p>
                    <p className="mt-2 text-sm text-color_text_sec">
                        {t('play.externalNote')}
                    </p>
                </header>

                {/* "Recently played" sits directly under the heading, before the
                    controls: it is the one block on this page that is about this
                    visitor rather than about the catalogue, so it wins the slot
                    above the fold - and it renders nothing at all until they
                    have actually opened a game. */}
                <RecentlyPlayed />

                {/* 1 + 2. Search and category chooser, side by side on one
                    row: search first, then the <select>. The label text was
                    dropped on purpose - the placeholder and the select's own
                    option text identify both controls, and the visible words
                    are now the user's own query and the choice. The <select>
                    keeps an aria-label so the control is still named for
                    assistive tech. The rail stays below for pointer users
                    because it shows the counts and switches in one click; both
                    read and write `active`, so they cannot disagree. */}
                <div className="mb-4 flex flex-wrap items-center gap-2 sm:flex-nowrap">
                    <label htmlFor="play-search" className="sr-only">
                        {t('play.searchPlaceholder')}
                    </label>
                    <div className="relative min-w-0 flex-1">
                        <input
                            id="play-search"
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder={t('play.searchPlaceholder')}
                            className="w-full rounded-lg border border-border_detail bg-color_sec py-3 pl-11 pr-4 text-color_text focus:border-border_detail_sec focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent focus:ring-2 focus:ring-color_accent/20"
                        />
                        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 fill-color_icons" />
                    </div>
                    <div className="relative w-full sm:w-auto sm:shrink-0">
                        <select
                            id="play-category"
                            value={active}
                            aria-label={t('play.chooseCategory')}
                            onChange={(event) => selectCategory(event.target.value as PlayComboCategoryId | 'all')}
                            className="w-full appearance-none rounded-lg border border-border_detail bg-color_sec py-3 pl-4 pr-11 text-color_text transition-colors hover:bg-color_hover focus:border-border_detail_sec focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent focus:ring-2 focus:ring-color_accent/20 sm:w-auto sm:max-w-[16rem]"
                        >
                            <option value="all">
                                {t('play.chooseCategoryAll', { count: playComboCount })}
                            </option>
                            {PLAYCOMBO_CATEGORIES.map((category) => {
                                const count = counts.get(category.id) ?? 0;
                                if (!count) return null;
                                return (
                                    <option key={category.id} value={category.id}>
                                        {label(category.id)} ({count})
                                    </option>
                                );
                            })}
                        </select>
                        <ChevronDownIcon />
                    </div>
                </div>

                {/* 3. Same choice as chips, at the top by design. */}
                <nav aria-label={t('play.categoryLabel')} className="mb-6">
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        <button
                            type="button"
                            onClick={() => selectCategory('all')}
                            aria-pressed={active === 'all'}
                            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium border transition-colors ${
                                active === 'all'
                                    ? 'bg-color_accent text-white dark:text-background border-color_accent'
                                    : 'bg-color_sec text-color_text border-border_detail hover:bg-color_hover'
                            }`}
                        >
                            {t('play.allGames')} · {playComboCount}
                        </button>
                        {PLAYCOMBO_CATEGORIES.map((category) => {
                            const count = counts.get(category.id) ?? 0;
                            if (!count) return null;
                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => selectCategory(category.id)}
                                    aria-pressed={active === category.id}
                                    className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium border transition-colors ${
                                        active === category.id
                                            ? 'bg-color_accent text-white dark:text-background border-color_accent'
                                            : 'bg-color_sec text-color_text border-border_detail hover:bg-color_hover'
                                    }`}
                                >
                                    {label(category.id)} · {count}
                                </button>
                            );
                        })}
                    </div>
                </nav>

                {/* The two controls compose: the same renderer answers "a query
                    inside a category", "a query across everything", and "no
                    query, one shelf". */}
                {isSearching || active !== 'all' ? (
                    results.length === 0 ? (
                        <p role="status" className="py-16 text-center text-color_text_sec">
                            {t('play.noResults')}
                        </p>
                    ) : (
                        <section
                            aria-label={
                                isSearching
                                    ? t('play.searchPlaceholder')
                                    : active === 'all'
                                      ? t('play.allGames')
                                      : label(active)
                            }
                        >
                            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                                <h2 className="text-xl font-semibold text-color_text">
                                    {isSearching
                                        ? t('play.resultsFor', { count: results.length, term: query.trim() })
                                        : active === 'all'
                                          ? t('play.allGames')
                                          : label(active)}
                                </h2>
                                <span className="text-sm text-color_text_sec">
                                    {isSearching && active !== 'all'
                                        ? `${t('play.gameCount', { count: results.length })} · ${label(active)}`
                                        : t('play.gameCount', { count: results.length })}
                                </span>
                            </div>
                            <Grid games={results.map((hit) => hit.game)} />
                        </section>
                    )
                ) : (
                    // Every category gets its own row, in the editorial order.
                    PLAYCOMBO_CATEGORIES.map((category) => {
                        const games = playComboGames.filter((game) => game.category === category.id);
                        if (!games.length) return null;
                        const isExpanded = expanded === category.id;
                        const shown = isExpanded ? games : games.slice(0, 12);
                        return (
                            <section key={category.id} className="mb-12" aria-labelledby={`cat-${category.id}`}>
                                <div className="mb-4 flex items-baseline justify-between gap-3">
                                    <h2 id={`cat-${category.id}`} className="text-xl font-semibold text-color_text">
                                        {label(category.id)}
                                    </h2>
                                    <span className="text-sm text-color_text_sec">
                                        {t('play.gameCount', { count: games.length })}
                                    </span>
                                </div>
                                <Grid games={shown} />
                                {games.length > 12 && (
                                    <button
                                        type="button"
                                        onClick={() => setExpanded(isExpanded ? null : category.id)}
                                        className="mt-4 rounded-lg border border-border_detail px-4 py-2 text-sm font-medium text-color_text transition-colors duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                                    >
                                        {isExpanded
                                            ? t('play.showLess')
                                            : t('play.browseAll', { count: games.length })}
                                    </button>
                                )}
                            </section>
                        );
                    })
                )}

                {/* Return path: the arcade is a side room, the backlog is the product */}
                <div className="mt-16 border-t border-border_detail pt-8">
                    <p className="text-sm text-color_text_sec">{t('play.sourceIgdb')}</p>
                    <Link
                        href="/"
                        className="mt-2 inline-block text-sm font-medium text-color_accent underline underline-offset-4"
                    >
                        {t('play.backToCatalog')}
                    </Link>
                </div>
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}

/**
 * Chevron for the native <select>, which hides its own arrow once
 * `appearance-none` is applied. Purely decorative, so it is hidden from AT.
 */
function ChevronDownIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 fill-color_icons"
        >
            <path d="M12 15.5 5.5 9l1.4-1.4 5.1 5.1 5.1-5.1L18.5 9z" />
        </svg>
    );
}

function Grid({ games }: { games: readonly { id: string; title: string; url: string; image: string; description: string; category: PlayComboCategoryId }[] }) {
    return (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {games.map((game) => (
                <li key={game.id}>
                    <PlayComboCard game={game} />
                </li>
            ))}
        </ul>
    );
}
