'use client'

import { useEffect, useState } from 'react';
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
    type PlayComboGame,
} from '@/src/data/playcombo';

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

/** First rows per category, rendered on the server; the rest comes from `/api/arcade`. */
export interface ArcadeInitial {
    total: number;
    counts: Partial<Record<PlayComboCategoryId, number>>;
    rows: Partial<Record<PlayComboCategoryId, PlayComboGame[]>>;
}

const ROW_SIZE = 12;
const PAGE_SIZE = 60;

interface ArcadeList {
    games: PlayComboGame[];
    total: number;
    loading: boolean;
    more: () => void;
}

/**
 * One list from `/api/arcade` (a query, a category or both), a page at a time.
 * Search uses the same title-first rule as the navbar and `/search`, on the
 * server, because the 2,000-game catalogue no longer ships to the browser.
 */
function useArcadeList(query: string, category: PlayComboCategoryId | 'all', enabled: boolean): ArcadeList {
    const [state, setState] = useState<{ key: string; games: PlayComboGame[]; total: number; loading: boolean }>({ key: '', games: [], total: 0, loading: false });
    const term = query.trim();
    const key = enabled ? `${term}|${category}` : '';

    const load = (offset: number, signal?: AbortSignal) => {
        const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
        if (term) params.set('q', term);
        if (category !== 'all') params.set('category', category);
        setState((s) => ({ ...s, key, loading: true, ...(offset === 0 && s.key !== key ? { games: [], total: 0 } : {}) }));
        fetch(`/api/arcade?${params}`, { signal })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then((data: { total: number; games: PlayComboGame[] }) =>
                setState((s) => (s.key !== key ? s : { key, total: data.total, games: offset === 0 ? data.games : [...s.games, ...data.games], loading: false }))
            )
            .catch((error: unknown) => {
                if ((error as Error).name !== 'AbortError') setState((s) => (s.key !== key ? s : { ...s, loading: false }));
            });
    };

    useEffect(() => {
        if (!enabled) return;
        const controller = new AbortController();
        const timer = setTimeout(() => load(0, controller.signal), term ? 200 : 0);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const current = state.key === key;
    return {
        games: current ? state.games : [],
        total: current ? state.total : 0,
        loading: !current || state.loading,
        more: () => load(current ? state.games.length : 0),
    };
}

export default function PlayArcade({ initial }: { initial: ArcadeInitial }) {
    const { t, locale } = useLanguage();
    const [active, setActive] = useState<PlayComboCategoryId | 'all'>('all');
    const [query, setQuery] = useState('');
    const [expanded, setExpanded] = useState<PlayComboCategoryId | null>(null);

    const counts = new Map(Object.entries(initial.counts));
    const playComboCount = initial.total;
    const isSearching = query.trim().length > 0;
    const filtered = isSearching || active !== 'all';
    const results = useArcadeList(query, active, filtered);
    const expandedList = useArcadeList('', expanded ?? 'all', !filtered && expanded !== null);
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
                {filtered ? (
                    results.loading && results.games.length === 0 ? (
                        <p role="status" className="py-16 text-center text-color_text_sec">
                            {t('play.loading')}
                        </p>
                    ) : results.total === 0 ? (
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
                                        ? t('play.resultsFor', { count: results.total, term: query.trim() })
                                        : active === 'all'
                                          ? t('play.allGames')
                                          : label(active)}
                                </h2>
                                <span className="text-sm text-color_text_sec">
                                    {isSearching && active !== 'all'
                                        ? `${t('play.gameCount', { count: results.total })} · ${label(active)}`
                                        : t('play.gameCount', { count: results.total })}
                                </span>
                            </div>
                            <Grid games={results.games} />
                            <MoreButton list={results} label={t('play.showMore')} />
                        </section>
                    )
                ) : (
                    // Every category gets its own row, in the editorial order.
                    PLAYCOMBO_CATEGORIES.map((category) => {
                        const first = initial.rows[category.id] ?? [];
                        const count = counts.get(category.id) ?? 0;
                        if (!first.length) return null;
                        const isExpanded = expanded === category.id;
                        const shown = isExpanded && expandedList.games.length ? expandedList.games : first;
                        return (
                            <section key={category.id} className="mb-12" aria-labelledby={`cat-${category.id}`}>
                                <div className="mb-4 flex items-baseline justify-between gap-3">
                                    <h2 id={`cat-${category.id}`} className="text-xl font-semibold text-color_text">
                                        {label(category.id)}
                                    </h2>
                                    <span className="text-sm text-color_text_sec">
                                        {t('play.gameCount', { count })}
                                    </span>
                                </div>
                                <Grid games={shown} />
                                {isExpanded ? <MoreButton list={expandedList} label={t('play.showMore')} /> : null}
                                {count > ROW_SIZE && (
                                    <button
                                        type="button"
                                        onClick={() => setExpanded(isExpanded ? null : category.id)}
                                        className="mt-4 rounded-lg border border-border_detail px-4 py-2 text-sm font-medium text-color_text transition-colors duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                                    >
                                        {isExpanded
                                            ? t('play.showLess')
                                            : t('play.browseAll', { count })}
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

/** "Xem thêm" for a list that has more pages on the server. */
function MoreButton({ list, label }: { list: ArcadeList; label: string }) {
    if (list.games.length === 0 || list.games.length >= list.total) return null;
    return (
        <button
            type="button"
            onClick={list.more}
            disabled={list.loading}
            className="mt-4 rounded-lg border border-border_detail px-4 py-2 text-sm font-medium text-color_text transition-colors duration-200 hover:bg-color_hover disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
        >
            {label} ({list.games.length}/{list.total})
        </button>
    );
}

function Grid({ games }: { games: readonly PlayComboGame[] }) {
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
