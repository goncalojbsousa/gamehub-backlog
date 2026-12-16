'use client'

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { Footer } from "@/src/components/footer";
import { Navbar } from "@/src/components/navbar/navbar";
import Filters from "@/src/components/filters";
import { FiltersIcon } from "@/src/components/svg/filter-icon";
import { useLanguage } from "@/src/context/languageContext";
import Link from "next/link";
import { cardImageUrl, categoryLabel, type PlayComboGame } from '@/src/data/playcombo';
import { groupArcadeByCategory } from '@/src/lib/arcadeGroups';
import type { GamePlan } from '@/src/lib/gamePlanIntent';
import { IgdbResults, ResultSummary, type IgdbSearch } from '@/src/components/search/igdb-results';
import { PlayNow } from '@/src/components/home/play-now';
import { GameSectionSkeleton } from '@/src/components/skeleton';
import { GamePlanPanel } from '@/src/components/search/game-plan-panel';
import { FinderBox } from '@/src/components/search/finder-box';
import { FinderAnswer } from '@/src/components/search/finder-answer';
import type { FinderAnswer as FinderAnswerData } from '@/src/lib/search/finder';

interface SearchPageProps {
    term?: string;
    /** Shared-plan context line (`&note=`), rendered inert above the plan. */
    note?: string | null;
    /** PC/console hits, still on their way; null without a search term. */
    igdb?: IgdbSearch | null;
    /** Instant-play hits, resolved on the server before the IGDB request runs. */
    arcadeGames?: PlayComboGame[];
    /** Games to play when the arcade has no hit. */
    suggestions?: PlayComboGame[];
    /** Game Plan for an intent-like term, built on the server. */
    plan?: GamePlan | null;
    /** The finder's answer when the term says more than a title (mood, time, who with). */
    finder?: FinderAnswerData | null;
    initialFilters: {
        genres: string[];
        themes: string[];
        platforms: string[];
        perspectives: string[];
        gameModes: string[];
    };
}

export const SearchPage: React.FC<SearchPageProps> = ({ term, note = null, igdb = null, arcadeGames = [], suggestions = [], plan = null, finder = null, initialFilters }) => {
    const [selectedFilters, setSelectedFilters] = useState(initialFilters);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const router = useRouter();
    const { t } = useLanguage();

    // Grouped so the arcade block reads like the arcade page instead of one
    // undifferentiated wall, and empty categories are already dropped.
    const arcadeGroups = groupArcadeByCategory(arcadeGames);
    
    const arcadeCount = arcadeGames.length;
    const activeFilters = Object.values(selectedFilters).reduce((total, values) => total + values.length, 0);
    const clearSearch = () => router.push('/search');
    // PC/console filters ride along with the next question.
    const filterParams = Object.entries(selectedFilters)
        .filter(([, values]) => values.length > 0)
        .map(([key, values]) => `${key}=${values.join(',')}`)
        .join('&');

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
        <main className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative min-h-screen bg-background" style={mainStyle}>
            <Navbar />

            {/* Hero Section with Search */}
            <div className="relative overflow-hidden">

                <div className="relative z-10">
                    <div className="container mx-auto px-4 lg:px-8 py-8">
                        <FinderBox
                            term={term ?? ''}
                            extraParams={filterParams}
                            summary={
                                term && igdb ? (
                                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                        <span className="text-color_text_sec text-sm" role="status">
                                            <Suspense
                                                fallback={
                                                    arcadeCount > 0
                                                        ? t('search.resultsFor', { count: arcadeCount, term })
                                                        : t('search.searchingFor', { term })
                                                }
                                            >
                                                <ResultSummary igdb={igdb} arcadeCount={arcadeCount} term={term} />
                                            </Suspense>
                                        </span>
                                        {activeFilters > 0 && (
                                            <span className="self-start text-xs text-color_text_sec bg-color_main px-2 py-1 rounded-full sm:self-auto">
                                                {t('search.filtersActive', { count: activeFilters })}
                                            </span>
                                        )}
                                    </div>
                                ) : null
                            }
                        >
                            <button
                                type="button"
                                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                                aria-label={t('search.openFilters')}
                                className="px-6 py-4 bg-color_sec border border-border_detail text-color_text rounded-xl hover:bg-color_hover filter-button-hover font-medium shadow-lg hidden sm:block lg:hidden"
                            >
                                <FiltersIcon className="fill-color_icons w-5 h-5" />
                            </button>
                        </FinderBox>

                        {/* The finder's answer: the question, what was understood,
                            the picks with their reasons, and ways to narrow it. */}
                        {term && finder && (
                            <div className="mt-6">
                                <FinderAnswer term={term} answer={finder} planShown={!!plan} />
                            </div>
                        )}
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
            {term && plan && (
                <div id="game-plan" className="container mx-auto scroll-mt-24 px-4 lg:px-8 pt-4">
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

                        {/* Games Results. min-w-0: the "play now" rail scrolls sideways and
                            must not stretch this column past the screen. */}
                        <div className="min-w-0 flex-1">
                            {/* ── Fast source first ───────────────────────────────
                                The arcade block sits above the IGDB grid because it is
                                the source that can answer immediately, while the IGDB
                                grid is the product of an API round trip and streams in
                                below. Same rule as the navbar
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
                                                    {categoryLabel(group.category, t)}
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

                            {/* ── Slower source, streamed ───────────────────────── */}
                            {term && igdb ? (
                                <Suspense fallback={<GameSectionSkeleton cardCount={6} />}>
                                    <IgdbResults
                                        igdb={igdb}
                                        term={term}
                                        hasArcade={arcadeCount > 0}
                                        suggestions={suggestions}
                                        onClear={clearSearch}
                                    />
                                </Suspense>
                            ) : (
                                <>
                                    <PlayNow games={suggestions} />
                                </>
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
