'use client';

/**
 * S12 · The first row of the home page: Game9K's own games, the ones with a
 * score, a personal record and "Thách bạn" (tester report 17/12/2026: they
 * were the best part of the site and sat on the fifth row, below games that
 * keep no score). One swipeable row of tiles.
 */

import { GameTile } from '@/src/components/play/game-tile';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { scoredRow } from './own-games-row-model';
import { TILE_COLUMNS } from './tile-grid';

/** `skip`: a game already on the big tile below (the season's game). */
export function OwnGamesRow({ skip }: { skip?: string }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const games = scoredRow(skip ? new Set([skip]) : undefined);
    if (games.length === 0) return null;
    const track = (gameSlug: string, position: number) => void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: 'scored', gameSlug, position } });

    return (
        <section aria-labelledby="scored-title" data-testid="scored-row" className="mb-4 sm:mb-6">
            <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h2 id="scored-title" className="text-lg font-bold text-color_text sm:text-xl">
                    {t('s12.home.scoredTitle')}
                </h2>
                <p className="text-sm text-color_text_sec">{t('s12.home.scoredSub')}</p>
            </div>
            <ul className={`-mx-4 grid snap-x grid-flow-col gap-2 overflow-x-auto px-4 scrollbar-hide lg:mx-0 lg:px-0 ${TILE_COLUMNS.rail}`}>
                {games.map((g, i) => (
                    <li key={g.id} className="min-w-0 snap-start">
                        <GameTile game={g} onOpen={() => track(g.id, i)} priority={i < 4} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
