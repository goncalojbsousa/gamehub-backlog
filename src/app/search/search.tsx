'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Footer } from "@/src/components/footer";
import { GameCard } from "@/src/components/game-card";
import { Navbar } from "@/src/components/navbar/navbar";
import { ErrorIcon } from "@/src/components/svg/alert/error-icon";
import Filters from "@/src/components/filters";
import { SearchIcon } from "@/src/components/svg/search-icon";
import { FiltersIcon } from "@/src/components/svg/filter-icon";
import { getCoverImageUrl } from "@/src/utils/utils";
import { useGameStatusOptimized } from "@/src/hooks/useGameStatusOptimized";
import { useLanguage } from "@/src/context/languageContext";
import { targetKey } from '@/src/lib/gameTarget';
import Link from "next/link";
import IgdbUnavailable from '@/src/components/home/igdb-unavailable';
import { cardImageUrl, categoryLabel, type PlayComboGame } from '@/src/data/playcombo';
import { groupArcadeByCategory } from '@/src/lib/arcadeGroups';
import { looksLikeIntent, type GamePlan } from '@/src/lib/gamePlanIntent';
import { GamePlanPanel } from '@/src/components/search/game-plan-panel';

interface SearchPageProps {
    term?: string;
    /** Shared-plan context line (`&note=`), rendered inert above the plan. */
    note?: string | null;
    games?: Game[];
    /** IGDB could not be reached: `games` is empty because it is unknown, not because nothing matched. */
    igdbFailed?: boolean;
    /** Instant-play hits, resolved on the server before the IGDB request runs. */
    arcadeGames?: PlayComboGame[];
    /** Game Plan for an intent-like term, built on the server. */
    plan?: GamePlan | null;
    initialFilters: {
        genres: string[];
        themes: string[];
        platforms: string[];
        perspectives: string[];
        gameModes: string[];
    };
}

export const SearchPage: React.FC<SearchPageProps> = ({ term, note = null, games, igdbFailed = false, arcadeGames = [], plan = null, initialFilters }) => {
    const [searchTerm, setSearchTerm] = useState(term || "");
    const [selectedFilters, setSelectedFilters] = useState(initialFilters);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const router = useRouter();
    const { t, locale } = useLanguage();

    // Grouped so the arcade block reads like the arcade page instead of one
    // undifferentiated wall, and empty categories are already dropped.
    const arcadeGroups = groupArcadeByCategory(arcadeGames);
    
    const resultCount = (games?.length ?? 0) + arcadeGames.length;

    // Get game IDs for status tracking
    const gameIds = games ? games.map(game => game.id) : [];
    
    // Use the optimized game status hook
    const { gameStatuses } = useGameStatusOptimized(gameIds);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            const filterParams = Object.entries(selectedFilters)
                .filter(([_, values]) => values.length > 0)
                .map(([key, values]) => `${key}=${values.join(',')}`)
                .join('&');
            const searchUrl = `/search?term=${encodeURIComponent(searchTerm.trim())}${filterParams ? '&' + filterParams : ''}`;
            router.push(searchUrl);
        }
    };

    const handleFilterChange = (filterType: keyof typeof selectedFilters, value: string) => {
        setSelectedFilters(prev => {
            const newFilters = { ...prev };
            if (newFilters[filterType].includes(value)) {
                newFilters[filterType] = newFilters[filterType].filter(v => v !== value);
            } else {
                newFilters[filterType] = [...newFilters[filterType], value];
            }
            return newFilters;
        });
    };

    // Background style similar to home page
    const mainStyle = {
        backgroundImage: `
            linear-gradient(to bottom, var(--gradient-start), var(--background)),
            url(/login-bg.webp)
        `,
        backgroundSize: '100% 1200px',
        backgroundPosition: 'center top',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'var(--background)',
    };

    return (
        <main className="transition-colors duration-200 pt-36 sm:pt-32 lg:pt-24 relative min-h-screen bg-background" style={mainStyle}>
            <Navbar />

            {/* Hero Section with Search */}
            <div className="relative overflow-hidden">

                <div className="relative z-10">
                    <div className="container mx-auto px-4 lg:px-8 py-8">
                        {/* Search Header */}
                        <div className="bg-color_sec rounded-xl p-5 shadow-lg border border-border_detail relative overflow-hidden mb-8 sm:p-8">
                            {/* Background Image Overlay */}
                            {games && games.length > 0 && (
                                <div className="absolute top-0 right-0 w-1/3 h-full opacity-10">
                                    <div
                                        className="absolute top-0 right-0 w-full h-full bg-cover bg-center rounded-xl"
                                        style={{
                                            backgroundImage: `url(${getCoverImageUrl(`https://${games[0]?.screenshots?.[0]?.url || ''}`)})`,
                                        }}
                                    ></div>
                                </div>
                            )}
                            
                            {/* Content */}
                            <div className="relative z-10">
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-color_text mb-6">
                                    {t('search.title')}
                                </h1>
                                
                                {/* Search Form */}
                                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                                    <div className="flex-1 relative">
                                        <input
                                            id="plan-search-input"
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            placeholder={t('search.placeholder')}
                                            className="w-full p-4 pl-12 rounded-lg bg-color_main border border-border_detail transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent focus:border-input_detail text-color_text placeholder-color_text_sec"
                                        />
                                        <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 fill-color_icons w-5 h-5" />
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="w-full px-8 py-4 bg-color_reverse_sec text-color_main rounded-lg hover:bg-color_reverse transition duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 sm:w-auto"
                                    >
                                        {t('search.button')}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                                        className="px-6 py-4 bg-color_sec border border-border_detail text-color_text rounded-lg hover:bg-color_hover filter-button-hover font-medium shadow-lg hidden sm:block lg:hidden"
                                    >
                                        <FiltersIcon className="fill-color_icons w-5 h-5" />
                                    </button>
                                </form>

                                {/* Search Results Summary. Left out when IGDB failed and
                                    nothing else matched: "no games match" would be a claim
                                    we cannot make, and the notice below says what happened. */}
                                {term && !(igdbFailed && resultCount === 0) && (
                                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-color_text_sec text-sm">
                                                {/* The count is the sum of what the page actually
                                                    shows: arcade hits plus IGDB hits. Reporting only
                                                    the IGDB number would have said "no results" above a
                                                    block of visible ones. */}
                                                {/* Same wording as the navbar dropdown: a
                                                    server-rendered page cannot know that a title
                                                    does not exist anywhere, and this line used to
                                                    state exactly that. */}
                                                {resultCount > 0 ? (
                                                    <>
                                                        {t('search.resultsFor', { count: resultCount, term })}
                                                    </>
                                                ) : (
                                                    /* 0 results means the search is over (results are
                                                        server-rendered, so there is no pending phase to
                                                        report). The old "still searching" line was a lie —
                                                        design S11. */
                                                    <>{t('search.noResultsLine', { term })}</>
                                                )}
                                            </span>
                                        </div>
                                        {resultCount > 0 && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-color_text_sec bg-color_main px-2 py-1 rounded-full">
                                                    {t('search.filtersActive', { count: Object.values(selectedFilters).reduce((total, filters) => total + filters.length, 0) })}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile/Tablet Filters Modal */}
            <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden transition duration-300 ${isFiltersOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className={`absolute right-0 top-0 h-full w-full max-w-sm bg-color_main shadow-2xl transition-transform duration-300 filter-modal-enter ${isFiltersOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-border_detail">
                            <h2 className="text-2xl font-bold text-color_text">{t('search.filters')}</h2>
                            <button
                                onClick={() => setIsFiltersOpen(false)}
                                className="text-2xl text-color_text hover:text-color_text_sec transition-colors p-2"
                            >
                                &times;
                            </button>
                        </div>
                        
                        {/* Filters Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            <Filters selectedFilters={selectedFilters} handleFilterChange={handleFilterChange} />
                        </div>
                        
                        {/* Footer */}
                        <div className="p-6 border-t border-border_detail">
                            <button
                                onClick={() => setIsFiltersOpen(false)}
                                className="w-full py-3 bg-color_reverse_sec text-color_main rounded-lg hover:bg-color_reverse transition duration-200 font-medium"
                            >
                                {t('search.applyFilters')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Intent-to-Game-Plan (charter §8.1) ─────────────────────
                Rendered only when the term reads as a goal, a verse or a
                family context rather than a game title, so "candy crush"
                never gets a plan and "bé7 tuổi sợ bảng cửu chương" always
                does. Sits above both result sources on purpose: the plan is
                the answer to a goal query, the shelves below are backups. */}
            {term && looksLikeIntent(term) && (
                <div className="container mx-auto px-4 lg:px-8 pt-4">
                    <GamePlanPanel term={term} note={note} plan={plan} />
                </div>
            )}

            {/* Main Content */}
            <div className="relative z-10">
                <div className="container mx-auto px-4 lg:px-8 py-4">
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Desktop Filters Sidebar */}
                        <div className="hidden lg:block w-80 flex-shrink-0">
                            <div className="bg-color_sec rounded-xl p-6 shadow-lg border border-border_detail sticky top-24 animate-slide-in-up">
                                <h2 className="text-xl font-bold mb-6 text-color_text">{t('search.filters')}</h2>
                                <Filters selectedFilters={selectedFilters} handleFilterChange={handleFilterChange} />
                            </div>
                        </div>

                        {/* Floating Filters Button for Mobile Only */}
                        <div className="fixed bottom-6 right-6 z-40 sm:hidden">
                            <button
                                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                                className="bg-color_reverse_sec text-color_main p-4 rounded-full shadow-lg filter-button-hover relative floating-button-pulse"
                                title={t('search.openFilters')}
                            >
                                <FiltersIcon className="fill-color_main w-6 h-6" />
                                {/* Active Filters Indicator */}
                                {Object.values(selectedFilters).some(filters => filters.length > 0) && (
                                    <span className="absolute -top-2 -right-2 bg-color_accent text-color_main text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center filter-checkbox-enter">
                                        {Object.values(selectedFilters).reduce((total, filters) => total + filters.length, 0)}
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* Games Results */}
                        <div className="flex-1">
                            {/* Above the hits, not in the IGDB grid's place: that spot can
                                be several screens down, under the arcade block. */}
                            {igdbFailed && (
                                <div role="status" className="mb-8 rounded-xl border border-border_detail bg-color_sec px-4 py-3 text-sm text-color_text">
                                    <IgdbUnavailable
                                        titleKey="search.igdbUnavailableTitle"
                                        textKey="search.igdbUnavailableText"
                                    />
                                </div>
                            )}

                            {/* ── Fast source first ───────────────────────────────
                                The arcade block sits above the IGDB grid because it is
                                the source that can answer immediately: its 444 games
                                are a static module already in this bundle, while the
                                IGDB grid above the fold is the product of an
                                authenticated API round trip. Same rule as the navbar
                                dropdown, so the two surfaces agree.

                                Provenance is stated in the heading rather than left to
                                the card style, and the category heading is reused so a
                                visitor recognises these as the same games as /play. */}
                            {arcadeGroups.length > 0 && (
                                <section className="mb-10 animate-slide-in-up" aria-labelledby="search-arcade-title">
                                    <div className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6">
                                        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                                            <h2 id="search-arcade-title" className="text-xl font-bold text-color_text">
                                                {t('search.arcadeTitle')}
                                            </h2>
                                            <span className="text-sm text-color_text_sec">
                                                {t('search.arcadeCount', { count: arcadeGames.length })}
                                            </span>
                                        </div>
                                        <p className="mb-5 max-w-3xl text-sm text-color_text_sec">
                                            {t('play.sourceArcade')}
                                        </p>

                                        {arcadeGroups.map((group) => (
                                            <div key={group.category} className="mb-5 last:mb-0">
                                                <h3 className="mb-2 text-base font-semibold text-color_text">
                                                    {categoryLabel(group.category, t, locale)}
                                                </h3>
                                                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
                                                    {group.games.map((game) => (
                                                        <li key={game.id}>
                                                            <Link
                                                                href={`/play/${game.id}`}
                                                                className="group block overflow-hidden rounded-lg border border-border_detail bg-color_main transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                                                            >
                                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                                <img
                                                                    src={cardImageUrl(game.image, 320)}
                                                                    alt=""
                                                                    width={320}
                                                                    height={240}
                                                                    loading="lazy"
                                                                    decoding="async"
                                                                    className="aspect-[4/3] w-full object-cover"
                                                                    draggable={false}
                                                                />
                                                                <span className="line-clamp-2 block px-2 py-2 text-sm font-semibold text-color_text">
                                                                    {game.title}
                                                                </span>
                                                            </Link>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* ── Slower source, labelled ───────────────────────── */}
                            {games && games.length > 0 ? (
                                <div className="animate-slide-in-up">
                                    {arcadeGroups.length > 0 && (
                                        <h2 className="mb-4 text-xl font-bold text-color_text">{t('search.igdbTitle')}</h2>
                                    )}
                                    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                                        {games.map(game => {
                                            const statusKey = targetKey({ source: 'IGDB', gameId: game.id });
                                            const userGameStatus = gameStatuses[statusKey] ? { status: gameStatuses[statusKey] } : null;
                                            return (
                                                <GameCard 
                                                    key={game.id} 
                                                    game={game} 
                                                    userGameStatus={userGameStatus}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : igdbFailed ? null : term && arcadeGroups.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 animate-slide-in-up sm:py-16">
                                    <div className="w-full max-w-md rounded-xl border border-border_detail bg-color_sec p-6 text-center shadow-lg sm:p-8">
                                        <ErrorIcon className="fill-color_icons w-16 h-16 mx-auto mb-4" />
                                        <h3 className="text-xl font-bold text-color_text mb-2">{t('search.noGamesTitle')}</h3>
                                        <p className="text-color_text_sec mb-4">
                                            {t('search.noGamesText', { term })}
                                        </p>
                                        <button
                                            onClick={() => {
                                                setSearchTerm("");
                                                router.push("/search");
                                            }}
                                            className="px-6 py-3 bg-color_reverse_sec text-color_main rounded-lg hover:bg-color_reverse transition duration-200 font-medium"
                                        >
                                            {t('search.clear')}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-10 animate-slide-in-up sm:py-16">
                                    <div className="w-full max-w-md rounded-xl border border-border_detail bg-color_sec p-6 text-center shadow-lg sm:p-8">
                                        <SearchIcon className="fill-color_icons w-16 h-16 mx-auto mb-4" />
                                        <h3 className="text-xl font-bold text-color_text mb-2">{t('search.startTitle')}</h3>
                                        <p className="text-color_text_sec">
                                            {t('search.startText')}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
};
