'use client';

/**
 * The first screen of the home page: today's pick, large, with six (phones) to
 * fifteen (wide screens) more games around it in one tight grid. Portals such as Poki and CrazyGames open on
 * playable tiles rather than on a banner, so a visitor can start a game in one
 * tap without scrolling; the pick keeps the curated, Netflix-like "one game we
 * stand behind today".
 *
 * The small ones are `GameTile`s, with a "Mới" mark for games added in the last 30 days.
 */

import { GameCover } from '@/src/components/play/game-cover';
import { GameTile } from '@/src/components/play/game-tile';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, categoryLabel, type PlayComboGame } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { isNewGame } from '@/src/lib/shelves/shared';
import { VerifiedMark } from './verified';
import type { SeasonalEvent, SeasonFeature } from '@/src/lib/events/seasonal';
import { SeasonFeatureTile } from '@/src/components/season/season-feature';

/** S11 · The season's headline game, which takes the big tile while its event is on. */
export interface MosaicSeasonFeature {
    event: SeasonalEvent;
    feature: SeasonFeature;
    title: string;
}

/** The big tile is three by three (a full row on phones); each screen shows just enough small ones to close the grid. */
const featuredCell = (i: number) => (i < 6 ? undefined : i < 9 ? 'hidden lg:block' : i < 12 ? 'hidden xl:block' : 'hidden 2xl:block');

export function FeaturedMosaic({ pick: dailyPick, games: dailyGames, today, season }: { pick: PlayComboGame; games: PlayComboGame[]; today: string; season?: MosaicSeasonFeature | null }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    // In season the headline game takes the big tile; today's pick leads the small ones, so nothing is lost and the grid keeps its size.
    const pick = dailyPick;
    const games = season ? [dailyPick, ...dailyGames].filter((g) => g.id !== season.feature.id).slice(0, dailyGames.length) : dailyGames;
    const track = (gameSlug: string, position: number) =>
        void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: position === 0 ? 'billboard' : 'featured', gameSlug, position } });

    return (
        <>
        {/* Owner 17/12/2026: the "có điểm, kỷ lục, Thách bạn" row is off the home page; those games stay in the shelves and on /play. */}
        <section aria-labelledby="featured-title" className="mb-6 sm:mb-8">
            <h2 id="featured-title" className="sr-only">
                {t('home.featured')}
            </h2>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8">
                <li className="col-span-3 sm:row-span-3">
                    {season ? (
                        <SeasonFeatureTile event={season.event} feature={season.feature} title={season.title} />
                    ) : (
                        <Link
                            href={playHref(pick.id, pick.title)}
                            onClick={() => track(pick.id, 0)}
                            data-snow-tile=""
                            data-snow-title={pick.title}
                            className="group relative block aspect-[8/5] h-full w-full overflow-hidden rounded-xl bg-zinc-900 shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:aspect-auto"
                        >
                            <GameCover nameClass="!hidden"
                                src={cardImageUrl(pick.image, 800)}
                                title={pick.title}
                                width={800}
                                height={500}
                                fetchPriority="high"
                                decoding="async"
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
                            />
                            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                            <VerifiedMark slug={pick.id} />
                            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                                <span className="min-w-0">
                                    <span className="block text-xs font-semibold uppercase tracking-wide text-amber-200">{t('home.pick')}</span>
                                    <span className="mt-0.5 line-clamp-2 block text-xl font-bold text-white sm:text-3xl">{pick.title}</span>
                                    <span className="block text-sm text-zinc-300">{categoryLabel(pick.category, t)}</span>
                                </span>
                                <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-color_accent px-4 text-sm font-semibold text-white dark:text-background group-hover:opacity-90 sm:px-5 sm:text-base">
                                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                    {t('daily.play')}
                                </span>
                            </span>
                        </Link>
                    )}
                </li>
                {games.map((g, i) => (
                    <li key={g.id} className={featuredCell(i)}>
                        <GameTile game={g} onOpen={() => track(g.id, i + 1)} priority={i < 6} isNew={isNewGame(g, today)} />
                    </li>
                ))}
            </ul>
        </section>
        </>
    );
}
