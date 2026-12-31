'use client';

/**
 * Second on /gamification, under the level: the streak (its only place), this week, three small goals for
 * today and one button into a game. Nothing counts down and nothing is lost by stopping.
 */

import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { RULE_BOOK } from '@/src/lib/gamification/rules';
import { MONTH_TARGET, type TodayQuests } from '@/src/lib/player/today-shape';
import { useProgressState } from './use-progress-state';

const xpOf = (type: string) => RULE_BOOK.find((r) => r.type === type)?.xp ?? 0;

export function TodayPanel() {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const progress = player?.progress ?? null;
    const { state } = useProgressState();
    const [data, setData] = useState<TodayQuests | null>(null);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const retry = useCallback(() => setAttempt((n) => n + 1), []);

    useEffect(() => {
        if (!identity || identity.ephemeral) return;
        let live = true;
        setError(false);
        fetch('/api/player/today', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                const body = await res.json().catch(() => null);
                if (!res.ok || !body?.quests) throw new Error(String(res.status));
                if (live) setData(body);
            })
            .catch(() => live && setError(true));
        return () => {
            live = false;
        };
    }, [identity, attempt, progress?.totalXp]);

    const format = (day: string, options: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, { ...options, timeZone: 'UTC' });
    const quests = [
        { id: 'round', label: t('today.round'), xp: xpOf('ROUND_FINISHED'), href: '/play', done: data?.quests.round },
        { id: 'newGame', label: t('today.newGame'), xp: xpOf('NEW_GAME_TRIED'), href: '/play', done: data?.quests.newGame },
        { id: 'daily', label: t('today.daily'), xp: xpOf('DAILY_CHALLENGE_DONE'), href: '/daily', done: data?.quests.daily },
    ];
    const done = quests.filter((q) => q.done).length;
    // Room is kept for what is on its way, so nothing under it jumps.
    const waiting = !data && !error && !identity?.ephemeral;
    const card = 'rounded-2xl border border-border_detail bg-color_sec p-4 sm:p-6';

    return (
        <section aria-labelledby="today-title" className={`grid gap-4 ${data || waiting ? 'md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]' : ''}`}>
            <div className={card}>
                <div className="flex items-center gap-3">
                    <span aria-hidden className="text-4xl">🔥</span>
                    {/* No row of zeros for a new player: the first step instead. */}
                    {progress?.currentStreak ? (
                        <div className="min-w-0 text-color_text">
                            <p>
                                <span className="text-4xl font-bold tabular-nums">{progress.currentStreak}</span>{' '}
                                <span className="text-sm font-semibold">{t('today.streakDays')}</span>
                            </p>
                            <p className="text-xs text-color_text_sec">{t('gamif.longestStreak', { count: progress.longestStreak })}</p>
                        </div>
                    ) : state === 'ready' ? (
                        <p className="min-w-0 text-base font-semibold text-color_text">{t('gamif.firstStep')}</p>
                    ) : (
                        <span aria-hidden className={`h-12 flex-1 rounded-lg ${state === 'loading' ? 'bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-700' : ''}`} />
                    )}
                </div>
                {data ? (
                    <ol className="mt-4 grid grid-cols-7 gap-1 text-center">
                        {data.week.map((d) => (
                            <li key={d.day} aria-label={`${format(d.day, { weekday: 'long' })}${d.played ? ' ✓' : ''}`} aria-current={d.day === data.day ? 'date' : undefined}>
                                <span aria-hidden className={`block truncate text-xs ${d.day === data.day ? 'font-bold text-color_text' : 'text-color_text_sec'}`}>{format(d.day, { weekday: 'narrow' })}</span>
                                <span aria-hidden className={`mx-auto mt-1 flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold ${d.played ? 'border-emerald-500 bg-emerald-500 text-white' : d.day === data.day ? 'border-color_accent' : 'border-border_detail'}`}>
                                    {d.played ? '✓' : ''}
                                </span>
                            </li>
                        ))}
                    </ol>
                ) : waiting ? (
                    <div aria-hidden className="mt-4 h-14 rounded-lg bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-700" />
                ) : null}
                <p className="mt-2 text-xs text-color_text_sec">{t('gamif.restDayNote')}</p>

                <h2 id="today-title" className="mt-6 flex items-baseline justify-between gap-3 text-lg font-bold text-color_text">
                    {t('today.title')}
                    {data ? <span className="text-sm font-semibold tabular-nums text-color_text_sec">{done}/{quests.length}</span> : null}
                </h2>
                {error ? (
                    <div role="alert" className="mt-2 text-sm text-color_text">
                        <p>{t('played.error')}</p>
                        <button type="button" onClick={retry} className="mt-2 min-h-11 rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">{t('played.retry')}</button>
                    </div>
                ) : null}
                <ul className="mt-2 space-y-2">
                    {quests.map((q) => (
                        <li key={q.id}>
                            <Link href={q.href} prefetch={false} className={`flex min-h-14 items-center gap-3 rounded-xl border-2 px-3 py-2 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent ${q.done ? 'border-emerald-500/70 bg-emerald-500/5' : 'border-border_detail'}`}>
                                <span aria-hidden className="text-xl">{q.done ? '✅' : '⭕'}</span>
                                <span className="min-w-0 flex-1 text-sm font-semibold text-color_text">{q.label}</span>
                                <span className="flex-none text-sm font-bold tabular-nums text-color_accent">+{q.xp} XP</span>
                            </Link>
                        </li>
                    ))}
                </ul>
                {done === quests.length ? <p className="mt-3 text-sm font-semibold text-color_text">🎉 {t('today.allDone')}</p> : null}
                <Link href={data?.quests.daily ? '/play' : '/daily'} prefetch={false} className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-color_accent px-5 text-base font-bold text-white hover:opacity-90 dark:text-background">
                    ▶ {t('today.play')}
                </Link>
            </div>

            {waiting ? <div aria-hidden className={`${card} min-h-44 motion-safe:animate-pulse`} /> : null}
            {data ? (
            <div className={`${card} flex flex-col items-center justify-center text-center`}>
                <span aria-hidden className={`text-6xl ${data.monthDone >= MONTH_TARGET ? '' : 'grayscale'}`}>🏵️</span>
                <h2 className="mt-3 text-lg font-bold text-color_text">
                    {t('today.month').replace('{month}', format(data.day, { month: 'long' }))}
                </h2>
                <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                    <div className="h-full rounded-full bg-amber-500" style={{ width: `${Math.min(100, Math.round((data.monthDone / MONTH_TARGET) * 100))}%` }} />
                </div>
                <p className="mt-2 text-sm text-color_text_sec">{t('today.monthCount').replace('{n}', String(Math.min(data.monthDone, MONTH_TARGET))).replace('{target}', String(MONTH_TARGET))}</p>
            </div>
            ) : null}
        </section>
    );
}
