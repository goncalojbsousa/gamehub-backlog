'use client';

/**
 * A4 · Round over · result card, with the A8 save prompt folded in.
 *
 * Everything shown is computed on the device (IndexedDB projection) so the
 * card opens at once and offline; the server recomputes on sync and its
 * numbers win on the profile. Only compares the player with themselves.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md A4, A8.
 */

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { playHref, resultLine, shownBest, topPercent } from '@/src/components/play/play-extras';
import { cardImageUrl } from '@/src/data/playcombo';
import { useLanguage } from '@/src/context/languageContext';
import { PinButton } from '@/src/components/play/pin-button';
import { GroupContribution } from '@/src/components/group/group-contribution';

export interface RoundResult {
    score: number | null;
    best: number | null;
    previousBest: number | null;
    personalBest: boolean;
    xp: number;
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
    /** A game of the same kind to go on with: offered, never started by itself. */
    next?: { id: string; title: string; image: string } | null;
    /** Timed games: fewer is better (S10). */
    lowerIsBetter?: boolean;
    /** S12: asks the day's board for "top X% today". */
    gameSlug?: string;
    /** Bảng xếp hạng: opens the game's board (beside or under the game). */
    onOpenBoard?: () => void;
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
    const playAgainRef = useRef<HTMLButtonElement>(null);
    const fmt = (n: number) => n.toLocaleString(locale);

    useEffect(() => {
        playAgainRef.current?.focus();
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

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
            onClick={props.onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="result-card-title"
                onClick={(event) => event.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-border_detail bg-color_main p-6 shadow-2xl"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-sm text-color_text_sec">{props.gameTitle}</p>
                        <h2 id="result-card-title" className="text-xl font-bold text-color_text">
                            {result.personalBest && result.previousBest !== null ? t('result.newBest') : t('result.title')}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={props.onClose}
                        aria-label={t('result.close')}
                        className="rounded-lg px-2 py-1 text-color_text_sec hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                    >
                        ✕
                    </button>
                </div>

                {result.score !== null ? (
                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-color_sec p-4">
                            <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('result.score')}</p>
                            <p
                                className={`mt-1 text-3xl font-bold text-color_text ${
                                    result.personalBest ? 'motion-safe:animate-[pulse_1.2s_ease-in-out_2]' : ''
                                }`}
                            >
                                {fmt(result.score)}
                            </p>
                        </div>
                        <div className="rounded-xl bg-color_sec p-4">
                            <p className="text-xs uppercase tracking-wide text-color_text_sec">{t('result.best')}</p>
                            <p className="mt-1 text-3xl font-bold text-color_text">
                                {shownBest(result.best, props.lowerIsBetter) !== null ? fmt(result.best as number) : '—'}
                            </p>
                        </div>
                        {line ? (
                            <p
                                data-testid="result-line"
                                className={`col-span-2 text-sm font-medium ${line.kind === 'firstBest' || line.kind === 'overBest' ? 'text-color_success' : 'text-color_text'}`}
                            >
                                {line.kind === 'overBest'
                                    ? t('result.overBest', { delta: fmt(line.delta) })
                                    : line.kind === 'firstBest'
                                      ? t('result.firstBest')
                                      : line.kind === 'toBest'
                                        ? t(props.lowerIsBetter ? 's12.result.toBestTime' : 's12.result.toBest', { n: fmt(line.gap) })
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
                    <p className="mt-5 rounded-xl bg-color_sec p-4 text-sm text-color_text_sec">{t('result.noScore')}</p>
                )}

                {props.challengeLine ? (
                    <p
                        className={`mt-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                            props.challengeLine.beaten ? 'bg-emerald-500/15 text-color_success' : 'bg-color_sec text-color_text'
                        }`}
                    >
                        {props.challengeLine.text}
                    </p>
                ) : null}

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

                <div className="mt-6 flex flex-col gap-2">
                    <button
                        ref={playAgainRef}
                        type="button"
                        onClick={props.onPlayAgain}
                        className="w-full rounded-xl bg-color_accent px-4 py-3 text-lg font-bold text-white dark:text-background transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                    >
                        {t('result.playAgain')}
                    </button>
                    {props.next ? (
                        <Link
                            href={playHref(props.next.id, props.next.title)}
                            className="flex items-center gap-3 rounded-xl border border-border_detail p-2 pr-4 text-left text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={cardImageUrl(props.next.image, 120)} alt="" width={48} height={48} loading="lazy" decoding="async" className="h-12 w-12 rounded-lg object-cover" />
                            <span className="min-w-0 flex-1">
                                <span className="block text-xs text-color_text_sec">{t('result.next')}</span>
                                <span className="block truncate font-semibold">{props.next.title}</span>
                            </span>
                            <span aria-hidden className="text-color_text_sec">→</span>
                        </Link>
                    ) : null}
                    <div className={`grid gap-2 ${props.canChallenge ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {props.canChallenge ? (
                            <button
                                type="button"
                                onClick={props.onChallenge}
                                className="rounded-xl border border-border_detail px-4 py-2 font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                            >
                                {props.challengeLabel ?? t('result.challenge')}
                            </button>
                        ) : null}
                        <button
                            type="button"
                            onClick={props.onShare}
                            className="rounded-xl border border-border_detail px-4 py-2 font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                        >
                            {t('result.share')}
                        </button>
                    </div>
                    {props.onMoment ? (
                        <button
                            type="button"
                            onClick={props.onMoment}
                            data-testid="moment-button"
                            className="rounded-xl border border-border_detail px-4 py-2 font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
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

                {props.reviewPrompt && !props.showSavePrompt ? (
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

                {props.showSavePrompt ? (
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
    );
}
