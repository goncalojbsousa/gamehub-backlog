'use client';

/**
 * H1 · The home card (≤ 80 px, like the group strip): the player's ship, the stage it is on and
 * its XP towards the target; one link to /journey. When a stage has just been collected it says
 * so (the moment itself plays on /journey, never here and never on a game page).
 *
 * Bản thử ChipFox (docs/nghiep-vu/41): on stage 1 Chip is still on Earth, driving 9KCar while
 * 9KShip waits on its pad, so the card says "build Earth with Chip"; from stage 2 on it shows
 * Chip in 9KShip with the stage's planet as a small badge. Two small SVGs from /public
 * (≈ 10–17 kB each, drawn by tools/brand/9kship/ships.cjs), loaded only with this card.
 *
 * Nuôi Chip (docs/nghiep-vu/45-nuoi-chip.md, quyết định 6): the Chip corner is part of this
 * same card, not a second block: Chip's picture for its mood, one short line, and a link to
 * /chip/home. "✕" hides that part on this device and the card is the journey card again.
 * Chip here never craves food and never asks to play more.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useChipCare } from '@/src/lib/chip/use-chip-care';
import { POSE_FOR_MOOD, poseSrc } from '@/src/lib/chip/care';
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
    // Still on Earth: the ship is being built, nobody has flown yet.
    const onEarth = !fresh && current === 1;
    const care = useChipCare({ onChipHome: false, highlight: Boolean(fresh) });
    const showChip = care.ready && !care.meta.hidden;
    // On the home card Chip is never "craving": that label lives on /chip/home only.
    const mood = care.mood === 'craving' ? 'happy' : care.mood;
    const line = fresh
        ? t('j3.home.fresh', { stage: t(stageKey(id)) })
        : current === null
          ? t('j3.hub.seasonDone')
          : data.waiting
            ? t('j3.hub.building', { stage: t(stageKey(id)) })
            : t('j3.home.line', { n: current, total: STAGE_COUNT, stage: t(stageKey(id)) });

    return (
        // One card: the journey row (journey link and Chip's Garage side by side, never one inside the
        // other, docs/nghiep-vu/44 §7), then the Chip corner (doc 45): below on phones, on the right from lg.
        <div className="mb-6 flex flex-col overflow-hidden rounded-xl border border-border_detail bg-color_sec shadow sm:mb-8 lg:flex-row">
        <div className="flex h-[72px] min-w-0 flex-1 items-center gap-2 pr-2 sm:h-20 sm:gap-3 sm:pr-3">
            <Link
                href="/journey"
                data-testid="journey-card"
                className="flex h-full min-w-0 flex-1 items-center gap-3 px-3 transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-color_accent sm:gap-5 sm:px-4"
            >
                <span className="relative h-12 w-12 shrink-0 sm:h-14 sm:w-14">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a 56 px SVG, nothing to optimise */}
                    <img
                        src={onEarth ? '/brand/chip-fox/card-stage-1.svg' : '/brand/chip-fox/card-flying.svg'}
                        alt=""
                        width={56}
                        height={56}
                        decoding="async"
                        className="h-full w-full"
                    />
                    {onEarth ? null : (
                        <span className="absolute -bottom-1 -right-1 rounded-full bg-color_sec p-0.5">
                            <StageDisc id={id} className="block h-5 w-5 sm:h-6 sm:w-6" />
                        </span>
                    )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:w-72 sm:flex-none">
                    <span className="truncate text-base font-bold text-color_text">{t(onEarth ? 'j3.home.titleEarth' : 'j3.home.title')}</span>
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
            <Link
                href="/chip/garage"
                aria-label={t('garage.homeCardLabel')}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border_detail bg-background px-2 text-sm font-semibold text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent sm:px-3"
            >
                {/* Phones: the icon alone, so the journey title keeps its room; the word from sm. */}
                {/* eslint-disable-next-line @next/next/no-img-element -- a 24 px SVG */}
                <img src="/brand/chip-items/hat-builder-icon.svg" alt="" width={24} height={24} decoding="async" className="h-6 w-6" />
                <span className="hidden sm:inline">{t('garage.homeCard')}</span>
            </Link>
        </div>
            {showChip ? (
                <div data-testid="chip-corner" className="flex items-center border-t border-border_detail lg:w-80 lg:shrink-0 lg:border-l lg:border-t-0">
                    <Link
                        href="/chip/home"
                        className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 py-1 transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-color_accent sm:px-4"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element -- a 44 px SVG */}
                        <img src={poseSrc(POSE_FOR_MOOD[mood])} alt="" width={44} height={44} decoding="async" className="h-11 w-11 shrink-0" />
                        <span className="flex min-w-0 flex-col">
                            <span className="truncate text-sm font-semibold text-color_text">{t(`chip.card.say.${mood}`)}</span>
                            <span className="truncate text-xs text-color_accent">{t('chip.card.home')} ›</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => void care.setHidden(true)}
                        aria-label={t('chip.card.hide')}
                        title={t('chip.card.hide')}
                        className="flex h-11 w-11 shrink-0 items-center justify-center text-color_text_sec hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                    >
                        <span aria-hidden>✕</span>
                    </button>
                </div>
            ) : null}
        </div>
    );
}
