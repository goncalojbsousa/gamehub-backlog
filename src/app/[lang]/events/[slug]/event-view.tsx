'use client';

/**
 * C5 · Seasonal event page (Giáng Sinh 2026, Tết 2027…): today's challenge, the player's points and badge
 * progress, the 14-day calendar, and one board per friend group.
 */

import Link from '@/src/components/locale-link';
import dynamic from 'next/dynamic';
import { useEffect, useRef, type ReactNode } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { TranslationKey } from '@/src/constants/translations';
import { cardImageUrl } from '@/src/data/playcombo';
import { upcomingLabel } from '../upcoming';
import { clockText, findSeasonalEvent, nextVnMidnight, seasonFeature, type SeasonalEvent } from '@/src/lib/events/seasonal';
import { SeasonFeatureCard } from '@/src/components/season/season-feature';
import { useEvent, type EventData } from '@/src/components/events/use-event';
import { SampleBoard } from '@/src/components/events/sample-board';
import { SeasonScene } from '@/src/components/season/season-scene';
import { FxToggle, useSeasonTimer } from '@/src/components/season/season-hero';
import { useNow, useToday } from '@/src/components/season/use-season';
import { EventSponsors } from '@/src/components/events/event-sponsors';
import type { PublicSponsor } from '@/src/lib/sponsors/rules';
import { playPath } from '@/src/data/own-games';

// T2: the Tết goal of the player's groups, only on the Tết 2027 page.
const TetGroupGoals = dynamic(() => import('@/src/components/story/tet-group-goals').then((m) => m.TetGroupGoals), { ssr: false });

type T = ReturnType<typeof useLanguage>['t'];

function ratio(c: NonNullable<EventData['todayChallenge']>): number {
    const p = c.progress;
    if (!p) return 0;
    if (p.done) return 1;
    const value = c.goal === 'ROUNDS' ? p.rounds : c.goal === 'PLAY_MINUTES' ? p.playMs / 60_000 : (p.bestScore ?? 0);
    return Math.max(0, Math.min(1, value / Math.max(1, c.target)));
}

export function EventView({
    slug,
    initialDay,
    featureTitle,
    sponsors = [],
    jamShelf = null,
}: {
    slug: string;
    initialDay?: string;
    featureTitle?: string;
    sponsors?: PublicSponsor[];
    /** Docs 70, 73 · the shelf of the season's game jam (a server component), right under the headline game. */
    jamShelf?: ReactNode;
}) {
    // The page only renders known slugs (page.tsx), so the event is always found.
    const event = findSeasonalEvent(slug)!;
    const { t, locale } = useLanguage();
    // S11 · The season's headline game, under the header while this event is announced or on.
    const today = useToday() ?? initialDay ?? null;
    const headline = today ? seasonFeature(today) : null;
    const showHeadline = Boolean(featureTitle && headline && headline.event.slug === slug);
    const player = useOptionalPlayer();
    const { data, failed } = useEvent(slug);
    const viewed = useRef(false);

    useEffect(() => {
        if (!data || viewed.current || !player?.record) return;
        viewed.current = true;
        void player.record({ kind: 'track', name: 'event_view', props: { slug, phase: data.phase } });
    }, [data, player, slug]);

    return (
        <div className="container mx-auto max-w-4xl px-4 py-6 lg:px-8">
            <header className={`relative overflow-hidden rounded-xl text-white shadow-lg ${event.theme.header}`}>
                <SeasonScene season={event.season} />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent sm:bg-gradient-to-r sm:from-black/75 sm:via-black/35 sm:via-50% sm:to-transparent rtl:sm:bg-gradient-to-l"
                />
                <div className="relative flex min-h-[18rem] flex-col justify-end p-6 pt-16 sm:min-h-[16rem] sm:max-w-[65%] sm:justify-center sm:p-8">
                    <p className={`text-sm font-semibold uppercase tracking-widest ${event.theme.kicker}`}>
                        {data ? (data.phase === 'upcoming' ? upcomingLabel(data.today, event.start, t, locale) : t(`event.phase.${data.phase}` as TranslationKey)) : '\u00a0'}
                    </p>
                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight drop-shadow sm:text-5xl">
                        <span aria-hidden="true">{event.emoji} </span>
                        {t(event.copy.title)}
                    </h1>
                    <p className={`mt-2 max-w-xl ${event.theme.subtitle}`}>{t(event.copy.subtitle)}</p>
                    {data ? <HeaderTimer event={event} today={data.today} /> : null}
                </div>
                <FxToggle season={event.season} t={t} />
            </header>

            {showHeadline && headline && featureTitle ? (
                <div className="mt-6">
                    <SeasonFeatureCard event={headline.event} feature={headline.feature} title={featureTitle} where="event" />
                </div>
            ) : null}

            {jamShelf}

            {!data && !failed ? <div className="mt-6 h-48 animate-pulse rounded-lg border border-border_detail bg-color_sec" aria-busy="true" /> : null}

            {data ? (
                <>
                    {data.phase === 'live' && data.todayChallenge ? <TodayCard data={data} t={t} /> : null}
                    {slug === 'lunar-new-year-2027' ? <TetGroupGoals /> : null}
                    {data.phase === 'ended' ? (
                        <p className="mt-6 rounded-lg border border-border_detail bg-color_sec p-6 text-color_text">{t('event.ended.note')}</p>
                    ) : null}
                    <ScoreCard data={data} t={t} event={event} />
                    <Calendar data={data} t={t} event={event} />
                    <Boards data={data} t={t} slug={slug} />
                </>
            ) : null}
            <Rules t={t} event={event} />
            {/* Doc 36 · "Đồng hành cùng sự kiện": last on the page, nothing when there is no approved sponsor. */}
            <EventSponsors groups={[{ sponsors }]} className="mt-6" />
        </div>
    );
}

function HeaderTimer({ event, today }: { event: SeasonalEvent; today: string }) {
    const timer = useSeasonTimer(event, today, useNow());
    return (
        <p role="timer" className="mt-3 min-h-5 text-sm font-medium tabular-nums text-zinc-100">
            {timer ? (
                <>
                    <span aria-hidden="true">⏳ </span>
                    {timer}
                </>
            ) : null}
        </p>
    );
}

function TodayCard({ data, t }: { data: EventData; t: T }) {
    const c = data.todayChallenge!;
    const day = data.days.find((d) => d.day === c.day);
    const game = day?.game;
    if (!game) return null;
    const r = ratio(c);
    const done = Boolean(c.progress?.done);
    return (
        <section aria-labelledby="event-today" className="mt-6 grid grid-cols-[96px_1fr] gap-4 rounded-lg border border-border_detail bg-color_sec p-4 sm:grid-cols-[200px_1fr] sm:p-6">
            <Link href={`${playPath(game.id)}`} className="relative block aspect-[4/3] overflow-hidden rounded-md bg-zinc-200 dark:bg-zinc-800" tabIndex={-1} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cardImageUrl(game.image, 320)} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </Link>
            <div className="min-w-0">
                <p id="event-today" className="text-xs font-semibold uppercase tracking-wide text-color_accent">
                    {t('event.today')}
                </p>
                <p className="mt-1 text-xl font-semibold text-color_text">
                    {t(`daily.goal.${c.goal}` as TranslationKey, { target: c.target, game: game.title })}
                </p>
                <p className="mt-1 text-sm text-color_text_sec">{done ? t('event.todayDone') : t('event.rules.challenge')}</p>
                {c.progress ? (
                    <div
                        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(r * 100)}
                    >
                        <div className={`h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-color_accent'}`} style={{ width: `${Math.round(r * 100)}%` }} />
                    </div>
                ) : null}
                <Link
                    href={`${playPath(game.id)}`}
                    className="mt-4 inline-flex items-center rounded-md bg-color_accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    {t('daily.play')}
                </Link>
            </div>
        </section>
    );
}

function ScoreCard({ data, t, event }: { data: EventData; t: T; event: SeasonalEvent }) {
    const score = data.score ?? { points: 0, daysDone: 0, badge: false };
    const total = data.days.length;
    const pct = Math.min(1, score.daysDone / event.badgeDays);
    return (
        <section aria-labelledby="event-score" className="mt-6 grid gap-4 rounded-lg border border-border_detail bg-color_sec p-4 sm:grid-cols-3 sm:p-6">
            <h2 id="event-score" className="sr-only">
                {t('event.myScore')}
            </h2>
            <div>
                <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('event.myScore')}</p>
                <p className="mt-1 text-3xl font-bold text-color_text">{score.points}</p>
            </div>
            <div>
                <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('event.calendar')}</p>
                <p className="mt-1 text-lg font-semibold text-color_text">{t('event.daysDone', { n: score.daysDone, total })}</p>
            </div>
            <div>
                <p className="text-xs uppercase tracking-wide text-color_text_sec">{t(`badge.${event.badge}.name` as TranslationKey)}</p>
                <p className="mt-1 text-sm text-color_text">
                    <span aria-hidden="true">{score.badge ? '🏅 ' : '🔒 '}</span>
                    {score.badge ? t(event.copy.badgeEarned) : t(event.copy.badgeProgress, { target: event.badgeDays })}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.round(pct * 100)}%` }} />
                </div>
            </div>
        </section>
    );
}

/** A locked day, wrapped like the season's gift: a ribboned box at Christmas, a red envelope at Tết. */
function LockedGift({ season, index }: { season: SeasonalEvent['season']; index: number }) {
    if (season === 'tet') {
        return (
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-red-600 to-red-800">
                <span className="absolute inset-x-0 top-0 h-1/3 rounded-b-[50%] bg-red-700/80 shadow-[0_2px_0_rgba(0,0,0,0.15)]" />
                <span className="absolute left-1/2 top-1/3 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-300 text-lg text-red-700 ring-2 ring-amber-200">
                    ✿
                </span>
            </span>
        );
    }
    const box = index % 2 === 0 ? 'from-red-600 to-red-800' : 'from-emerald-600 to-emerald-800';
    return (
        <span aria-hidden="true" className={`absolute inset-0 bg-gradient-to-br ${box}`}>
            <span className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 bg-amber-300/90" />
            <span className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 bg-amber-300/90" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl">🎀</span>
        </span>
    );
}

function Calendar({ data, t, event }: { data: EventData; t: T; event: SeasonalEvent }) {
    const now = useNow();
    // The next gift to open is the first locked day after today.
    const nextLocked = data.phase === 'live' ? data.days.find((d) => d.day > data.today && !d.game)?.day : undefined;
    const hint = now ? clockText(nextVnMidnight(now).getTime() - now.getTime()) : null;
    return (
        <section aria-labelledby="event-calendar" className="mt-6">
            <h2 id="event-calendar" className="text-xl font-bold text-color_text">
                {t('event.calendar')}
            </h2>
            <ol className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7">
                {data.days.map((d, index) => {
                    const isToday = d.day === data.today;
                    const label = `${Number(d.day.slice(8, 10))}/${d.day.slice(5, 7)}`;
                    const body = (
                        <>
                            <div className="relative aspect-[4/3] overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                                {d.game ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={cardImageUrl(d.game.image, 160)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                                ) : (
                                    <LockedGift season={event.season} index={index} />
                                )}
                                {d.done ? (
                                    <span className="absolute end-1 top-1 rounded-full bg-emerald-500 px-1.5 text-xs font-bold text-white" aria-hidden="true">
                                        ✓
                                    </span>
                                ) : null}
                            </div>
                            <div className="p-2">
                                <p className="text-xs font-semibold text-color_text">{label}</p>
                                <p className="truncate text-xs text-color_text_sec">
                                    {d.game ? d.game.title : d.day === nextLocked && hint ? t('season.giftHint', { time: hint }) : t('event.locked')}
                                </p>
                                {d.points > 0 ? <p className="text-xs font-semibold text-color_accent">{t('event.points', { n: d.points })}</p> : null}
                            </div>
                        </>
                    );
                    const cls = `block overflow-hidden rounded-lg border bg-color_sec ${isToday ? 'season-glow border-amber-400 ring-2 ring-amber-400' : 'border-border_detail'}`;
                    return (
                        <li key={d.day} aria-current={isToday ? 'date' : undefined} aria-label={`${label}: ${d.done ? '✓' : d.game ? d.game.title : t('event.locked')}`}>
                            {d.game ? (
                                <Link href={`${playPath(d.game.id)}`} className={`${cls} hover:border-color_accent`}>
                                    {body}
                                </Link>
                            ) : (
                                <div className={cls}>{body}</div>
                            )}
                        </li>
                    );
                })}
            </ol>
            <p className="mt-2 text-xs text-color_text_sec">{t('daily.syncNote')}</p>
        </section>
    );
}

function Boards({ data, t, slug }: { data: EventData; t: T; slug: string }) {
    return (
        <section aria-labelledby="event-boards" className="mt-8">
            <h2 id="event-boards" className="text-xl font-bold text-color_text">
                {t('event.boards')}
            </h2>
            {!data.signedIn || !data.boards || data.boards.length === 0 ? (
                // S13 · No group board to show: a sample board ("Mẫu") with the player's own points, and a game to play.
                <SampleBoard data={data} slug={slug} />
            ) : (
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    {data.boards.map((board) => (
                        <div key={board.groupId} className="rounded-lg border border-border_detail bg-color_sec p-4">
                            <h3 className="font-semibold text-color_text">
                                <Link href={`/friends/${board.groupId}`} className="hover:underline">
                                    {board.name}
                                </Link>
                            </h3>
                            <ol className="mt-2 divide-y divide-border_detail">
                                {board.rows.map((row, i) => (
                                    <li key={`${row.nickname}-${i}`} className={`flex items-center justify-between gap-3 py-2 text-sm ${row.me ? 'font-semibold' : ''}`}>
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span className="w-5 text-end text-color_text_sec">{row.points === null ? '–' : i + 1}</span>
                                            <span className="truncate text-color_text">
                                                {row.nickname}
                                                {row.me ? ` (${t('event.boards.you')})` : ''}
                                            </span>
                                        </span>
                                        <span className="shrink-0 text-color_text_sec">
                                            {row.points === null
                                                ? t('event.boards.paused')
                                                : `${t('event.points', { n: row.points })} · ${row.daysDone}/${data.days.length}`}
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

function Rules({ t, event }: { t: T; event: SeasonalEvent }) {
    return (
        <section aria-labelledby="event-rules" className="mt-8 rounded-lg border border-border_detail bg-color_sec p-4 sm:p-6">
            <h2 id="event-rules" className="font-bold text-color_text">
                {t('event.rules.title')}
            </h2>
            <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-color_text_sec">
                <li>{t('event.rules.challenge')}</li>
                <li>{t('event.rules.rounds')}</li>
                <li>{t(event.copy.badgeProgress, { target: event.badgeDays })}</li>
                <li>{t('event.rules.fair')}</li>
            </ul>
        </section>
    );
}
