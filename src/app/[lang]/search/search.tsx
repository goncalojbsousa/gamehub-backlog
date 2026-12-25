'use client'

import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import { useRouter } from "@/src/lib/i18n/locale-router";
import { Footer } from "@/src/components/footer";
import { Navbar } from "@/src/components/navbar/navbar";
import { useLanguage } from "@/src/context/languageContext";
import Link from "@/src/components/locale-link";
import { cardImageUrl, categoryLabel, type PlayComboGame, gameTitle } from '@/src/data/playcombo';
import { groupArcadeByCategory } from '@/src/lib/arcadeGroups';
import type { GamePlan } from '@/src/lib/gamePlanIntent';
import { PlayNow } from '@/src/components/home/play-now';
import { FinderBox } from '@/src/components/search/finder-box';
import { ErrorIcon } from '@/src/components/svg/alert/error-icon';
import { playHref } from '@/src/components/play/play-extras';
import type { FinderAnswer as FinderAnswerData } from '@/src/lib/search/finder';
import type { ClarifyPlan } from '@/src/lib/search/clarify';
import { minorCardAttr } from '@/src/lib/catalog/minor-blocked';
import { readyLazy } from '@/src/lib/perf/ready-lazy';

// Only after a question: still drawn on the server, but an empty /search does not carry their code.
// Not next/dynamic: its lazy suspends on the first render in the browser, the page could not finish
// hydrating, and the first update after mount (theme, session) put loading.tsx back over the answer
// for a moment (24/12/2026). readyLazy() resolves at once when the file is already there.
const finderAnswer = readyLazy(() => import('@/src/components/search/finder-answer').then((m) => m.FinderAnswer));
const gamePlanPanel = readyLazy(() => import('@/src/components/search/game-plan-panel').then((m) => m.GamePlanPanel));
const FinderAnswer = finderAnswer.Part;
const GamePlanPanel = gamePlanPanel.Part;
// A question in the address: fetch both while the page streams in, so they are there when it hydrates.
// Either may stay unused (a game title has no plan); a later search on this tab has them ready.
if (typeof window !== 'undefined' && /[?&](?:term|q)=[^&]/.test(window.location.search)) {
    void finderAnswer.start().catch(() => undefined);
    void gamePlanPanel.start().catch(() => undefined);
}

interface SearchPageProps {
    term?: string;
    /** Shared-plan context line (`&note=`), rendered inert above the plan. */
    note?: string | null;
    /** Games to play that match, found on the server. */
    arcadeGames?: PlayComboGame[];
    /** Games to play when nothing matches. */
    suggestions?: PlayComboGame[];
    /** Game Plan for an intent-like term, built on the server. */
    plan?: GamePlan | null;
    /** Mùa Giáng Sinh is on (Vietnam date, decided on the server). */
    season?: boolean;
    /** The finder's answer when the term says more than a title (mood, time, who with). */
    finder?: FinderAnswerData | null;
    /** Doc 38 · questions to ask back before suggesting, when the term is vague. */
    asking?: ClarifyPlan | null;
    /** Doc 38 · how this answer was reached, for counting taps only. */
    via?: 'direct' | 'ask' | 'skip';
}

/**
 * /search: games to play here, the finder's answer and the Game Plan. The
 * PC/console results and their filters were dropped on 17/12/2026.
 */
export const SearchPage: React.FC<SearchPageProps> = ({ term, note = null, arcadeGames = [], suggestions = [], plan = null, finder = null, season = false, asking = null, via = 'direct' }) => {
    const router = useRouter();
    const { t } = useLanguage();

    // Grouped so the block reads like the arcade page instead of one
    // undifferentiated wall, and empty categories are already dropped.
    const arcadeGroups = groupArcadeByCategory(arcadeGames);
    const arcadeCount = arcadeGames.length;
    const clearSearch = () => router.push('/search');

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

            <div className="relative overflow-hidden">
                <div className="relative z-10">
                    <div className="container mx-auto px-4 lg:px-8 py-8">
                        <FinderBox
                            term={term ?? ''}
                            summary={
                                // Asking back is the answer: no "nothing found" line above the questions.
                                term && !(asking && arcadeCount === 0) && !(finder?.study && arcadeCount === 0) ? (
                                    <p className="mt-4 text-sm text-color_text_sec" role="status">
                                        {arcadeCount > 0
                                            ? t('search.resultsFor', { count: arcadeCount, term })
                                            : plan
                                              ? t('search.plan.readyLine')
                                              : finder && finder.picks.length > 0
                                                ? t('search.finderLine')
                                                : t('search.noResultsLine', { term })}
                                    </p>
                                ) : null
                            }
                        />

                        {/* The finder's answer: the question, what was understood,
                            the picks with their reasons, and ways to narrow it. */}
                        {term && finder && (
                            <div className="mt-6">
                                <FinderAnswer term={term} answer={finder} planShown={!!plan} asking={asking} via={via} />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Intent-to-Game-Plan (charter §8.1) ─────────────────────
                Only when the term reads as a goal, a verse or a family context
                rather than a game title. Sits above the results on purpose: the
                plan is the answer to a goal query, the games below are backups. */}
            {term && plan && (
                <div id="game-plan" className="container mx-auto scroll-mt-24 px-4 lg:px-8 pt-4">
                    <GamePlanPanel term={term} note={note} plan={plan} season={season} />
                </div>
            )}

            <div className="relative z-10">
                <div className="container mx-auto min-w-0 px-4 lg:px-8 py-4">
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
                                                        {...minorCardAttr(game.url)}
                                                        href={playHref(game.id, game.title)}
                                                        className="group block overflow-hidden rounded-lg border border-border_detail bg-color_main transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                                                    >
                                                        <GameCover
                                                            src={cardImageUrl(game.image, 320)}
                                                            title={gameTitle(game, t)}
                                                            width={320}
                                                            height={240}
                                                            loading="lazy"
                                                            decoding="async"
                                                            className="aspect-[4/3] w-full object-cover"
                                                            draggable={false}
                                                        />
                                                        <span className="line-clamp-2 block px-2 pt-2 text-sm font-semibold text-color_text">
                                                            {gameTitle(game, t)}
                                                        </span>
                                                        <CreditLine game={game} className="px-2 pb-2" />
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* A goal answered by a plan is not a dead end: no "no results" card under it. */}
                    {term && arcadeCount === 0 && !plan && !asking && !finder?.study ? (
                        <div className="flex flex-col items-center justify-center py-10 animate-slide-in-up">
                            <div className="w-full max-w-md rounded-xl border border-border_detail bg-color_sec p-6 text-center shadow-lg sm:p-8">
                                <ErrorIcon className="fill-color_icons w-16 h-16 mx-auto mb-4" />
                                <h2 className="text-xl font-bold text-color_text mb-2">{t('search.noGamesTitle')}</h2>
                                <p className="text-color_text_sec mb-4">{t('s12.search.noGamesText', { term })}</p>
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="min-h-11 px-6 py-3 bg-color_reverse_sec text-color_main rounded-lg hover:bg-color_reverse transition duration-200 font-medium"
                                >
                                    {t('search.clear')}
                                </button>
                            </div>
                        </div>
                    ) : null}
                    <PlayNow games={suggestions} />
                </div>
            </div>

            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
};
