'use client';

/**
 * S12 · The first row of the home page: Game9K's own games, the ones with a
 * score, a personal record and "Thách bạn" (tester report 17/12/2026: they
 * were the best part of the site and sat on the fifth row, below games that
 * keep no score). A swipeable row on phones, a grid on laptops, like Poki.
 */

import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { playPath } from '@/src/data/own-game-paths';
import { scoredRow } from './own-games-row-model';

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
            <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0 xl:grid-cols-8">
                {games.map((g, i) => (
                    // Phones swipe through all of them; laptops show one tidy grid of eight.
                    <li key={g.id} className={`w-36 shrink-0 snap-start sm:w-44 lg:w-auto ${i >= 8 ? 'lg:hidden' : ''}`}>
                        <Link
                            href={playPath(g.id)}
                            onClick={() => track(g.id, i)}
                            data-snow-tile=""
                            data-snow-title={gameTitle(g, t)}
                            className="group block overflow-hidden rounded-xl border border-border_detail bg-color_sec shadow-sm transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent motion-reduce:transform-none"
                        >
                            <span className="relative block aspect-[8/5] bg-zinc-800">
                                <GameCover title={gameTitle(g, t)} src={cardImageUrl(g.image, 320)} width={320} height={200} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                                <span className="absolute start-1.5 top-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-semibold text-amber-200 backdrop-blur">
                                    🏆 {t('s12.home.scoredTag')}
                                </span>
                            </span>
                            <span className="line-clamp-1 block px-2.5 pt-2 text-sm font-semibold text-color_text">{gameTitle(g, t)}</span>
                            <CreditLine game={g} className="px-2.5 pb-2" />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
