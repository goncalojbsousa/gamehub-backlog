'use client';

/**
 * B4 · The level, first on /gamification, for guests and signed-in players alike. Numbers come from the
 * PlayerProvider snapshot (GET /api/player/me, then every sync). The streak lives in today-panel.tsx, how XP is
 * earned in `RulesPanel`, at the foot of the page.
 */

import { useEffect } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { LEVEL_FLOORS, MAX_LEVEL, RULE_BOOK, levelProgress, levelTitleKey } from '@/src/lib/gamification/rules';
import { useProgressState } from './use-progress-state';

export function ProgressPanel() {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const progress = player?.progress ?? null;
    const refresh = player?.refresh;
    const { state, retry } = useProgressState();

    useEffect(() => {
        void refresh?.();
    }, [refresh]);

    const totalXp = progress?.totalXp ?? 0;
    const lp = levelProgress(totalXp);

    if (state !== 'ready') {
        return (
            <section aria-label={t('gamif.hud.level')} aria-busy={state === 'loading'} className="flex min-h-[8.75rem] items-center sm:min-h-32 gap-4 rounded-2xl border border-border_detail bg-color_sec p-4 sm:p-6">
                {state === 'failed' ? (
                    <div role="alert" className="text-sm text-color_text">
                        <p>{t('gamif.loadError')}</p>
                        <button type="button" onClick={retry} className="mt-2 min-h-11 rounded-lg border border-border_detail px-4 font-semibold hover:bg-color_hover">{t('played.retry')}</button>
                    </div>
                ) : (
                    <>
                        <span aria-hidden className="h-16 w-16 shrink-0 rounded-full bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-700" />
                        <span aria-hidden className="h-10 flex-1 rounded-lg bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-700" />
                    </>
                )}
            </section>
        );
    }

    return (
        <section aria-labelledby="progress-title" className="rounded-2xl border border-border_detail bg-color_sec p-4 sm:p-6">
            <h2 id="progress-title" className="sr-only">{t('gamif.hud.level')}</h2>
            <div className="flex items-center gap-4">
                <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-color_accent text-3xl font-bold tabular-nums text-white dark:text-background">{lp.level}</span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        {/* The level number and its title are one pair (owner 18/12/2026). */}
                        <p className="text-xl font-bold text-color_text">{t('level.pair', { level: lp.level, title: t(levelTitleKey(lp.level)) })}</p>
                        <p className="text-sm font-semibold tabular-nums text-color_text_sec">{totalXp.toLocaleString(locale)} XP</p>
                    </div>
                    <div aria-hidden className="mt-2 h-3 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                        <div className="h-full rounded-full bg-color_accent" style={{ width: `${Math.round(lp.progress * 100)}%` }} />
                    </div>
                    <p className="mt-1.5 text-sm text-color_text_sec">
                        {lp.level >= MAX_LEVEL
                            ? t('level.max')
                            : t('level.next', {
                                  xp: lp.xpIntoLevel.toLocaleString(locale),
                                  next: (lp.xpForNextLevel - (totalXp - lp.xpIntoLevel)).toLocaleString(locale),
                                  level: lp.level + 1,
                                  title: t(levelTitleKey(lp.level + 1)),
                              })}
                    </p>
                </div>
            </div>
        </section>
    );
}

/** How XP is earned, and the nine levels: read once, so both are folded, with a mark that says they open. */
export function RulesPanel() {
    const { t, locale } = useLanguage();
    const level = levelProgress(useOptionalPlayer()?.progress?.totalXp ?? 0).level;
    const summary = 'flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent [&::-webkit-details-marker]:hidden';
    const mark = <span aria-hidden className="text-color_text_sec transition-transform group-open:rotate-90">▸</span>;
    return (
        <section aria-label={t('gamif.rules.title')} className="divide-y divide-border_detail rounded-lg border border-border_detail bg-color_sec px-4 py-1 sm:px-6">
            <details className="group">
                <summary className={summary}>{t('gamif.rules.title')}{mark}</summary>
                <div className="pb-4">
                    <ul className="space-y-1.5 pr-10 sm:pr-0">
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
                </div>
            </details>
            <details className="group">
                <summary className={summary}>{t('level.path')}{mark}</summary>
                <div className="pb-4">
                    <ol className="grid gap-1 text-sm">
                        {LEVEL_FLOORS.map((floor, i) => (
                            <li
                                key={floor}
                                aria-current={i + 1 === level ? 'step' : undefined}
                                className={`flex items-baseline justify-between gap-2 rounded-md px-2 py-1 ${i + 1 === level ? 'bg-color_accent/15 font-semibold text-color_text' : 'text-color_text_sec'}`}
                            >
                                <span>{t('level.pair', { level: i + 1, title: t(levelTitleKey(i + 1)) })}</span>
                                <span className="shrink-0 tabular-nums">{t('level.from', { xp: floor.toLocaleString(locale) })}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </details>
        </section>
    );
}
