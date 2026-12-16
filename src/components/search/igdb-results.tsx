'use client';

import { use } from 'react';
import { GameCard } from '@/src/components/game-card';
import { ErrorIcon } from '@/src/components/svg/alert/error-icon';
import { PlayNow } from '@/src/components/home/play-now';
import { useGameStatusOptimized } from '@/src/hooks/useGameStatusOptimized';
import { useLanguage } from '@/src/context/languageContext';
import { targetKey } from '@/src/lib/gameTarget';
import type { PlayComboGame } from '@/src/data/playcombo';

/**
 * The slow half of a search. It never rejects: `null` means IGDB could not be
 * asked, which is not the same as "nothing matches" and is never reported so.
 */
export type IgdbSearch = Promise<Game[] | null>;

/** "N results for …" once IGDB has answered. */
export function ResultSummary({ igdb, arcadeCount, term }: { igdb: IgdbSearch; arcadeCount: number; term: string }) {
    const { t } = useLanguage();
    const games = use(igdb);
    const count = arcadeCount + (games?.length ?? 0);
    if (count > 0) return <>{t('search.resultsFor', { count, term })}</>;
    return games ? <>{t('search.noResultsLine', { term })}</> : null;
}

/**
 * PC/console hits. Under arcade hits an empty or failed answer renders
 * nothing; with nothing at all to show, the visitor gets games to play.
 */
export function IgdbResults({
    igdb,
    term,
    hasArcade,
    suggestions,
    onClear,
}: {
    igdb: IgdbSearch;
    term: string;
    hasArcade: boolean;
    suggestions: PlayComboGame[];
    onClear: () => void;
}) {
    const { t } = useLanguage();
    const games = use(igdb);
    const { gameStatuses } = useGameStatusOptimized(games ? games.map((game) => game.id) : []);

    if (games && games.length > 0) {
        return (
            <div className="animate-slide-in-up">
                {hasArcade && <h2 className="mb-4 text-xl font-bold text-color_text">{t('search.igdbTitle')}</h2>}
                <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                    {games.map((game) => {
                        const status = gameStatuses[targetKey({ source: 'IGDB', gameId: game.id })];
                        return <GameCard key={game.id} game={game} userGameStatus={status ? { status } : null} />;
                    })}
                </div>
            </div>
        );
    }
    if (hasArcade) return null;
    return (
        <>
            <div className="flex flex-col items-center justify-center py-10 animate-slide-in-up">
                <div className="w-full max-w-md rounded-xl border border-border_detail bg-color_sec p-6 text-center shadow-lg sm:p-8">
                    <ErrorIcon className="fill-color_icons w-16 h-16 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-color_text mb-2">{t('search.noGamesTitle')}</h3>
                    {games && <p className="text-color_text_sec mb-4">{t('search.noGamesText', { term })}</p>}
                    <button
                        onClick={onClear}
                        className="px-6 py-3 bg-color_reverse_sec text-color_main rounded-lg hover:bg-color_reverse transition duration-200 font-medium"
                    >
                        {t('search.clear')}
                    </button>
                </div>
            </div>
            <PlayNow games={suggestions} />
        </>
    );
}
