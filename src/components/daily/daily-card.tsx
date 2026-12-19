'use client';

/**
 * B3 · The daily-challenge card: game, goal, progress, reward and the last
 * 7 days. `compact` is the home-page version; the full one lives on /daily.
 */

import { playPath } from '@/src/data/own-games';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { TranslationKey } from '@/src/constants/translations';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { emptyWeek, goalRatio, NO_PROGRESS, useDaily, type DailyData } from './use-daily';

function progressLabel(data: DailyData, t: ReturnType<typeof useLanguage>['t']): string | null {
    const c = data.challenge;
    const p = data.progress;
    if (!c || !p) return null;
    if (c.goal === 'ROUNDS') return t('daily.progressRounds', { n: Math.min(p.rounds, c.target), target: c.target });
    if (c.goal === 'PLAY_MINUTES') {
        return t('daily.progressMinutes', { n: Math.min(Math.floor(p.playMs / 60_000), c.target), target: c.target });
    }
    return t('daily.progressScore', { n: p.bestScore ?? 0 });
}

/**
 * The card's shape while today's challenge loads: same grid, same picture box
 * and about the same text height as the real card, so nothing below it jumps
 * when it arrives (/daily had a layout shift of 0.18 on phones, 18/12/2026).
 */
function DailySkeleton({ compact }: { compact: boolean }) {
    const bar = 'rounded bg-zinc-200 dark:bg-zinc-700';
    return (
        <div aria-busy="true" className="animate-pulse overflow-hidden rounded-lg border border-border_detail bg-color_sec">
            <div className={compact ? 'grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-3 p-4 sm:grid-cols-[8rem_minmax(0,1fr)]' : 'grid gap-6 p-6 sm:grid-cols-[240px_1fr]'}>
                <div className={`shrink-0 rounded-md bg-zinc-200 dark:bg-zinc-800 ${compact ? 'h-20 w-28 sm:row-span-2 sm:h-24 sm:w-32' : 'aspect-[4/3] w-full'}`} />
                {compact ? (
                    <>
                        <div className="min-w-0 self-center sm:self-start">
                            <div className={`h-4 w-24 ${bar}`} />
                            <div className={`mt-2 h-5 w-3/4 ${bar}`} />
                        </div>
                        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
                            <div className={`h-5 w-2/3 ${bar}`} />
                            <div className={`mt-3 h-2 w-full ${bar}`} />
                            <div className={`mt-4 h-9 w-28 ${bar}`} />
                        </div>
                    </>
                ) : (
                    <div className="min-w-0 flex-1">
                        <div className={`h-4 w-24 ${bar}`} />
                        <div className={`mt-2 h-7 w-3/4 ${bar}`} />
                        <div className={`mt-2 h-5 w-2/3 ${bar}`} />
                        <div className={`mt-3 h-2 w-full ${bar}`} />
                        <div className={`mt-4 h-9 w-28 ${bar}`} />
                    </div>
                )}
            </div>
        </div>
    );
}

export function DailyCard({ compact = false, initial = null }: { compact?: boolean; initial?: DailyData | null }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const { data, loading, failed, retry } = useDaily(initial);
    const viewed = useRef(false);

    useEffect(() => {
        if (!data?.challenge || viewed.current || !player?.record) return;
        viewed.current = true;
        void player.record({ kind: 'track', name: 'daily_view', props: { gameSlug: data.challenge.gameSlug, where: compact ? 'home' : 'daily' } });
    }, [data, player, compact]);

    if (loading) {
        return <DailySkeleton compact={compact} />;
    }
    if (!data?.challenge || !data.game) {
        // Never a dead end: say what happened, offer a retry when it was an
        // error, and a way straight into a game either way.
        return compact ? null : (
            <div className="rounded-lg border border-border_detail bg-color_sec p-6">
                <p role="status" className="text-color_text_sec">{t(failed ? 'daily.failed' : 'daily.none')}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                    {failed ? (
                        <button
                            type="button"
                            onClick={retry}
                            className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        >
                            {t('chat.retry')}
                        </button>
                    ) : null}
                    <Link
                        href="/play"
                        className="inline-flex min-h-11 items-center rounded-full bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                    >
                        {t('daily.meanwhile')}
                    </Link>
                </div>
            </div>
        );
    }

    const { challenge, game } = data;
    // The full card always keeps its bar and its 7-day strip (empty before a
    // first round, or while this player's progress is on its way), so the
    // card is the same height from the server's HTML on: no layout shift.
    const progress = data.progress ?? (compact ? null : NO_PROGRESS);
    const week = data.week ?? (compact ? null : emptyWeek(challenge.day));
    const shown: DailyData = { ...data, progress };
    const done = Boolean(progress?.done);
    const ratio = goalRatio(shown);
    const goalText = t(`daily.goal.${challenge.goal}` as TranslationKey, { target: challenge.target, game: gameTitle(game, t) });
    const label = progressLabel(shown, t);
    const onStart = () =>
        void player?.record({ kind: 'track', name: 'daily_start', props: { gameSlug: challenge.gameSlug, where: compact ? 'home' : 'daily' } });
    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });

    return (
        <section
            aria-labelledby={compact ? 'daily-home-title' : 'daily-title'}
            className="overflow-hidden rounded-lg border border-border_detail bg-color_sec"
        >
            {/* Phones: picture and goal side by side, then the rest at full width, so
                nothing leaves an empty column under the picture (18/12/2026). */}
            <div className={compact ? 'grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-3 p-4 sm:grid-cols-[8rem_minmax(0,1fr)]' : 'grid gap-6 p-6 sm:grid-cols-[240px_1fr]'}>
                <Link
                    href={playPath(game.id)}
                    onClick={onStart}
                    className={`relative block shrink-0 overflow-hidden rounded-md bg-zinc-200 dark:bg-zinc-800 ${compact ? 'h-20 w-28 sm:row-span-2 sm:h-24 sm:w-32' : 'aspect-[4/3] w-full'}`}
                    tabIndex={-1}
                    aria-hidden="true"
                >
                    {game.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cardImageUrl(game.image, compact ? 160 : 320)} alt="" loading={compact ? 'lazy' : 'eager'} fetchPriority={compact ? undefined : 'high'} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                    ) : null}
                </Link>
                {compact ? (
                    <>
                        <div className="min-w-0 self-center sm:self-start">
                            <p className="text-xs font-semibold uppercase tracking-wide text-color_accent">
                                {compact ? (
                                    <span id="daily-home-title">{t('daily.title')}</span>
                                ) : null}
                                {challenge.skill ? (
                                    <span className={compact ? 'ms-2 text-color_text_sec' : 'text-color_text_sec'}>
                                        {t(`skill.${challenge.skill}` as TranslationKey)}
                                    </span>
                                ) : null}
                            </p>
                            <p className={`mt-1 font-semibold text-color_text ${compact ? 'text-base' : 'text-xl'}`}>{goalText}</p>
                        </div>
                        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
                            <p className="text-sm text-color_text_sec">{done ? t('daily.done') : t('daily.reward')}</p>

                            {progress ? (
                                <div className="mt-3">
                                    <div
                                        className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
                                        role="progressbar"
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={Math.round(ratio * 100)}
                                        aria-label={label ?? undefined}
                                    >
                                        <div
                                            className={`h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-color_accent'}`}
                                            style={{ width: `${Math.round(ratio * 100)}%` }}
                                        />
                                    </div>
                                    {label ? <p className="mt-1 text-xs text-color_text_sec">{label}</p> : null}
                                </div>
                            ) : null}

                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <Link
                                    href={playPath(game.id)}
                                    onClick={onStart}
                                    className="inline-flex items-center rounded-md bg-color_accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    {t('daily.play')}
                                </Link>
                                {compact ? (
                                    <Link href="/daily" className="inline-flex min-h-11 items-center px-1 text-sm text-color_text_sec underline-offset-2 hover:underline">
                                        {t('daily.open')}
                                    </Link>
                                ) : null}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-color_accent">
                            {compact ? (
                                <span id="daily-home-title">{t('daily.title')}</span>
                            ) : null}
                            {challenge.skill ? (
                                <span className={compact ? 'ms-2 text-color_text_sec' : 'text-color_text_sec'}>
                                    {t(`skill.${challenge.skill}` as TranslationKey)}
                                </span>
                            ) : null}
                        </p>
                        <p className={`mt-1 font-semibold text-color_text ${compact ? 'text-base' : 'text-xl'}`}>{goalText}</p>
                        <p className="mt-1 text-sm text-color_text_sec">{done ? t('daily.done') : t('daily.reward')}</p>

                        {progress ? (
                            <div className="mt-3">
                                <div
                                    className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
                                    role="progressbar"
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={Math.round(ratio * 100)}
                                    aria-label={label ?? undefined}
                                >
                                    <div
                                        className={`h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-color_accent'}`}
                                        style={{ width: `${Math.round(ratio * 100)}%` }}
                                    />
                                </div>
                                {label ? <p className="mt-1 text-xs text-color_text_sec">{label}</p> : null}
                            </div>
                        ) : null}

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <Link
                                href={playPath(game.id)}
                                onClick={onStart}
                                className="inline-flex items-center rounded-md bg-color_accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                            >
                                {t('daily.play')}
                            </Link>
                            {compact ? (
                                <Link href="/daily" className="inline-flex min-h-11 items-center px-1 text-sm text-color_text_sec underline-offset-2 hover:underline">
                                    {t('daily.open')}
                                </Link>
                            ) : null}
                        </div>
                    </div>
                )}
            </div>

            {!compact && week ? (
                <div className="border-t border-border_detail px-6 py-4">
                    <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('daily.week')}</p>
                    <ol className="mt-2 flex gap-2">
                        {week.map((d) => (
                            <li key={d.day} className="flex flex-col items-center gap-1">
                                <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                                        d.active ? 'bg-color_accent text-white' : 'bg-zinc-200 text-color_text_sec dark:bg-zinc-700'
                                    }`}
                                    aria-label={`${d.day}: ${d.active ? '✓' : '–'}`}
                                >
                                    {d.active ? '✓' : ''}
                                </span>
                                <span className="text-[10px] text-color_text_sec" aria-hidden="true">
                                    {weekday.format(new Date(`${d.day}T12:00:00Z`))}
                                </span>
                            </li>
                        ))}
                    </ol>
                    <p className="mt-3 text-xs text-color_text_sec">{t('daily.syncNote')}</p>
                </div>
            ) : null}
        </section>
    );
}
