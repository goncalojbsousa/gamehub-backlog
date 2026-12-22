'use client';

/**
 * The first screen of the home page: today's pick, large, with six more games
 * around it in one tight grid. Portals such as Poki and CrazyGames open on
 * playable tiles rather than on a banner, so a visitor can start a game in one
 * tap without scrolling; the pick keeps the curated, Netflix-like "one game we
 * stand behind today".
 *
 * Tiles carry the title as text (shown on touch screens, on hover or focus
 * elsewhere) and a "Mới" mark for games added in the last 30 days.
 */

import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, categoryLabel, type PlayComboGame, gameTitle } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { isNewGame } from '@/src/lib/shelves/shared';
import { useVerified, VerifiedMark } from './verified';
import type { SeasonalEvent, SeasonFeature } from '@/src/lib/events/seasonal';
import { SeasonFeatureTile } from '@/src/components/season/season-feature';
import { minorCardAttr } from '@/src/lib/catalog/minor-blocked';

/** S11 · The season's headline game, which takes the big tile while its event is on. */
export interface MosaicSeasonFeature {
    event: SeasonalEvent;
    feature: SeasonFeature;
    title: string;
}

export function FeaturedMosaic({ pick: dailyPick, games: dailyGames, today, season }: { pick: PlayComboGame; games: PlayComboGame[]; today: string; season?: MosaicSeasonFeature | null }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    // In season the headline game takes the big tile; today's pick leads the small ones, so nothing is lost and the grid keeps its size.
    const pick = dailyPick;
    const games = season ? [dailyPick, ...dailyGames].filter((g) => g.id !== season.feature.id).slice(0, dailyGames.length) : dailyGames;
    const verified = useVerified();
    const track = (gameSlug: string, position: number) =>
        void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: position === 0 ? 'billboard' : 'featured', gameSlug, position } });

    return (
        <>
        {/* Owner 17/12/2026: the "có điểm, kỷ lục, Thách bạn" row is off the home page; those games stay in the shelves and on /play. */}
        <section aria-labelledby="featured-title" className="mb-6 sm:mb-8">
            <h2 id="featured-title" className="sr-only">
                {t('home.featured')}
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
                <li className="col-span-2 row-span-2">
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
                    // Phones and tablets show four tiles, wide screens six: each grid closes without a gap.
                    <li key={g.id} className={i >= 4 ? 'hidden lg:block' : undefined}>
                        <Link
                            {...minorCardAttr(g.url)}
                            href={playHref(g.id, g.title)}
                            onClick={() => track(g.id, i + 1)}
                            data-snow-tile=""
                            data-snow-title={gameTitle(g, t)}
                            className="group relative block aspect-[8/5] overflow-hidden rounded-xl bg-zinc-800 shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        >
                            <GameCover nameClass="[@media(hover:none)]:!hidden group-hover:!hidden"
                                src={cardImageUrl(g.image, 320)}
                                title={gameTitle(g, t)}
                                loading={i < 4 ? 'eager' : 'lazy'}
                                decoding="async"
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
                            />
                            <VerifiedMark slug={g.id} />
                            {isNewGame(g, today) ? (
                                <span className={`absolute top-2 ${verified.has(g.id) ? 'end-2' : 'start-2'} rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold uppercase text-white shadow`}>{t('home.new')}</span>
                            ) : null}
                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 pb-2 pt-6 text-sm font-semibold text-white transition-opacity duration-200 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100">
                                <span className="line-clamp-1">{gameTitle(g, t)}</span>
                                <CreditLine game={g} className="font-normal !text-zinc-300" />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
        </>
    );
}
