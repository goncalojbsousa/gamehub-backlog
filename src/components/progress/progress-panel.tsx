'use client';

/**
 * B4 · Level, XP and streak, for guests and signed-in players alike. Numbers
 * come from the PlayerProvider snapshot (GET /api/player/me, then every sync).
 */

import Link from 'next/link';
import { useEffect } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { RULE_BOOK, levelProgress } from '@/src/lib/gamification/rules';

export function ProgressPanel() {
    const { t } = useLanguage();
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
                    <p className="mt-1 text-3xl font-bold text-color_text">{lp.level}</p>
                    <p className="mt-1 text-xs text-color_text_sec">
                        {t('gamif.hud.levelProgress', {
                            xp: lp.xpIntoLevel,
                            next: lp.xpForNextLevel - (totalXp - lp.xpIntoLevel),
                        })}
                    </p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                        <div className="h-full rounded-full bg-color_accent" style={{ width: `${Math.round(lp.progress * 100)}%` }} />
                    </div>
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

            <div className="mt-8 border-t border-border_detail pt-6">
                <h3 className="text-lg font-semibold text-color_text">{t('gamif.rules.title')}</h3>
                <ul className="mt-3 space-y-1.5">
                    {RULE_BOOK.map((rule) => (
                        <li key={rule.type} className="flex items-center justify-between gap-4 text-sm">
                            <span className="text-color_text">
                                {t(`gamif.event.${rule.type}` as Parameters<typeof t>[0])}
                                {rule.dailyCap !== null ? (
                                    <span className="text-color_text_sec"> · {t('gamif.rules.cap', { cap: rule.dailyCap })}</span>
                                ) : rule.perGame ? (
                                    <span className="text-color_text_sec"> · {t(rule.perGame === 'day' ? 'gamif.rules.perGameDay' : 'gamif.rules.perGameOnce')}</span>
                                ) : null}
                            </span>
                            <span className="shrink-0 font-semibold text-color_accent">+{rule.xp} XP</span>
                        </li>
                    ))}
                </ul>
                <p className="mt-3 text-xs text-color_text_sec">{t('gamif.rules.note')}</p>
            </div>
        </section>
    );
}
