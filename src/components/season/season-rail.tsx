'use client';

/**
 * The season on the home page: a collection of festive games the way Netflix
 * shows its holiday titles and CrazyGames its Christmas tag. The full showcase
 * (scene, today's challenge, countdown, badge steps) lives on /events.
 *
 * Owner 17/12/2026: laid out like the first grid of the page (the big "Xe ủi
 * tuyết" tile): the first game large on the left, two rows of small tiles on
 * its right, so the panel closes without empty space. Phones and tablets show
 * four small tiles, wide screens six; the rest are on /events.
 */

import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, categoryLabel, type PlayComboGame, gameTitle } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { VerifiedMark } from '@/src/components/home/verified';
import { bannerEvent, eventDays, eventPhase, type SeasonalEvent } from '@/src/lib/events/seasonal';
import { useNow, useSeason } from '@/src/components/season/use-season';
import { useSeasonTimer } from '@/src/components/season/season-hero';
import { SeasonChip } from '@/src/components/love-season/season-banner';
import type { ReactNode } from 'react';
import { minorCardAttr } from '@/src/lib/catalog/minor-blocked';

/**
 * `initialDay` is the Vietnam day the page was prebuilt for: the row is in the
 * server HTML (no layout shift when it appears) and the visitor's clock takes
 * over after mount, so a page built just before midnight still moves on.
 */
/** `fallback`: shown instead when there is no season row today (the home page passes the season strip). */
export function SeasonRail({ picks, initialDay, fallback = null }: { picks: Record<string, PlayComboGame[]>; initialDay?: string; fallback?: ReactNode }) {
    const season = useSeason();
    const today = season.today ?? initialDay ?? null;
    const event = season.today ? season.event : today ? bannerEvent(today) : null;
    // S11 · The headline game has the big tile of the first grid; the row shows the others.
    const games = event ? picks[event.slug]?.filter((g) => g.id !== event.featured?.id) : undefined;
    if (!today || !event || !games?.length) return <>{fallback}</>;
    return <Rail key={event.slug} event={event} today={today} games={games} />;
}

function Rail({ event, today, games }: { event: SeasonalEvent; today: string; games: PlayComboGame[] }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const timer = useSeasonTimer(event, today, useNow());
    const days = eventDays(event);
    const live = eventPhase(today, event) === 'live';
    const title = `${event.emoji} ${t(event.copy.title)}${live ? ` · ${t('events.dayOf', { day: days.indexOf(today) + 1, total: days.length })}` : ''}`;
    const track = (g: PlayComboGame, position: number) =>
        void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: `season_${event.season}`, gameSlug: g.id, position } });
    const [lead, ...rest] = games;
    const small = rest.slice(0, 6);
    const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200';
    return (
        <section
            aria-labelledby={`rail-season-${event.season}`}
            className={`mb-6 rounded-xl p-4 shadow-lg sm:mb-8 sm:p-6 ${event.season === 'christmas' ? 'bg-gradient-to-br from-[#0b1430] via-[#15204a] to-[#14532d]' : 'bg-gradient-to-br from-[#450a0a] via-[#991b1b] to-[#c2410c]'}`}
        >
            <div className="mb-2 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 sm:mb-3">
                <div className="min-w-0">
                <h2 id={`rail-season-${event.season}`} className="text-lg font-bold text-white sm:text-xl">
                    <Link href="/events" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-amber-200 hover:underline">
                        {title}
                        <span aria-hidden="true" className="ml-1.5 text-amber-200">›</span>
                    </Link>
                </h2>
                {/* One line always: the subtitle (server) and the countdown (after load) differ in
                    length, and a wrap change pushed the cards down (CLS 0.044, PageSpeed 19/12/2026). */}
                <p className="truncate text-sm text-zinc-200">{timer ?? t(event.copy.subtitle)}</p>
                </div>
                <SeasonChip today={today} />
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
                <li className="col-span-2 row-span-2">
                    <Link
                        href={playHref(lead.id, lead.title)}
                        onClick={() => track(lead, 0)}
                        data-snow-tile=""
                        data-snow-title={gameTitle(lead, t)}
                        className={`group relative block aspect-[8/5] h-full w-full overflow-hidden rounded-xl bg-zinc-900 shadow-lg sm:aspect-auto ${focus}`}
                    >
                        <GameCover nameClass="!hidden"
                            src={cardImageUrl(lead.image, 800)}
                            title={gameTitle(lead, t)}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
                        />
                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                        <VerifiedMark slug={lead.id} />
                        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                            <span className="min-w-0">
                                <span className="line-clamp-2 block text-xl font-bold text-white sm:text-3xl">{gameTitle(lead, t)}</span>
                                <span className="block text-sm text-zinc-300">{categoryLabel(lead.category, t)}</span>
                            </span>
                            <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-amber-300 px-4 text-sm font-semibold text-stone-900 group-hover:bg-amber-200 sm:px-5 sm:text-base">
                                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                {t('daily.play')}
                            </span>
                        </span>
                    </Link>
                </li>
                {small.map((g, i) => (
                    // Phones and tablets show four tiles, wide screens six: each grid closes without a gap.
                    <li key={g.id} className={i >= 4 ? 'hidden lg:block' : undefined}>
                        <Link
                            {...minorCardAttr(g.url)}
                            href={playHref(g.id, g.title)}
                            onClick={() => track(g, i + 1)}
                            data-snow-tile=""
                            data-snow-title={gameTitle(g, t)}
                            className={`group relative block aspect-[8/5] overflow-hidden rounded-xl bg-zinc-800 shadow ${focus}`}
                        >
                            <GameCover nameClass="!hidden"
                                src={cardImageUrl(g.image, 320)}
                                title={gameTitle(g, t)}
                                loading="lazy"
                                decoding="async"
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
                            />
                            <VerifiedMark slug={g.id} />
                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2.5 pb-2 pt-6 text-sm font-semibold text-white">
                                <span className="line-clamp-1">{gameTitle(g, t)}</span>
                                <CreditLine game={g} className="font-normal !text-zinc-300" />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
