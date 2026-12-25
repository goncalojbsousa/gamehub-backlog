'use client';

/**
 * B4 · Level, XP and streak, for guests and signed-in players alike. Numbers
 * come from the PlayerProvider snapshot (GET /api/player/me, then every sync).
 */

import Link from '@/src/components/locale-link';
import { useEffect } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { LEVEL_FLOORS, MAX_LEVEL, RULE_BOOK, levelProgress, levelTitleKey } from '@/src/lib/gamification/rules';

export function ProgressPanel() {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const progress = player?.progress ?? null;
    const refresh = player?.refresh;
    const identityKind = player?.identity?.kind ?? null;

    useEffect(() => {
        void refresh?.();
    }, [refresh]);

    const totalXp = progress?.totalXp ?? 0;
    const lp = levelProgress(totalXp);

    return (
        <section aria-labelledby="progress-title" className="rounded-lg border border-border_detail bg-color_sec p-6">
            <h2 id="progress-title" className="sr-only">
                {t('gamif.title')}
            </h2>
            {identityKind === 'guest' || identityKind === 'ephemeral' ? (
                <p className="mb-4 text-sm text-color_text_sec">{t('gamif.guestNote')}</p>
            ) : null}
            {/* A new player sees a first step, not a row of zeros. */}
            {progress && totalXp === 0 ? (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-color_accent/10 p-4">
                    <p className="min-w-0 flex-1 text-sm font-medium text-color_text">{t('gamif.firstStep')}</p>
                    <Link
                        href="/play"
                        className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                    >
                        {t('daily.meanwhile')}
                    </Link>
                </div>
            ) : null}
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                <div className="col-span-2 sm:col-span-1">
                    <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.hud.level')}</p>
                    {/* The level number and its title are one pair (owner 18/12/2026). */}
                    <p className="mt-1 flex items-baseline gap-2 text-color_text">
                        <span className="text-3xl font-bold tabular-nums">{lp.level}</span>
                        <span className="text-base font-semibold">{t(levelTitleKey(lp.level))}</span>
                    </p>
                    <p className="mt-1 text-xs text-color_text_sec">
                        {lp.level >= MAX_LEVEL
                            ? t('level.max')
                            : t('level.next', {
                                  xp: lp.xpIntoLevel,
                                  next: lp.xpForNextLevel - (totalXp - lp.xpIntoLevel),
                                  level: lp.level + 1,
                                  title: t(levelTitleKey(lp.level + 1)),
                              })}
                    </p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                        <div className="h-full rounded-full bg-color_accent" style={{ width: `${Math.round(lp.progress * 100)}%` }} />
                    </div>
                    {/* The nine levels and their titles, so the number always reads with its meaning. */}
                    <details className="group mt-2">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-color_accent [&::-webkit-details-marker]:hidden">
                            <span aria-hidden className="transition-transform group-open:rotate-90">▸</span>
                            {t('level.path')}
                        </summary>
                        <ol className="mt-1 grid gap-1 text-xs">
                            {LEVEL_FLOORS.map((floor, i) => (
                                <li
                                    key={floor}
                                    aria-current={i + 1 === lp.level ? 'step' : undefined}
                                    className={`flex items-baseline justify-between gap-2 rounded-md px-2 py-1 ${i + 1 === lp.level ? 'bg-color_accent/15 font-semibold text-color_text' : 'text-color_text_sec'}`}
                                >
                                    <span>{t('level.pair', { level: i + 1, title: t(levelTitleKey(i + 1)) })}</span>
                                    <span className="shrink-0 tabular-nums">{t('level.from', { xp: floor.toLocaleString(locale) })}</span>
                                </li>
                            ))}
                        </ol>
                    </details>
                </div>
                <div>
                    <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.hud.streak')}</p>
                    <p className="mt-1 text-3xl font-bold text-color_text">{progress?.currentStreak ?? 0}</p>
                    <p className="text-xs text-color_text_sec">
                        {t('gamif.longestStreak', { count: progress?.longestStreak ?? 0 })}
                    </p>
                    <p className="mt-2 text-xs text-color_text_sec">{t('gamif.restDayNote')}</p>
                </div>
                <div>
                    <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('gamif.hud.xp')}</p>
                    <p className="mt-1 text-3xl font-bold text-color_text">{totalXp}</p>
                </div>
            </div>

            <details className="mt-6 border-t border-border_detail pt-2">
                <summary className="flex min-h-11 cursor-pointer items-center text-lg font-semibold text-color_text">{t('gamif.rules.title')}</summary>
                <ul className="mt-3 space-y-1.5 pr-10 sm:pr-0">
                    {RULE_BOOK.map((rule) => (
                        // The XP first, in its own column: easier to scan, and nothing sits on the right edge where Chip's button floats on a phone.
                        <li key={rule.type} className="flex items-baseline gap-3 text-sm">
                            <span className="w-14 shrink-0 font-semibold tabular-nums text-color_accent">+{rule.xp} XP</span>
                            <span className="min-w-0 text-color_text">
                                {t(`gamif.event.${rule.type}` as Parameters<typeof t>[0])}
                                {rule.dailyCap !== null ? (
                                    <span className="text-color_text_sec"> · {t('gamif.rules.cap', { cap: rule.dailyCap })}</span>
                                ) : rule.perGame ? (
                                    <span className="text-color_text_sec"> · {t(rule.perGame === 'day' ? 'gamif.rules.perGameDay' : 'gamif.rules.perGameOnce')}</span>
                                ) : null}
                            </span>
                        </li>
                    ))}
                </ul>
                <p className="mt-3 text-xs text-color_text_sec">{t('gamif.rules.note')}</p>
            </details>
        </section>
    );
}
