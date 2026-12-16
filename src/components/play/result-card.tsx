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
import { useEffect, useRef } from 'react';
import { playPath } from '@/src/data/own-games';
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

    const delta =
        result.personalBest && result.score !== null && result.previousBest !== null
            ? Math.abs(result.score - result.previousBest)
            : null;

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
                                {result.best !== null ? fmt(result.best) : '—'}
                            </p>
                        </div>
                        {result.personalBest ? (
                            <p className="col-span-2 text-sm font-medium text-color_success">
                                {delta !== null ? t('result.overBest', { delta: fmt(delta) }) : t('result.firstBest')}
                            </p>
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
                        className="w-full rounded-xl bg-color_reverse px-4 py-3 text-lg font-bold text-color_main transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                    >
                        {t('result.playAgain')}
                    </button>
                    {props.next ? (
                        <Link
                            href={playPath(props.next.id)}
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
                                className="rounded-lg bg-color_reverse px-4 py-2 text-sm font-semibold text-color_main hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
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
                                className="rounded-lg bg-color_reverse px-4 py-2 text-sm font-semibold text-color_main hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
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
