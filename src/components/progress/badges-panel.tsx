'use client';

/**
 * B4 · Badges, the former /passport merged in. Data badges are recomputed from
 * the server's numbers; practice-plan badges from the plans on this device. The ones closest to done come first
 * (`nearestFirst`); a phone shows four and one button for the rest.
 */

import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { computeDataBadges, nearestFirst, type DataBadgeId } from '@/src/lib/player/badges';
import { computePassport, type PassportData } from '@/src/lib/passport';
import { useProgressState } from './use-progress-state';
import { PLAN_EVENT } from '@/src/lib/gamePlanProgress';

const ICONS: Partial<Record<DataBadgeId, string>> = {
    explorer: '🧭', persistent: '🔥', recorder: '🏆', guide: '🤝', christmas2026: '🎄', tet2027: '🧧', astroThere: '🔭',
    orbitKeeper: '🛰️', loveSeason: '💝', chipFriend: '🐣', jamMarketXmas: '🛍️', jamMarket: '🛍️',
};

/** Badges a phone shows before "Xem tất cả". */
const PHONE_FIRST = 4;

export function BadgesPanel() {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const progress = player?.progress ?? null;
    const [plans, setPlans] = useState<PassportData | null>(null);
    const [all, setAll] = useState(false);
    const { state } = useProgressState();

    useEffect(() => {
        const update = () => setPlans(computePassport());
        update();
        // A6: plans arrive from IndexedDB and the server after the first render.
        window.addEventListener(PLAN_EVENT, update);
        return () => window.removeEventListener(PLAN_EVENT, update);
    }, []);

    const badges = useMemo(
        () =>
            nearestFirst(computeDataBadges({
                gamesPlayed: progress?.stats?.gamesPlayed ?? 0,
                longestStreak: progress?.longestStreak ?? 0,
                personalBests: progress?.stats?.personalBests ?? 0,
                qualifiedReferrals: progress?.stats?.qualifiedReferrals ?? 0,
                christmas2026Days: progress?.stats?.christmas2026Days,
                tet2027Days: progress?.stats?.tet2027Days,
                astroMoments: progress?.stats?.astroMoments,
                loveSeasonChapters: progress?.stats?.loveSeasonChapters,
                threeBodySteps: progress?.stats?.threeBodySteps,
                chipCareDays: progress?.stats?.chipCareDays,
                jamTet2027Games: progress?.stats?.jamTet2027Games,
                jamChristmas2026Games: progress?.stats?.jamChristmas2026Games,
            })),
        [progress]
    );

    // Zeros for a player who has badges read as a loss. The level card says what went wrong and offers a retry.
    if (state === 'failed') return null;
    if (state === 'loading') return <div aria-hidden className="min-h-96 rounded-lg border border-border_detail bg-color_sec motion-safe:animate-pulse" />;

    return (
        <section id="badges" aria-labelledby="badges-title" className="scroll-mt-28 rounded-lg border border-border_detail bg-color_sec p-4 sm:p-6">
            <h2 id="badges-title" className="text-xl font-bold text-color_text">
                {t('badges.title')}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {badges.map((badge, i) => {
                    const target = badge.next ?? badge.tiers[badge.tiers.length - 1];
                    const pct = Math.min(1, badge.value / target);
                    const earned = badge.tier > 0;
                    return (
                        <li key={badge.id} className={`${!all && i >= PHONE_FIRST ? 'hidden sm:flex' : 'flex'} flex-col items-center rounded-2xl border-2 p-3 text-center ${earned ? 'border-amber-500/70 bg-amber-500/10' : 'border-border_detail bg-color_main'}`}>
                            <span className={`text-5xl ${earned ? '' : 'opacity-40 grayscale'}`} aria-hidden="true">
                                {ICONS[badge.id] ?? '🏅'}
                            </span>
                            <span className="mt-1 text-sm tracking-widest text-amber-600 dark:text-amber-400" aria-label={`${badge.tier}/${badge.tiers.length}`}>
                                {'★'.repeat(badge.tier)}
                                <span className="text-color_text_sec">{'☆'.repeat(badge.tiers.length - badge.tier)}</span>
                            </span>
                            <h3 className="mt-1 text-sm font-bold text-color_text">{t(badge.nameKey)}</h3>
                            <p className="mt-1 text-xs text-color_text_sec">{t(badge.descKey, { target })}</p>
                            <div className="mt-auto w-full pt-3">
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                                    <div className="h-full rounded-full bg-amber-500" style={{ width: `${Math.round(pct * 100)}%` }} />
                                </div>
                                <p className="mt-1 text-xs text-color_text_sec">
                                    {badge.next !== null ? `${Math.min(badge.value, target)}/${target}` : t('badges.maxed')}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {badges.length > PHONE_FIRST ? (
                <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-3 flex min-h-11 w-full items-center justify-center rounded-lg border border-border_detail text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent sm:hidden">
                    {all ? t('gamif.showLess') : t('gamif.showAll', { n: badges.length })}
                </button>
            ) : null}

            {plans && plans.plans > 0 ? (
                <div className="mt-6">
                    <h3 className="text-sm font-semibold text-color_text">{t('badges.plans')}</h3>
                    <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
                        {plans.badges.map((badge) => (
                            <li
                                key={badge.id}
                                className={`rounded-xl border p-3 text-center ${badge.unlocked ? 'border-color_accent bg-color_main' : 'border-border_detail bg-color_main opacity-75'}`}
                            >
                                <span className="block text-2xl" aria-hidden="true">
                                    {badge.unlocked ? '🏅' : '🔒'}
                                </span>
                                <p className="mt-1 text-xs font-bold text-color_text">{t(badge.nameKey)}</p>
                                <p className="mt-1 text-xs text-color_text_sec">
                                    {badge.unlocked ? '✓' : `${badge.progress}/${badge.target}`}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </section>
    );
}
