'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { buildGamePlan, looksLikeIntent } from '@/src/lib/gamePlan';
import { cardImageUrl } from '@/src/data/playcombo';
import { useLanguage } from '@/src/context/languageContext';

interface GamePlanPanelProps {
    /** The raw search term from the URL — already sanitised by the page. */
    term: string;
}

/**
 * Intent-to-Game-Plan panel (charter §8.1): "one input, a 3-stage plan".
 *
 * Rendered on /search when the term reads as a goal rather than a title.
 * Everything runs client-side over the static arcade catalogue — no network,
 * no PII — which is what lets the share button copy a link that reproduces
 * this exact plan for the family without an account (commitment #5).
 */
export const GamePlanPanel: React.FC<GamePlanPanelProps> = ({ term }) => {
    const { t } = useLanguage();
    const [copied, setCopied] = useState(false);

    const plan = useMemo(() => (looksLikeIntent(term) ? buildGamePlan(term) : null), [term]);
    if (!plan) return null;

    const firstPick = plan.stages[0]?.picks[0];

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard can be denied on insecure contexts; the URL bar
            // still works, so failure is silent rather than an error toast.
        }
    };

    return (
        <section
            aria-labelledby="game-plan-heading"
            className="mb-8 animate-slide-in-up rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6"
        >
            <div className="mb-4 flex flex-wrap items-center gap-2">
                <h2 id="game-plan-heading" className="text-xl font-bold text-color_text">
                    {t('search.plan.heading')}
                </h2>
                {plan.intent.verse && (
                    <span className="rounded-full border border-border_detail bg-color_main px-3 py-1 text-xs font-semibold text-color_accent">
                        {t('search.plan.verseCard', { ref: plan.intent.verse.ref })}
                    </span>
                )}
            </div>

            <p className="mb-1 text-sm text-color_text_sec">
                {t('search.plan.forTerm', { term: plan.intent.text })}
            </p>
            <p className="mb-5 max-w-3xl text-sm text-color_text_sec">
                {t('search.plan.privacy')}
            </p>

            {plan.isEmpty && (
                <p className="mb-5 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                    {t('search.plan.empty')}
                </p>
            )}

            {/* 3-step progress strip: stage names double as the progress labels. */}
            <ol className="mb-6 flex flex-col gap-2 sm:flex-row sm:gap-4" aria-hidden="true">
                {plan.stages.map((stage) => (
                    <li
                        key={stage.stage}
                        className="flex flex-1 items-center gap-2 rounded-lg border border-border_detail bg-color_main px-3 py-2"
                    >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-color_reverse_sec text-xs font-bold text-color_main">
                            {stage.stage}
                        </span>
                        <span className="truncate text-xs font-semibold text-color_text sm:text-sm">
                            {t(stage.nameKey)}
                        </span>
                        <span className="ml-auto shrink-0 text-xs text-color_text_sec">
                            {t('search.plan.stageMinutes', { minutes: stage.minutes })}
                        </span>
                    </li>
                ))}
            </ol>

            <div className="flex flex-col gap-4">
                {plan.stages.map((stage) => (
                    <div
                        key={stage.stage}
                        className="rounded-lg border border-border_detail bg-color_main p-4"
                    >
                        <div className="mb-1 flex flex-wrap items-baseline gap-2">
                            <h3 className="font-semibold text-color_text">{t(stage.nameKey)}</h3>
                            <span className="text-xs text-color_text_sec">{t(stage.descKey)}</span>
                        </div>
                        <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {stage.picks.map((pick) => (
                                <li
                                    key={pick.game.id}
                                    className="flex items-center gap-3 rounded-lg border border-border_detail bg-color_sec p-2"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={cardImageUrl(pick.game.image, 320)}
                                        alt=""
                                        width={64}
                                        height={48}
                                        loading="lazy"
                                        decoding="async"
                                        className="h-12 w-16 shrink-0 rounded object-cover"
                                        draggable={false}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/play/${pick.game.id}`}
                                            className="block truncate font-medium text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                        >
                                            {pick.game.title}
                                        </Link>
                                        <p className="truncate text-xs text-color_text_sec">
                                            {t(pick.reasonKey)}
                                        </p>
                                    </div>
                                    {stage.stage === 1 && (
                                        <Link
                                            href={`/play/${pick.game.id}`}
                                            className="shrink-0 rounded-lg bg-color_reverse_sec px-3 py-2 text-xs font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                        >
                                            {t('search.plan.start')}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="mt-5 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                <span className="font-semibold">{t('search.plan.familyTipTitle')}</span>{' '}
                {t('search.plan.familyTip')}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                {firstPick && (
                    <Link
                        href={`/play/${firstPick.game.id}`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-color_reverse_sec px-6 py-3 font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                    >
                        {t('search.plan.start')}
                    </Link>
                )}
                <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border_detail bg-color_sec px-6 py-3 font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                >
                    {copied ? t('search.plan.copied') : t('search.plan.share')}
                </button>
            </div>
        </section>
    );
};
