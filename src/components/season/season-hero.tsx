'use client';

/**
 * The seasonal event's showcase on the home page, from a week before it opens
 * to its last day: an illustrated scene, today's challenge with the player's
 * own progress, a live countdown to the next game, the steps left to the
 * badge, and a row of hand-picked games for the season.
 *
 * Feedback here is about the player's own progress (days done, days left to
 * the badge), never a rank against strangers: self-determination research
 * finds that competence feedback raises play while comparison lowers it.
 * Friend boards stay on the event page.
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { TranslationKey } from '@/src/constants/translations';
import { cardImageUrl, type PlayComboGame } from '@/src/data/playcombo';
import { playPath } from '@/src/data/own-games';
import { clockText, daysUntilStart, eventDays, eventPhase, nextVnMidnight, splitDuration, vnDayStart, type SeasonalEvent } from '@/src/lib/events/seasonal';
import { useEvent, type EventData } from '@/src/components/events/use-event';
import { SeasonScene } from '@/src/components/season/season-scene';
import { useNow, useReducedMotion, useSeason, useSeasonFx } from '@/src/components/season/use-season';

type T = ReturnType<typeof useLanguage>['t'];

function progressRatio(c: NonNullable<EventData['todayChallenge']>): number {
    const p = c.progress;
    if (!p) return 0;
    if (p.done) return 1;
    const value = c.goal === 'ROUNDS' ? p.rounds : c.goal === 'PLAY_MINUTES' ? p.playMs / 60_000 : (p.bestScore ?? 0);
    return Math.max(0, Math.min(1, value / Math.max(1, c.target)));
}

export function SeasonHero({ picks }: { picks: Record<string, PlayComboGame[]> }) {
    const { today, event } = useSeason();
    if (!today || !event) return null;
    return <Hero key={event.slug} event={event} today={today} picks={picks[event.slug] ?? []} />;
}

function Hero({ event, today, picks }: { event: SeasonalEvent; today: string; picks: PlayComboGame[] }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const { data } = useEvent(event.slug);
    const now = useNow();
    const days = eventDays(event);
    const live = eventPhase(today, event) === 'live';
    const dayNo = days.indexOf(today) + 1;

    const challenge = live ? (data?.todayChallenge ?? null) : null;
    const todayGame = challenge ? (data?.days.find((d) => d.day === challenge.day)?.game ?? null) : null;
    const done = Boolean(challenge?.progress?.done);
    const ratio = challenge ? progressRatio(challenge) : 0;

    const score = data?.score ?? { points: 0, daysDone: 0, badge: false };
    const left = Math.max(0, event.badgeDays - score.daysDone);

    const track = (gameSlug: string, position: number) =>
        void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: `season_${event.season}`, gameSlug, position } });

    const timer = useSeasonTimer(event, today, now);

    return (
        <section aria-labelledby="season-title" className="relative mb-6 overflow-hidden rounded-xl bg-zinc-950 text-white shadow-lg sm:mb-8">
            <div className="relative min-h-[26rem] sm:min-h-[21rem]">
                <SeasonScene season={event.season} />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/5 sm:bg-gradient-to-r sm:from-black/80 sm:via-black/40 sm:via-50% sm:to-transparent rtl:sm:bg-gradient-to-l"
                />
                <div className="relative flex min-h-[26rem] flex-col justify-end p-5 pt-16 sm:min-h-[21rem] sm:max-w-[62%] sm:justify-center sm:p-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-200 sm:text-sm">
                        {live ? `${t('event.phase.live')} · ${dayNo}/${days.length}` : t('event.phase.upcoming', { n: daysUntilStart(today, event) })}
                    </p>
                    <h2 id="season-title" className="mt-1 text-3xl font-extrabold tracking-tight drop-shadow sm:text-5xl">
                        <span aria-hidden="true">{event.emoji} </span>
                        {t(event.copy.title)}
                    </h2>
                    <p className="mt-2 line-clamp-2 max-w-xl text-sm text-zinc-200 sm:line-clamp-none sm:text-base">{t(event.copy.subtitle)}</p>

                    {challenge && todayGame ? (
                        <div className="mt-4 flex max-w-xl items-center gap-3 rounded-lg bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={cardImageUrl(todayGame.image, 160)} alt="" width={80} height={60} className="h-[60px] w-20 shrink-0 rounded-md object-cover" />
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">{t('event.today')}</p>
                                <p className="truncate font-semibold">
                                    {t(`daily.goal.${challenge.goal}` as TranslationKey, { target: challenge.target, game: todayGame.title })}
                                </p>
                                <div
                                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/20"
                                    role="progressbar"
                                    aria-label={t('event.today')}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={Math.round(ratio * 100)}
                                >
                                    <div className={`h-full rounded-full ${done ? 'bg-emerald-400' : 'bg-amber-300'}`} style={{ width: `${Math.round(ratio * 100)}%` }} />
                                </div>
                                {done ? <p className="mt-1 text-xs text-emerald-200">{t('event.todayDone')}</p> : null}
                            </div>
                        </div>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        {challenge && todayGame && !done ? (
                            <Link
                                href={playPath(todayGame.id)}
                                onClick={() => track(todayGame.id, 0)}
                                className="season-glow inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-5 text-base font-semibold text-zinc-950 hover:bg-zinc-200"
                            >
                                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                {t('season.playToday')}
                            </Link>
                        ) : null}
                        <Link
                            href={`/events/${event.slug}`}
                            className={
                                challenge && todayGame && !done
                                    ? 'inline-flex min-h-11 items-center rounded-md px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/40 hover:bg-white/10'
                                    : 'inline-flex min-h-11 items-center rounded-md bg-white px-5 text-base font-semibold text-zinc-950 hover:bg-zinc-200'
                            }
                        >
                            {t('season.seeCalendar')}
                        </Link>
                    </div>

                    <div className="mt-3 flex flex-col gap-1 text-sm text-zinc-200">
                        {timer ? (
                            <p role="timer" className="font-medium tabular-nums">
                                <span aria-hidden="true">⏳ </span>
                                {timer}
                            </p>
                        ) : (
                            <p aria-hidden="true">&nbsp;</p>
                        )}
                        {live ? <BadgeSteps event={event} daysDone={score.daysDone} badge={score.badge} left={left} total={days.length} t={t} /> : null}
                    </div>
                </div>
                <FxToggle season={event.season} t={t} />
            </div>

            {picks.length > 0 ? (
                <div className="relative border-t border-white/10 bg-black/60 px-5 py-4 backdrop-blur sm:px-8">
                    <h3 className="text-sm font-semibold text-zinc-100">{t(`season.picks.${event.season}` as TranslationKey)}</h3>
                    <ul className="-mx-1 mt-3 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
                        {picks.map((g, i) => (
                            <li key={g.id} className="w-36 shrink-0 snap-start sm:w-44">
                                <Link href={playPath(g.id)} onClick={() => track(g.id, i + 1)} className="group block rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                    <span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-zinc-800 ring-1 ring-white/10">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={cardImageUrl(g.image, 260)}
                                            alt=""
                                            loading="lazy"
                                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
                                        />
                                    </span>
                                    <span className="mt-1.5 block truncate text-xs font-medium text-zinc-200 group-hover:text-white">{g.title}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </section>
    );
}

/** The live line under a seasonal header: time to the next game, or to the opening day. */
export function useSeasonTimer(event: SeasonalEvent, today: string, now: Date | null): string | null {
    const { t } = useLanguage();
    if (!now) return null;
    const phase = eventPhase(today, event);
    if (phase === 'ended') return null;
    if (phase === 'live') {
        const days = eventDays(event);
        if (days.indexOf(today) + 1 >= days.length) return null;
        return t('season.nextIn', { time: clockText(nextVnMidnight(now).getTime() - now.getTime()) });
    }
    const ms = vnDayStart(event.start).getTime() - now.getTime();
    const { d } = splitDuration(ms);
    return d > 0 ? t('season.startsInDays', { d, time: clockText(ms) }) : t('season.startsIn', { time: clockText(ms) });
}

function BadgeSteps({ event, daysDone, badge, left, total, t }: { event: SeasonalEvent; daysDone: number; badge: boolean; left: number; total: number; t: T }) {
    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span aria-hidden="true" className="flex gap-1">
                {Array.from({ length: event.badgeDays }, (_, i) => (
                    <span key={i} className={`h-2 w-2 rounded-full ${i < daysDone ? 'bg-amber-300' : 'bg-white/25'}`} />
                ))}
            </span>
            <span>
                {badge ? (
                    <>
                        <span aria-hidden="true">🏅 </span>
                        {t(event.copy.badgeEarned)}
                    </>
                ) : (
                    `${t('season.daysDone', { n: daysDone, total })} · ${t('season.badgeLeft', { n: left })}`
                )}
            </span>
        </div>
    );
}

export function FxToggle({ season, t }: { season: SeasonalEvent['season']; t: T }) {
    const [on, setOn] = useSeasonFx();
    const reduced = useReducedMotion();
    // With reduced motion the effect never runs, so a switch would do nothing.
    if (reduced) return null;
    return (
        <button
            type="button"
            onClick={() => setOn(!on)}
            className="absolute end-3 top-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-black/40 px-3 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur hover:bg-black/60"
        >
            <span aria-hidden="true">{season === 'christmas' ? '❄️' : '🌸'}</span>
            {t(`season.${on ? 'fxOff' : 'fxOn'}.${season}` as TranslationKey)}
        </button>
    );
}
