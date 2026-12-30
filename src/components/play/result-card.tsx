'use client';

/**
 * A4 · Round over · result card, with the A8 save prompt folded in.
 *
 * Everything shown is computed on the device (IndexedDB projection) so the
 * card opens at once and offline; the server recomputes on sync and its
 * numbers win on the profile. Only compares the player with themselves.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md A4, A8.
 *
 * Chip hoa tiêu (docs/nghiep-vu/49-chip-hoa-tieu.md, 19/12/2026): the card is
 * light by default, anchored at the bottom without dimming the game, and
 * becomes the big centred card only for a new record (QA report 2026-12,
 * proposal 2). Chip offers one next step, loaded with the card, never during
 * a round.
 */

import dynamic from 'next/dynamic';
import { optional } from '@/src/lib/perf/optional';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { isBigResult, resultLine, shownBest, topPercent } from '@/src/components/play/play-extras';
import { useLanguage } from '@/src/context/languageContext';
import { earlyStep, type NextStepGame, type TimeFacts } from '@/src/lib/chip/next-step';
import { statText, type ResultStat } from '@/src/lib/player/result-stats';
import { PinButton } from '@/src/components/play/pin-button';
import { GroupContribution } from '@/src/components/group/group-contribution';
import { GuestAgeAsk } from '@/src/components/age/guest-age-ask';

// Chip hoa tiêu: its own chunk, fetched when a round ends, never with the game.
const ChipNavigator = dynamic(() => import('@/src/components/play/chip-navigator').then((m) => m.ChipNavigator), {
    ssr: false,
    loading: () => <div className="mt-4 min-h-[4.5rem] rounded-xl bg-color_sec" aria-hidden />,
});
// The level-up screen (doc 75 §9): only with this card, so never while a round is played.
const LevelUpHost = dynamic(() => optional(import('@/src/components/chip-ask/level-up-host').then((m) => m.LevelUpHost)), { ssr: false });
// "Lần đầu chơi…" (doc 75 §8.1): one line, loaded with the card.
const FirstTime = dynamic(() => optional(import('@/src/components/chip-ask/first-time').then((m) => m.FirstTime)), { ssr: false });
const NAVI_LINE_ID = 'chip-navigator-line';

/** What Chip hoa tiêu needs from the play screen (read when the round ends). */
export interface NavigatorInput {
    time: TimeFacts;
    /** Games to suggest, best first; the page already keeps them on the shelf and age-fit for this game. */
    candidates: readonly NextStepGame[];
    /** Oldest game age the player may be offered (maxAgeFor). */
    maxAge: number;
    isGone: (id: string) => boolean;
}

export interface RoundResult {
    score: number | null;
    best: number | null;
    previousBest: number | null;
    personalBest: boolean;
    xp: number;
    /** Up to three numbers the game sent with the round (doc 134): shown here, kept nowhere. */
    stats?: readonly ResultStat[];
}

interface ResultCardProps {
    gameTitle: string;
    result: RoundResult;
    streak: number | null;
    offline: boolean;
    notice: string | null;
    showSavePrompt: boolean;
    onPlayAgain: () => void;
    onChallenge: () => void;
    onShare: () => void;
    /** Khoảnh khắc Game9K (doc 48): opens the "send a moment" sheet; never sends by itself. */
    onMoment?: () => void;
    /** C2: only a round with a score can be turned into a challenge. */
    canChallenge: boolean;
    /** "Thách lại" when this round answered someone's challenge. */
    challengeLabel?: string;
    /** C2: how this round compares with the challenge being answered. */
    challengeLine?: { text: string; beaten: boolean } | null;
    onClose: () => void;
    onSaveSignIn: () => void;
    onSaveLater: () => void;
    /** B6: ask "how many stars?" after the third round of this game. */
    reviewPrompt?: { signedIn: boolean; onWrite: () => void; onLater: () => void } | null;
    /** B1: signed-in players can pin this game's record from here. */
    pinSlug?: string;
    /** Chip hoa tiêu: one next step (a game to go on with is offered there, never started by itself). */
    navigator?: NavigatorInput | null;
    /** Timed games: fewer is better (S10). */
    lowerIsBetter?: boolean;
    /** S12: asks the day's board for "top X% today". */
    gameSlug?: string;
    /** The game's category, for "Lần đầu chơi…". */
    category?: string;
    /** Bảng xếp hạng: opens the game's board (beside or under the game). */
    onOpenBoard?: () => void;
    /** Doc 154: the new achievements of this round and the next one to try; nothing when the round brought none. */
    achievements?: ReactNode;
    /** D3b: ask a guest "Bạn bao nhiêu tuổi?" on this card (device only). */
    ageAsk?: { onDone: () => void } | null;
}

/**
 * S12 · Bảng xếp hạng: where this round stands today ("thứ N", and "top X%"
 * from 5 players), from counts only; null until known.
 */
function useTodayRank(gameSlug: string | undefined, score: number | null): { rank: number; percent: number | null } | null {
    const [rank, setRank] = useState<{ rank: number; percent: number | null } | null>(null);
    useEffect(() => {
        if (!gameSlug || score === null || score <= 0 || typeof navigator === 'undefined' || !navigator.onLine) return;
        const ctrl = new AbortController();
        fetch(`/play/${encodeURIComponent(gameSlug)}/rank?score=${Math.round(score)}`, { signal: ctrl.signal })
            .then((r) => (r.ok ? r.json() : null))
            .then((d: { total?: number; above?: number } | null) => {
                if (d && typeof d.total === 'number' && typeof d.above === 'number' && d.total > 0) {
                    setRank({ rank: Math.min(d.above + 1, d.total), percent: topPercent(d.above, d.total) });
                }
            })
            .catch(() => undefined);
        return () => ctrl.abort();
    }, [gameSlug, score]);
    return rank;
}

export function ResultCard(props: ResultCardProps) {
    const { t, locale } = useLanguage();
    const { result } = props;
    const continueRef = useRef<HTMLButtonElement>(null);
    const fmt = (n: number) => n.toLocaleString(locale);

    useEffect(() => {
        continueRef.current?.focus();
    }, []);

    const { onClose } = props;
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const line = resultLine(result, props.lowerIsBetter);
    const rank = useTodayRank(props.gameSlug, result.score);
    const big = isBigResult(result, props.lowerIsBetter);
    // Rules 1-2 of Chip hoa tiêu, fixed when the card opens (the line never changes under the thumb).
    // One ask per card: a round that asks the guest's age shows no Chip hoa tiêu line (doc 50).
    const nav = props.ageAsk ? null : (props.navigator ?? null);
    const [early] = useState(() => (nav ? earlyStep({ round: result, lowerIsBetter: props.lowerIsBetter, time: nav.time }) : null));
    // Chip says "N points to the record" itself; the card does not say it twice.
    const shownLine = early?.kind === 'record' && line?.kind === 'toBest' ? null : line;

    // The round in numbers (doc 134): plain facts, never a grade, a colour for good or bad, or a record (P8).
    const stats = result.stats?.length ? (
        <dl data-testid="result-stats" className="col-span-2 flex gap-2">
            {result.stats.map((s) => (
                <div key={s.key} className="flex min-w-0 flex-1 flex-col-reverse justify-end rounded-xl border border-border_detail px-1 py-1.5 text-center">
                    <dt className="break-words text-sm leading-tight text-color_text_sec">{t(`result.stat.${s.key}`)}</dt>
                    <dd className="text-base font-semibold tabular-nums text-color_text">{statText(s, locale)}</dd>
                </div>
            ))}
        </dl>
    ) : null;

    return (
        <>
        <div
            data-testid="result-card"
            data-size={big ? 'big' : 'light'}
            className={
                big
                    ? 'fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center'
                    : // Light: the game stays visible and nothing dims it; only the card takes taps.
                      'pointer-events-none fixed inset-x-0 bottom-0 z-50 flex max-h-[100dvh] justify-center p-3 sm:p-4'
            }
            onClick={big ? props.onClose : undefined}
        >
            <div
                role="dialog"
                aria-modal={big ? 'true' : 'false'}
                aria-labelledby="result-card-title"
                onClick={(event) => event.stopPropagation()}
                className={`pointer-events-auto w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-border_detail bg-color_main shadow-2xl ${big ? 'max-h-[calc(100dvh-2rem)] p-6' : 'max-h-[calc(100dvh-1.5rem)] p-4'}`}
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-sm text-color_text_sec">{props.gameTitle}</p>
                        <h2 id="result-card-title" className={`${big ? 'text-xl' : 'text-lg'} font-bold text-color_text`}>
                            {result.personalBest && result.previousBest !== null ? t('result.newBest') : t('result.title')}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={props.onClose}
                        aria-label={t('result.close')}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-color_text_sec hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                    >
                        ✕
                    </button>
                </div>

                {result.score !== null ? (
                    <div className={`grid grid-cols-2 ${big ? 'mt-5 gap-3' : 'mt-3 gap-2'}`}>
                        <div className={`rounded-xl bg-color_sec ${big ? 'p-4' : 'px-3 py-2'}`}>
                            <p className="text-sm text-color_text_sec">{t('result.score')}</p>
                            <p
                                className={`mt-1 ${big ? 'text-3xl' : 'text-2xl'} font-bold text-color_text ${
                                    result.personalBest ? 'motion-safe:animate-[pulse_1.2s_ease-in-out_2]' : ''
                                }`}
                            >
                                {fmt(result.score)}
                            </p>
                        </div>
                        <div className={`rounded-xl bg-color_sec ${big ? 'p-4' : 'px-3 py-2'}`}>
                            <p className="text-sm text-color_text_sec">{t('result.best')}</p>
                            <p className={`mt-1 ${big ? 'text-3xl' : 'text-2xl'} font-bold text-color_text`}>
                                {shownBest(result.best, props.lowerIsBetter) !== null ? fmt(result.best as number) : '—'}
                            </p>
                        </div>
                        {stats}
                        {shownLine ? (
                            <p
                                data-testid="result-line"
                                className={`col-span-2 text-sm font-medium ${shownLine.kind === 'firstBest' || shownLine.kind === 'overBest' ? 'text-color_success' : 'text-color_text'}`}
                            >
                                {shownLine.kind === 'overBest'
                                    ? t('result.overBest', { delta: fmt(shownLine.delta) })
                                    : shownLine.kind === 'firstBest'
                                      ? t('result.firstBest')
                                      : shownLine.kind === 'toBest'
                                        ? t(props.lowerIsBetter ? 's12.result.toBestTime' : 's12.result.toBest', { n: fmt(shownLine.gap) })
                                        : t('s12.result.zero')}
                            </p>
                        ) : null}
                        {rank !== null || props.onOpenBoard ? (
                            <div className="col-span-2 -mt-1 flex flex-wrap items-center justify-between gap-2">
                                {rank !== null ? (
                                    <p data-testid="result-rank" className="text-sm text-color_text">
                                        🏆 {t('lb.result.rank', { rank: fmt(rank.rank) })}
                                        {rank.percent !== null ? <span className="text-color_text_sec"> · {t('lb.top', { n: rank.percent })}</span> : null}
                                    </p>
                                ) : <span />}
                                {props.onOpenBoard ? (
                                    <button
                                        type="button"
                                        data-testid="result-open-board"
                                        onClick={props.onOpenBoard}
                                        className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-3 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                                    >
                                        {t('lb.result.open')}
                                    </button>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                ) : (
                    <p className={`${big ? 'mt-5 p-4' : 'mt-3 px-3 py-2'} rounded-xl bg-color_sec text-sm text-color_text_sec`}>{t('result.noScore')}</p>
                )}
                {result.score === null && stats ? <div className="mt-2">{stats}</div> : null}

                {props.challengeLine ? (
                    <p
                        className={`mt-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                            props.challengeLine.beaten ? 'bg-emerald-500/15 text-color_success' : 'bg-color_sec text-color_text'
                        }`}
                    >
                        {props.challengeLine.text}
                    </p>
                ) : null}

                {props.achievements}

                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                    {result.xp > 0 ? (
                        <span className="rounded-full bg-color_reverse_sec px-3 py-1 font-semibold text-color_main">
                            {t('result.xp', { xp: result.xp })}
                        </span>
                    ) : null}
                    {props.streak !== null && props.streak > 0 ? (
                        <span className="rounded-full border border-border_detail px-3 py-1 text-color_text">
                            🔥 {t('result.streak', { days: props.streak })}
                        </span>
                    ) : null}
                    {props.offline ? <span className="text-color_text_sec">{t('result.offline')}</span> : null}
                    {props.pinSlug ? <PinButton gameSlug={props.pinSlug} /> : null}
                </div>
                {/* N6: XP this round gave to the group nearest its goal (signed in only; hides itself with no group). */}
                {props.pinSlug ? <GroupContribution /> : null}

                {props.gameSlug && props.category ? <FirstTime gameSlug={props.gameSlug} category={props.category} /> : null}

                {nav ? (
                    <ChipNavigator
                        early={early}
                        gameSlug={props.gameSlug ?? ''}
                        candidates={nav.candidates}
                        maxAge={nav.maxAge}
                        isGone={nav.isGone}
                        lineId={NAVI_LINE_ID}
                    />
                ) : null}

                <div className={`${big ? 'mt-6' : 'mt-4'} flex flex-col gap-2`}>
                    <button
                        ref={continueRef}
                        type="button"
                        data-testid="result-continue"
                        onClick={props.onClose}
                        className="w-full rounded-xl bg-color_success px-4 py-3 text-lg font-bold text-white dark:text-background transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                    >
                        {t('result.continue')}
                    </button>
                    <button
                        type="button"
                        data-testid="result-play-again"
                        aria-describedby={early?.kind === 'record' ? NAVI_LINE_ID : undefined}
                        onClick={props.onPlayAgain}
                        className="w-full rounded-xl border border-border_detail px-4 py-2.5 font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                    >
                        {t('result.playAgain')}
                    </button>
                    <div className={`grid gap-2 ${props.canChallenge ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {props.canChallenge ? (
                            <button
                                type="button"
                                onClick={props.onChallenge}
                                className="min-h-11 rounded-xl border border-border_detail px-4 py-2 font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                            >
                                {props.challengeLabel ?? t('result.challenge')}
                            </button>
                        ) : null}
                        <button
                            type="button"
                            onClick={props.onShare}
                            className="min-h-11 rounded-xl border border-border_detail px-4 py-2 font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                        >
                            {t('result.share')}
                        </button>
                    </div>
                    {props.onMoment ? (
                        <button
                            type="button"
                            onClick={props.onMoment}
                            data-testid="moment-button"
                            className="min-h-11 rounded-xl border border-border_detail px-4 py-2 font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                        >
                            <span aria-hidden>📸 </span>
                            {t('moment.button')}
                        </button>
                    ) : null}
                    {props.notice ? (
                        <p role="status" className="text-center text-sm text-color_text_sec">
                            {props.notice}
                        </p>
                    ) : null}
                </div>

                {props.ageAsk ? <GuestAgeAsk variant="card" onDone={props.ageAsk.onDone} /> : null}

                {props.reviewPrompt && !props.showSavePrompt && !props.ageAsk ? (
                    <div className="mt-5 rounded-xl border border-border_detail bg-color_sec p-4">
                        <p className="text-sm text-color_text">
                            {props.reviewPrompt.signedIn ? t('reviewPrompt.text', { game: props.gameTitle }) : t('reviewPrompt.guest')}
                        </p>
                        <div className="mt-3 flex gap-2">
                            <button
                                type="button"
                                onClick={props.reviewPrompt.onWrite}
                                className="rounded-lg bg-color_accent px-4 py-2 text-sm font-semibold text-white dark:text-background hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                            >
                                {props.reviewPrompt.signedIn ? t('reviewPrompt.write') : t('save.signIn')}
                            </button>
                            <button
                                type="button"
                                onClick={props.reviewPrompt.onLater}
                                className="rounded-lg px-4 py-2 text-sm text-color_text_sec hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                            >
                                {t('save.later')}
                            </button>
                        </div>
                    </div>
                ) : null}

                {props.showSavePrompt && !props.ageAsk ? (
                    <div className="mt-5 rounded-xl border border-border_detail bg-color_sec p-4">
                        <p className="text-sm text-color_text">{t('save.text')}</p>
                        <div className="mt-3 flex gap-2">
                            <button
                                type="button"
                                onClick={props.onSaveSignIn}
                                className="rounded-lg bg-color_accent px-4 py-2 text-sm font-semibold text-white dark:text-background hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                            >
                                {t('save.signIn')}
                            </button>
                            <button
                                type="button"
                                onClick={props.onSaveLater}
                                className="rounded-lg px-4 py-2 text-sm text-color_text_sec hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                            >
                                {t('save.later')}
                            </button>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
        <LevelUpHost />
        </>
    );
}
