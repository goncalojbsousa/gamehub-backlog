'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { loadProgress, markStageDone, type PlanProgress } from '@/src/lib/gamePlanProgress';
import { useLanguage } from '@/src/context/languageContext';

/**
 * Floating stage bar for a game opened from a Game Plan (design S6).
 *
 * Armed by the query the panel puts on its links — `/play/{id}?plan=…&stage=N`
 * — so a visitor who types /play/… directly never sees it (Zero-Tracking:
 * no global "you are in a plan" flag, the URL is the whole context). Reading
 * happens in an effect from `window.location`, which keeps the statically
 * generated /play pages server-renderable and avoids useSearchParams'
 * Suspense requirement.
 *
 * The bar never auto-completes anything: the player taps "Đã chơi xong ✓",
 * mirroring the manual, no-pressure finish of the charter's stage design.
 */
export const PlanStageBar: React.FC = () => {
    const { t } = useLanguage();
    const [progress, setProgress] = useState<PlanProgress | null>(null);
    const [stage, setStage] = useState<number>(0);
    const [armed, setArmed] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const hash = params.get('plan');
        const stageParam = Number(params.get('stage'));
        if (!hash || !(stageParam === 1 || stageParam === 2 || stageParam === 3)) return;
        const record = loadProgress(hash);
        // The record must be the plan the URL points at; a stale key from an
        // older term would otherwise show a bar for the wrong journey.
        if (!record) return;
        setStage(stageParam);
        setProgress(record);
        setArmed(true);

        // Returning from the game via back/forward can restore the page from
        // bfcache with this effect skipped — re-sync on every show.
        const sync = () => {
            const fresh = loadProgress(hash);
            if (fresh) setProgress(fresh);
        };
        window.addEventListener('pageshow', sync);
        window.addEventListener('game9k:plan-progress', sync);
        return () => {
            window.removeEventListener('pageshow', sync);
            window.removeEventListener('game9k:plan-progress', sync);
        };
    }, []);

    if (!armed || !progress || stage === 0) return null;

    const stageDone = progress.done.includes(stage);
    const nextStage = ([1, 2, 3] as const).find((s) => !progress.done.includes(s));

    const handleDone = () => {
        const updated = markStageDone(
            new URLSearchParams(window.location.search).get('plan') ?? '',
            progress.term,
            stage,
        );
        if (updated) setProgress(updated);
    };

    const planHref = `/search?term=${encodeURIComponent(progress.term)}`;

    return (
        <div
            role="status"
            aria-label={t('play.planBar.stage', { n: stage })}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border_detail bg-color_sec/95 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] backdrop-blur"
        >
            <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 sm:gap-3">
                <span className="rounded-full bg-color_reverse_sec px-3 py-1 text-xs font-bold text-color_main">
                    {stageDone ? `✓ ${t('play.planBar.stage', { n: stage })}` : t('play.planBar.stage', { n: stage })}
                </span>

                {stageDone ? (
                    <>
                        <span className="text-sm font-medium text-color_success">
                            {t('play.planBar.done')}
                        </span>
                        <Link
                            href={planHref}
                            className="ml-auto inline-flex min-h-[44px] items-center rounded-lg bg-color_reverse_sec px-4 py-2 text-sm font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                        >
                            {nextStage
                                ? t('search.plan.continueStage', { n: nextStage })
                                : t('play.planBar.back')}
                        </Link>
                    </>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={handleDone}
                            className="ml-auto inline-flex min-h-[44px] items-center rounded-lg bg-color_reverse_sec px-4 py-2 text-sm font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                        >
                            ✓ {t('play.planBar.done')}
                        </button>
                        <Link
                            href={planHref}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-border_detail px-4 py-2 text-sm font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        >
                            {t('play.planBar.back')}
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};
