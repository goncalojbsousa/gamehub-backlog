'use client'

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { useLanguage } from '@/src/context/languageContext';
import { PlayComboCard, PlayComboSourceBadge } from '@/src/components/play/playcombo-card';
import RecentlyPlayed from '@/src/components/play/recently-played';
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
 *  - Categories are a sticky rail, not a dropdown: the brief is that the
 *    taxonomy sits at the top, so it stays reachable while the grid scrolls.
 *  - A category is a filter, not a page. Filtering client-side keeps 444 cards in
 *    one document and makes switching instant; the tradeoff is a heavier first
 *    payload, which is why images are lazy and the grid is capped per category
 *    until "show all".
 *  - The source is stated on the page, not implied: these are embedded
 *    third-party games and they are *not* part of the IGDB backlog.
 */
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

    const searched = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return null;
        return playComboGames.filter(
            (game) =>
                game.title.toLowerCase().includes(needle) ||
                game.description.toLowerCase().includes(needle)
        );
    }, [query]);

    const label = (id: PlayComboCategoryId) => categoryLabel(id, t, locale);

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
                    category rail: it is the one block on this page that is about
                    this visitor rather than about the catalogue, so it wins the
                    slot above the fold - and it renders nothing at all until
                    they have actually opened a game. */}
                <RecentlyPlayed />

                {/* Category chooser.
                    Two controls for the same state on purpose:
                      - the <select> is the one the reference portal opens with
                        ("Chọn thể loại"), and it is the only workable control
                        on a phone, where 15 chips in a horizontal rail hide
                        most of themselves off-screen;
                      - the rail stays for pointer users, because it shows the
                        counts and switches in one click.
                    Both read and write `active`, so they cannot disagree. */}
                <div className="mb-4">
                    <label
                        htmlFor="play-category"
                        className="mb-2 block text-sm font-medium text-color_text"
                    >
                        {t('play.chooseCategory')}
                    </label>
                    <div className="relative max-w-xl">
                        <select
                            id="play-category"
                            value={active}
                            onChange={(event) => {
                                setActive(event.target.value as PlayComboCategoryId | 'all');
                                setQuery('');
                            }}
                            className="w-full appearance-none rounded-lg border border-border_detail bg-color_sec px-4 py-3 pr-11 text-color_text transition-colors hover:bg-color_hover focus:border-border_detail_sec focus:outline-none focus:ring-2 focus:ring-color_accent/20"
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

                {/* Same choice as chips, at the top by design */}
                <nav aria-label={t('play.categoryLabel')} className="mb-6">
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        <button
                            type="button"
                            onClick={() => { setActive('all'); setQuery(''); }}
                            aria-pressed={active === 'all' && !query}
                            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium border transition-colors ${
                                active === 'all' && !query
                                    ? 'bg-color_accent text-white border-color_accent'
                                    : 'bg-color_sec text-color_text border-border_detail hover:bg-color_hover'
                            }`}
                        >
                            {t('play.allGames')} · {playComboCount}
                        </button>
                        {PLAYCOMBO_CATEGORIES.map((category) => {
                            const count = counts.get(category.id) ?? 0;
                            if (!count) return null;
                            const selected = active === category.id && !query;
                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => { setActive(category.id); setQuery(''); }}
                                    aria-pressed={selected}
                                    className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium border transition-colors ${
                                        selected
                                            ? 'bg-color_accent text-white border-color_accent'
                                            : 'bg-color_sec text-color_text border-border_detail hover:bg-color_hover'
                                    }`}
                                >
                                    {label(category.id)} · {count}
                                </button>
                            );
                        })}
                    </div>
                </nav>

                {/* Search sits under the rail: it narrows whatever is on screen */}
                <div className="mb-8">
                    <label htmlFor="play-search" className="sr-only">
                        {t('play.searchPlaceholder')}
                    </label>
                    <input
                        id="play-search"
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={t('play.searchPlaceholder')}
                        className="w-full max-w-xl rounded-lg border border-border_detail bg-color_sec px-4 py-3 text-color_text focus:border-border_detail_sec focus:outline-none focus:ring-2 focus:ring-color_accent/20"
                    />
                </div>

                {searched ? (
                    searched.length === 0 ? (
                        <p role="status" className="py-16 text-center text-color_text_sec">
                            {t('play.noResults')}
                        </p>
                    ) : (
                        <section aria-label={t('play.searchPlaceholder')}>
                            <p className="mb-4 text-sm text-color_text_sec">
                                {t('play.gameCount', { count: searched.length })}
                            </p>
                            <Grid games={searched} />
                        </section>
                    )
                ) : active === 'all' ? (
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
                ) : (
                    <section aria-label={label(active)}>
                        <div className="mb-4 flex items-baseline justify-between gap-3">
                            <h2 className="text-xl font-semibold text-color_text">{label(active)}</h2>
                            <span className="text-sm text-color_text_sec">
                                {t('play.gameCount', { count: counts.get(active) ?? 0 })}
                            </span>
                        </div>
                        <Grid games={playComboGames.filter((game) => game.category === active)} />
                    </section>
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
