'use client';

/**
 * H1 · The home card (≤ 80 px, like the group strip): the player's ship, the stage it is on and
 * its XP towards the target; one link to /journey. When a stage has just been collected it says
 * so (the moment itself plays on /journey, never here and never on a game page).
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { pickMoment, stageId, type JourneyPayload } from './model';
import { StageDisc } from './stage-disc';
import { stageKey } from './journey-panel';

export function JourneyHomeCard({ data }: { data: JourneyPayload }) {
    const { t, locale } = useLanguage();
    const fmt = (n: number) => n.toLocaleString(locale);
    const fresh = pickMoment(data.moments);
    const current = data.current;
    const id = fresh ? stageId(fresh.stage) : current ? stageId(current) : 'sun';
    const line = fresh
        ? t('j3.home.fresh', { stage: t(stageKey(id)) })
        : current === null
          ? t('j3.hub.seasonDone')
          : data.waiting
            ? t('j3.hub.building', { stage: t(stageKey(id)) })
            : t('j3.home.line', { n: current, total: STAGE_COUNT, stage: t(stageKey(id)) });

    return (
        <Link
            href="/journey"
            data-testid="journey-card"
            className="mb-6 flex h-[72px] items-center gap-3 overflow-hidden rounded-xl border border-border_detail bg-color_sec px-3 shadow transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:mb-8 sm:h-20 sm:gap-5 sm:px-4"
        >
            <StageDisc id={id} className="h-11 w-11 sm:h-12 sm:w-12" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:w-72 sm:flex-none">
                <span className="truncate text-base font-bold text-color_text">{t('j3.home.title')}</span>
                <span className="truncate text-xs text-color_text_sec">{line}</span>
                {current !== null && !fresh ? (
                    <span aria-hidden className="mt-1 block h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700">
                        <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${data.percent}%` }} />
                    </span>
                ) : null}
            </span>
            {current !== null && !fresh ? (
                <span className="hidden min-w-0 flex-1 flex-col gap-1.5 sm:flex">
                    <span className="flex items-baseline justify-between gap-3 text-xs">
                        <span className="truncate text-color_text_sec">{t('j3.home.goal')}</span>
                        <span className="shrink-0 font-semibold tabular-nums text-color_text">{t('j3.hub.xp', { have: fmt(data.have), target: fmt(data.target) })}</span>
                    </span>
                    <span
                        role="progressbar"
                        aria-label={t('j3.home.goal')}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={data.percent}
                        className="block h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
                    >
                        <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${data.percent}%` }} />
                    </span>
                </span>
            ) : (
                <span className="hidden flex-1 sm:block" />
            )}
            <span aria-hidden className="shrink-0 text-lg text-color_text_sec">›</span>
        </Link>
    );
}
