'use client';

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import {
    PLAN_EVENT,
    loadProgress,
    markStageDone,
    markStageTogether,
    type PlanProgress,
} from '@/src/lib/gamePlanProgress';
import { planHash } from '@/src/lib/gamePlanIntent';
import { useLanguage } from '@/src/context/languageContext';

const PRIMARY =
    'inline-flex min-h-[44px] items-center rounded-lg bg-color_reverse_sec px-4 py-2 text-sm font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text';
const SECONDARY =
    'inline-flex min-h-[44px] items-center rounded-lg border border-border_detail px-4 py-2 text-sm font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

/**
 * Stage bar for a game opened from a Game Plan (design S6).
 *
 * Armed by the query the panel puts on its links —
 * `/play/{id}?plan=…&stage=N&term=…` — so a visitor who types /play/…
 * directly never sees it: the URL is the whole context. The term is checked
 * against the hash, so the bar works for a plan not started yet (the first
 * ✓ creates its record), after a reload and from a shared link. Older links
 * without `term` arm once the stored record arrives.
 *
 * The bar never completes anything by itself and never starts the next game:
 * the player taps "Đã chơi xong ✓", and may say they played it together with
 * someone. A thin strip at the bottom with no timer, no streak, no count-down
 * (rule P6); it can be closed and stays closed for this page.
 */
export const PlanStageBar: React.FC = () => {
    const { t } = useLanguage();
    const [ctx, setCtx] = useState<{ hash: string; term: string; stage: number } | null>(null);
    const [progress, setProgress] = useState<PlanProgress | null>(null);
    const [closed, setClosed] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const hash = params.get('plan');
        const stage = Number(params.get('stage'));
        if (!hash || !(stage === 1 || stage === 2 || stage === 3)) return;
        const termParam = (params.get('term') ?? '').slice(0, 200);
        // A term that does not hash to the plan is ignored (edited or stale link).
        const term = termParam && planHash(termParam) === hash ? termParam : '';

        const sync = () => {
            const record = loadProgress(hash);
            setProgress(record);
            const known = term || record?.term || '';
            if (known) setCtx({ hash, term: known, stage });
        };
        sync();
        // Records arrive from IndexedDB / the server after the first render,
        // and back/forward can restore the page from bfcache: re-read on both.
        window.addEventListener('pageshow', sync);
        window.addEventListener(PLAN_EVENT, sync);
        return () => {
            window.removeEventListener('pageshow', sync);
            window.removeEventListener(PLAN_EVENT, sync);
        };
    }, []);

    if (!ctx || closed) return null;
    const { hash, term, stage } = ctx;

    const done = progress?.done ?? [];
    const stageDone = done.includes(stage);
    const together = progress?.together?.includes(stage) ?? false;
    const nextStage = ([1, 2, 3] as const).find((s) => !done.includes(s));
    const planHref = `/search?term=${encodeURIComponent(term)}#game-plan`;

    const handleDone = () => {
        const updated = markStageDone(hash, term, stage);
        if (updated) setProgress(updated);
    };
    const handleTogether = () => {
        const updated = markStageTogether(hash, term, stage);
        if (updated) setProgress(updated);
    };

    return (
        <div
            role="status"
            aria-label={t('play.planBar.stage', { n: stage })}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border_detail bg-color_sec/95 px-3 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] backdrop-blur"
        >
            <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 sm:gap-3">
                <span className="rounded-full bg-color_reverse_sec px-3 py-1 text-xs font-bold text-color_main">
                    {stageDone ? `✓ ${t('play.planBar.stage', { n: stage })}` : t('play.planBar.stage', { n: stage })}
                </span>

                {stageDone ? (
                    <>
                        {together ? (
                            <span className="text-sm font-medium text-color_success">{t('search.plan.playedTogether')}</span>
                        ) : (
                            <button type="button" onClick={handleTogether} className={SECONDARY}>
                                {t('play.planBar.together')}
                            </button>
                        )}
                        <Link href={planHref} className={`ml-auto ${PRIMARY}`}>
                            {nextStage ? t('search.plan.continueStage', { n: nextStage }) : t('play.planBar.back')}
                        </Link>
                    </>
                ) : (
                    <>
                        <button type="button" onClick={handleDone} className={`ml-auto ${PRIMARY}`}>
                            ✓ {t('play.planBar.done')}
                        </button>
                        <Link href={planHref} className={SECONDARY}>
                            {t('play.planBar.back')}
                        </Link>
                    </>
                )}
                <button
                    type="button"
                    onClick={() => setClosed(true)}
                    aria-label={t('play.planBar.close')}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-color_text_sec transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                >
                    ✕
                </button>
            </div>
        </div>
    );
};
