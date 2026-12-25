'use client'

import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { localePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';
import { GameTile } from '@/src/components/play/game-tile';
import RecentlyPlayed from '@/src/components/play/recently-played';
import { EducationRail } from '@/src/components/home/education-rail';
import { eduPath, type EduSubject } from '@/src/data/education';
import { GameRail } from '@/src/components/home/game-rail';
import { ChipShipCorner } from '@/src/components/play/chip-ship/chip-ship';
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
 *  - Owner 20/12/2026: the page opens on the games. No visible title, blurb or
 *    own search box (the navbar search is on every page); one chooser, the chip
 *    rail, on every screen; each row's name and game count share one line.
 *  - A category is a filter, not a page. Filtering client-side keeps 444 cards in
 *    one document and makes switching instant; the tradeoff is a heavier first
 *    payload, which is why images are lazy and the grid is capped per category
 *    until "show all".
 *  - These are embedded third-party games; each game's own page says so.
 */

/** First rows per category, rendered on the server; the rest comes from `/api/arcade`. */
export interface ArcadeInitial {
    total: number;
    counts: Partial<Record<PlayComboCategoryId, number>>;
    rows: Partial<Record<PlayComboCategoryId, PlayComboGame[]>>;
}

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

export default function PlayArcade({ initial, education = [] }: { initial: ArcadeInitial; education?: Array<PlayComboGame & { subject: EduSubject }> }) {
    const { t, locale } = useLanguage();
    const [active, setActive] = useState<PlayComboCategoryId | 'all'>('all');

    const counts = new Map(Object.entries(initial.counts));
    const playComboCount = initial.total;
    // Search lives in the navbar (and /search); this page browses by category only.
    const filtered = active !== 'all';
    const results = useArcadeList('', active, filtered);
    const label = (id: PlayComboCategoryId) => categoryLabel(id, t);

    /** Selecting a category keeps whatever is already in the search box. */
    const selectCategory = (id: PlayComboCategoryId | 'all') => {
        setActive(id);
    };

    return (
        <main className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24 transition-colors duration-200">
            <Navbar />
            {/* 9KShip ở góc (chủ dự án 20/12/2026): Chip phóng sao tới các ô game đang thấy;
                thay thẻ "Chip bay tìm Game9K" cũ, để các ô game lên màn hình đầu. */}
            <ChipShipCorner />

            <div className="mx-auto w-full max-w-[1680px] px-4 pb-8 pt-2 sm:pt-4 lg:px-6 2xl:px-8">
                {/* Owner 20/12/2026: the page opens straight on the games. The
                    heading stays for search engines and screen readers only; the
                    visible title, blurb, source note and the page's own search box
                    went (the navbar search covers search on every page). */}
                <h1 className="sr-only">{t('play.title')}</h1>

                {/* "Recently played" sits directly under the heading, before the
                    controls: it is the one block on this page that is about this
                    visitor rather than about the catalogue, so it wins the slot
                    above the fold - and it renders nothing at all until they
                    have actually opened a game. */}
                <RecentlyPlayed />

                {/* "Game giáo dục" (owner, 23/12/2026): right under what the player opened lately; for a new
                    player the first row of the page. Above the chips in both cases, so nothing moves when the
                    recent games arrive, and before "Giải đố". */}
                <EducationRail games={education} />

                {/* Category chips: the one chooser, on every screen. */}
                <nav aria-label={t('play.categoryLabel')} className="mb-6">
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {/* A plain link: each visit lands on a different game, so no prefetch. */}
                        <a
                            href={localePath(active === 'all' ? '/play/random' : `/play/random?category=${active}`, locale)}
                            className="shrink-0 rounded-lg border border-color_accent px-3 py-2 text-sm font-semibold text-color_accent transition-colors hover:bg-color_accent hover:text-white dark:hover:text-background"
                        >
                            <span aria-hidden>🎲 </span>
                            {t('play.random')}
                        </a>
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
                        {education.length > 0 ? (
                            <Link href={eduPath()} className="shrink-0 rounded-lg border border-border_detail bg-color_sec px-3 py-2 text-sm font-medium text-color_text transition-colors hover:bg-color_hover">
                                {t('edu.chip')} · {education.length}
                            </Link>
                        ) : null}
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

                {/* One category's full list, or every category as a row. */}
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
                        <section aria-label={label(active)}>
                            {/* Name and count on one line, like the rails. */}
                            <div className="mb-4 flex items-baseline gap-2">
                                <h2 className="text-xl font-semibold text-color_text">
                                    {label(active)}
                                </h2>
                                <span className="text-sm text-color_text_sec">{t('play.gameCount', { count: results.total })}</span>
                            </div>
                            <Grid games={results.games} />
                            <MoreButton list={results} label={t('play.showMore')} />
                        </section>
                    )
                ) : (
                    // Every category is one swipeable row, in the editorial order:
                    // a browse page of rows, not twelve walls of tiles, so the
                    // whole catalogue fits in a few screens.
                    PLAYCOMBO_CATEGORIES.map((category) => {
                        const first = initial.rows[category.id] ?? [];
                        const count = counts.get(category.id) ?? 0;
                        if (!first.length) return null;
                        return (
                            <GameRail
                                key={category.id}
                                id={`cat-${category.id}`}
                                title={label(category.id)}
                                subtitle={t('play.gameCount', { count })}
                                href={`/games?category=${category.id}`}
                                games={first}
                            />
                        );
                    })
                )}

                {/* Return path: the arcade is a side room, the backlog is the product */}
                <div className="mt-16 border-t border-border_detail pt-8">
                    <Link
                        href="/"
                        className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-color_accent underline underline-offset-4"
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
        // The first game is double size on every screen; the next ones fill in beside it.
        <ul data-testid="tile-grid" className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-9">
            {games.map((game, i) => (
                <li key={game.id} className={i === 0 ? 'col-span-2 row-span-2' : undefined}>
                    <GameTile game={game} priority={i < 5} large={i === 0} className={i === 0 ? 'aspect-auto' : undefined} />
                </li>
            ))}
        </ul>
    );
}
