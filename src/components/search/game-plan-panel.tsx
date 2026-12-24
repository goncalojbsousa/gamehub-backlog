'use client';

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { planHash, type GamePlan } from '@/src/lib/gamePlanIntent';
import {
    isDone,
    loadProgress,
    type PlanProgress,
} from '@/src/lib/gamePlanProgress';
import { recordShare } from '@/src/lib/passport';
import { cardImageUrl } from '@/src/data/playcombo';
import { useLanguage } from '@/src/context/languageContext';
import dynamic from 'next/dynamic';
import { ChipLine } from '@/src/components/study/chip-line';
import { fill, useStudyCopy } from '@/src/components/study/copy';
import { planDays } from '@/src/lib/learn/review';
import { playPath } from '@/src/data/play-path';

interface GamePlanPanelProps {
    /** The raw search term from the URL — already rendered as text only. */
    term: string;
    /** Optional one-line note the sharer appended (`&note=`) — design S9. */
    note?: string | null;
    /** Built on the server by `/search` (it needs the catalogue). */
    plan: GamePlan | null;
    /** Mùa Giáng Sinh is on: offer its page as a next step. */
    season?: boolean;
}

/** The notebook's notes on their review days: read from the device after the plan is on screen. */
const ReviewCard = dynamic(() => import('@/src/components/study/review-card').then((m) => m.ReviewCard), { ssr: false });
const STEPS = { 1: 'meet', 2: 'practise', 3: 'recall' } as const;

const LINK_CHIP =
    'inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border_detail bg-color_sec px-4 py-2 text-sm font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

/**
 * Intent-to-Game-Plan panel (charter §8.1): "one input, a 3-stage plan".
 *
 * Progress counts what the player does (rule "Làm theo, không chỉ nói"):
 * stages played, stages played together with someone, plans sent on. Never a
 * quiz or a score of belief, and no reference or quotation is ever shown, even
 * when the goal was typed as one (see VERSE_MAP).
 *
 * The panel re-reads progress on mount, on bfcache restore (`pageshow`) and on
 * the `game9k:plan-progress` event the play bar fires, so finished marks
 * update without a reload. `PlanSync` keeps them for a signed-in player.
 */
export const GamePlanPanel: React.FC<GamePlanPanelProps> = ({ term, note, plan, season = false }) => {
    const { t, locale } = useLanguage();
    const c = useStudyCopy();
    const [copied, setCopied] = useState(false);
    const [progress, setProgress] = useState<PlanProgress | null>(null);
    const rootRef = useRef<HTMLElement>(null);

    const hash = useMemo(() => planHash(term), [term]);

    // Progress is device-local; SSR and the first client render both show the
    // neutral state, then the effect upgrades it (no hydration mismatch).
    useEffect(() => {
        const sync = () => setProgress(loadProgress(hash));
        sync();
        window.addEventListener('pageshow', sync);
        window.addEventListener('game9k:plan-progress', sync);
        return () => {
            window.removeEventListener('pageshow', sync);
            window.removeEventListener('game9k:plan-progress', sync);
        };
    }, [hash]);

    if (!plan) return null;

    const firstPick = plan.stages[0]?.picks[0];
    const allDone = !!progress && progress.current === 4;
    const activeStage = progress ? progress.current : 1;
    const activeEntry = plan.stages.find((s) => s.stage === activeStage)?.picks[0];
    /** In a plan about a subject the stages are meet, practise, recall. */
    const stageName = (stage: 1 | 2 | 3, key: Parameters<typeof t>[0]) => (plan.subject ? c.steps[STEPS[stage]] : t(key));
    const days = allDone && progress ? planDays(progress.updated).map((ms) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).format(ms)) : [];
    const doneCount = progress ? progress.done.length : 0;

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            // Feeds the passport's "Truyền tin" badge — only a real copy
            // counts, and the metric stays on this device like everything
            // else in the passport (S8).
            recordShare();
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard can be denied on insecure contexts; the URL bar
            // still works, so failure is silent rather than an error toast.
        }
    };

    const handleRetrySearch = () => {
        rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const input = document.getElementById('plan-search-input') as HTMLInputElement | null;
        input?.focus({ preventScroll: true });
    };

    /** Links carry `?plan=…&stage=…` so /play can arm its stage bar (S6). */
    // The term rides along so the bar works for a plan not started yet, after
    // a reload and on a shared link; the bar checks it against the hash.
    const playHref = (gameId: string, stage: number) =>
        `${playPath(gameId)}?plan=${hash}&stage=${stage}&term=${encodeURIComponent(term)}`;
    const aboutScience = plan.scienceLinks.length > 0;

    return (
        <section
            ref={rootRef}
            aria-labelledby="game-plan-heading"
            className="mb-8 animate-slide-in-up rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6"
        >
            <div className="mb-4 flex flex-wrap items-center gap-2">
                <h2 id="game-plan-heading" className="text-xl font-bold text-color_text">
                    {t('search.plan.heading')}
                </h2>
                {progress && (
                    <span
                        aria-label={t('search.plan.progressChip', { done: doneCount, total: 3 })}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                            allDone
                                ? 'border border-color_success text-color_success'
                                : 'border border-border_detail bg-color_main text-color_text_sec'
                        }`}
                    >
                        {t('search.plan.progressChip', { done: doneCount, total: 3 })}
                    </span>
                )}
            </div>

            <ChipLine pose={allDone ? 'cheer' : 'point'} className="mb-4">
                {allDone ? c.chip.done : progress ? fill(c.chip.going, { n: activeStage }) : c.chip.start}
            </ChipLine>

            {/* S9 — a shared link may carry one line of context from the person
                who sent it. Plain text from the URL, rendered inert. */}
            {note && note.trim() && (
                <p className="mb-3 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                    <span className="font-semibold">{t('search.plan.sharedLabel')}</span>{' '}
                    {note.trim()}
                </p>
            )}

            <p className="mb-1 text-sm text-color_text_sec">
                {t('search.plan.forTerm', { term: plan.intent.text })}
            </p>
            {plan.goal && (
                <p data-testid="plan-goal" className="mb-3 mt-3 max-w-3xl rounded-lg border border-color_accent bg-color_main px-4 py-3 text-sm text-color_text sm:text-base">
                    <span className="font-semibold">{c.goal}:</span> {c.goals[plan.goal]} <span className="text-color_text_sec">{c.selfCheck}</span>
                </p>
            )}
            <p className="mb-5 max-w-3xl text-sm text-color_text_sec">
                {t('search.plan.privacy')}
            </p>

            {plan.isEmpty && (
                <div className="mb-5 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                    {t('search.plan.empty')}
                    <button
                        type="button"
                        onClick={handleRetrySearch}
                        className="ml-2 inline-flex min-h-[44px] items-center rounded-lg border border-border_detail bg-color_sec px-4 py-2 text-sm font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                    >
                        {t('search.plan.retrySearch')}
                    </button>
                </div>
            )}

            {/* 3-step progress strip: stage names double as the progress labels. */}
            <ol className="mb-6 flex flex-col gap-2 sm:flex-row sm:gap-4" aria-label={t('search.plan.progressChip', { done: doneCount, total: 3 })}>
                {plan.stages.map((stage) => {
                    const done = isDone(progress, stage.stage);
                    const active = !allDone && stage.stage === activeStage;
                    return (
                        <li
                            key={stage.stage}
                            className={`flex flex-1 items-center gap-2 rounded-lg border px-3 py-2 ${
                                active
                                    ? 'border-color_accent bg-color_main shadow-[0_0_0_2px_rgba(37,99,235,0.15)]'
                                    : 'border-border_detail bg-color_main'
                            }`}
                        >
                            <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                    done
                                        ? 'bg-color_success text-white'
                                        : 'bg-color_reverse_sec text-color_main'
                                }`}
                            >
                                {done ? '✓' : stage.stage}
                            </span>
                            <span className="truncate text-xs font-semibold text-color_text sm:text-sm">
                                {stageName(stage.stage, stage.nameKey)}
                            </span>
                            <span className="ml-auto shrink-0 text-xs text-color_text_sec">
                                {t('search.plan.stageMinutes', { minutes: stage.minutes })}
                            </span>
                        </li>
                    );
                })}
            </ol>

            <div className="flex flex-col gap-4">
                {plan.stages.map((stage) => {
                    const done = isDone(progress, stage.stage);
                    return (
                        <div
                            key={stage.stage}
                            className={`rounded-lg border p-4 ${
                                done
                                    ? 'border-border_detail bg-color_main opacity-70'
                                    : !allDone && stage.stage === activeStage
                                      ? 'border-color_accent bg-color_main shadow-[0_0_0_2px_rgba(37,99,235,0.12)]'
                                      : 'border-border_detail bg-color_main'
                            }`}
                        >
                            <div className="mb-1 flex flex-wrap items-baseline gap-2">
                                <h3 className="font-semibold text-color_text">
                                    {done && '✓ '}
                                    {plan.subject ? `${stage.stage}. ` : ''}{stageName(stage.stage, stage.nameKey)}
                                </h3>
                                {progress?.together?.includes(stage.stage) && (
                                    <span className="rounded-full border border-color_success px-2 py-0.5 text-xs font-semibold text-color_success">
                                        {t('search.plan.playedTogether')}
                                    </span>
                                )}
                                <span className="text-xs text-color_text_sec">{plan.subject ? `${t('search.plan.stageMinutes', { minutes: stage.minutes })} · ${c.stepHints[STEPS[stage.stage]]}` : t(stage.descKey)}</span>
                            </div>
                            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {stage.picks.map((pick) => (
                                    <li
                                        key={pick.game.id}
                                        className="flex flex-wrap items-center gap-3 rounded-lg border border-border_detail bg-color_sec p-2"
                                    >
                                        <GameCover
                                            src={cardImageUrl(pick.game.image, 320)}
                                            title={pick.game.title}
                                            width={64}
                                            height={48}
                                            loading="lazy"
                                            decoding="async"
                                            className="h-12 w-16 shrink-0 rounded object-cover"
                                            draggable={false}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <Link
                                                href={playHref(pick.game.id, stage.stage)}
                                                className="block truncate font-medium text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                            >
                                                {pick.game.title}
                                            </Link>
                                            <p className="truncate text-xs text-color_text_sec">
                                                {t(pick.reasonKey)}
                                            </p>
                                        </div>
                                        {!done && stage.stage === 1 && !progress && (
                                            <Link
                                                href={playHref(pick.game.id, stage.stage)}
                                                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-color_reverse_sec px-3 py-2 text-sm font-medium text-color_main sm:w-auto sm:shrink-0 transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                            >
                                                {t('search.plan.start')}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                })}
            </div>

            <div className="mt-5 grid gap-3">
                {days.length > 0 && (
                    <p data-testid="plan-days" className="rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                        <span className="font-semibold">{c.review.plan}</span> {days.join(' · ')}
                    </p>
                )}
                <ReviewCard inPlan games={plan.stages.flatMap((s) => s.picks.map((p) => p.game.id))} />
            </div>

            {/* S7 — completion: a quiet ✓ and one thing to do with someone,
                no reference, no quotation, no score. */}
            {allDone && (
                <div className="mt-5 rounded-xl border border-color_success bg-color_main p-4 sm:p-5">
                    <h3 className="text-lg font-bold text-color_text">
                        {t('search.plan.completeTitle')}
                    </h3>
                    <p className="mb-3 text-sm text-color_text_sec">
                        {t('search.plan.completeSub', { minutes: 20 })}
                    </p>


                    <p className="rounded-lg border border-border_detail bg-color_sec px-4 py-3 text-sm text-color_text">
                        <span className="font-semibold">{t('search.plan.actionTitle')}</span>{' '}
                        {t('search.plan.actionTip')}
                    </p>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={handleShare}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-color_reverse_sec px-6 py-3 font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                        >
                            {copied ? t('search.plan.copied') : t('search.plan.sendParents')}
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                            }
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border_detail bg-color_sec px-6 py-3 font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        >
                            {t('search.plan.backToPlan')}
                        </button>
                        <Link
                            href="/gamification#badges"
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border_detail bg-color_sec px-6 py-3 font-medium text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                        >
                            {t('passport.open')}
                        </Link>
                    </div>
                </div>
            )}

            {/* Doing, not saying: the plan's next steps are things to do with
                people (family group, the Solar System journey, the season),
                each a link to a part of Game9K that already exists. */}
            <div className="mt-5 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                <p>
                    <span className="font-semibold">{t('search.plan.togetherTitle')}</span>{' '}
                    {plan.together ? t('search.plan.togetherTipPair') : t('search.plan.togetherTip')}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <Link href="/family" className={LINK_CHIP}>
                        {t('search.plan.linkFamily')}
                    </Link>
                    {aboutScience && (
                        <Link href="/journey" className={LINK_CHIP}>
                            {t('search.plan.linkJourney')}
                        </Link>
                    )}
                    {season && (
                        <Link href="/events/christmas-season" className={LINK_CHIP}>
                            {t('search.plan.linkSeason')}
                        </Link>
                    )}
                </div>
            </div>

            {/* Real citizen science, linked out. Said plainly: our folding game
                is a simple model; only these games help actual research. */}
            {aboutScience && (
                <div className="mt-4 rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                    <p className="font-semibold">{t('search.plan.scienceTitle')}</p>
                    <p className="mt-1 text-color_text_sec">{t('search.plan.scienceNote')}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {plan.scienceLinks.map((link) => (
                            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className={LINK_CHIP}>
                                {link.name} ↗
                            </a>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                {!allDone && activeEntry && (
                    <Link
                        href={playHref(activeEntry.game.id, activeStage)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-color_reverse_sec px-6 py-3 font-medium text-color_main transition duration-200 hover:bg-color_reverse focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                    >
                        {progress
                            ? t('search.plan.continueStage', { n: activeStage })
                            : t('search.plan.start')}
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
