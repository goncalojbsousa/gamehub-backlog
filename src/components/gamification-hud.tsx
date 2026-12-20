'use client';

import Link from '@/src/components/locale-link';
import { useEffect } from 'react';
import { FaFire } from 'react-icons/fa';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { levelProgress, levelTitleKey } from '@/src/lib/gamification/rules';

/**
 * Level / XP / streak heads-up display next to the navbar.
 *
 * Reads the PlayerProvider snapshot, so guests see it too once they have
 * played (spec B4). HP is gone. Status changes and reviews still dispatch
 * `game9k:xp-awarded` / `game9k:status-changed`; the HUD asks the provider
 * for a fresh snapshot then.
 *
 * The caller sets the display class (`hidden xl:inline-flex` in the navbar):
 * an `inline-flex` here would win over `hidden` and push the sign-in button
 * off a phone screen.
 */
export default function GamificationHud({ className = 'inline-flex' }: { className?: string }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const progress = player?.progress ?? null;
    const refresh = player?.refresh;

    useEffect(() => {
        if (!refresh) return;
        const onAward = () => void refresh();
        window.addEventListener('game9k:status-changed', onAward);
        window.addEventListener('game9k:xp-awarded', onAward);
        return () => {
            window.removeEventListener('game9k:status-changed', onAward);
            window.removeEventListener('game9k:xp-awarded', onAward);
        };
    }, [refresh]);

    // A snapshot without a numeric totalXp would read "Level NaN": hide instead.
    if (!progress || !Number.isFinite(progress.totalXp)) return null;
    if (progress.totalXp <= 0 && progress.currentStreak <= 0) return null;
    const lp = levelProgress(progress.totalXp);

    return (
        <Link
            href="/gamification"
            className={`group min-w-0 items-center gap-3 rounded-full border border-border_detail bg-color_sec px-3 py-1.5 text-sm text-color_text transition-colors hover:bg-color_hover ${className}`}
            aria-label={t('gamif.title')}
        >
            <span className="flex min-w-0 items-center gap-1.5 font-semibold">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-color_accent/15 text-xs font-bold text-color_accent">
                    {lp.level}
                </span>
                {/* "Cấp 3 · Người Tập Sự": the number and its title always together (owner 18/12/2026). */}
                <span className="hidden max-w-[14rem] truncate sm:inline">
                    {t('level.pair', { level: lp.level, title: t(levelTitleKey(lp.level)) })}
                </span>
            </span>
            {/* The bar and the streak need a wide screen: on a laptop they pushed
                the sign-in button off the right edge (test 18/12/2026). */}
            <span className="hidden items-center gap-1.5 min-[1920px]:flex" title={t('gamif.hud.xp')}>
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                    <span
                        className="block h-full rounded-full bg-color_accent transition-[width]"
                        style={{ width: `${Math.round(lp.progress * 100)}%` }}
                    />
                </span>
                <span className="text-xs text-color_text_sec">{progress.totalXp} XP</span>
            </span>
            {progress.currentStreak > 0 && (
                <span className="hidden text-xs text-color_text_sec min-[1920px]:inline" title={t('gamif.hud.streak')}>
                    <FaFire className="mr-1 inline text-orange-500" aria-hidden="true" /> {progress.currentStreak}
                </span>
            )}
        </Link>
    );
}
