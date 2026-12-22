'use client';

/**
 * A2 · Q on a game card: "Q 82" once a game has 200+ sessions in 28 days;
 * before that the share of players who liked it at the publisher, and "On
 * trial" for a studio's new game. A game with none of these has no badge.
 * Tapping it opens "Why this game is on the shelf" with
 * the six parts of Q. The map is fetched once per page load and shared by
 * every card.
 */

import { useEffect, useRef, useState } from 'react';
import { FaThumbsUp } from 'react-icons/fa6';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { isStudioSlug } from '@/src/lib/catalog/shared';
import type { QualityRow } from '@/src/lib/shelves/quality';

/** [share of likes in %, number of votes] at the publisher. */
type Votes = [number, number];
interface QualityData {
    games: Record<string, QualityRow>;
    votes: Record<string, Votes>;
    /** Rounds played on Game9K; only games with 1,000 or more. */
    plays: Record<string, number>;
}

let cache: Promise<QualityData> | null = null;

function loadQuality(): Promise<QualityData> {
    cache ??= fetch('/api/quality')
        .then((res) => (res.ok ? res.json() : {}))
        .then((data: Partial<QualityData>) => ({ games: data.games ?? {}, votes: data.votes ?? {}, plays: data.plays ?? {} }))
        .catch(() => {
            cache = null; // try again on the next card mount
            return { games: {}, votes: {}, plays: {} };
        });
    return cache;
}

function useQuality(slug: string): { ready: boolean; row: QualityRow | null; votes: Votes | null } {
    const [state, setState] = useState<{ ready: boolean; row: QualityRow | null; votes: Votes | null }>({ ready: false, row: null, votes: null });
    useEffect(() => {
        let alive = true;
        void loadQuality().then((map) => {
            if (alive) setState({ ready: true, row: map.games[slug] ?? null, votes: map.votes[slug] ?? null });
        });
        return () => {
            alive = false;
        };
    }, [slug]);
    return state;
}

/** Rounds of a game played here, from the same shared answer as the badge; undefined below the mark. */
export function usePlays(slug: string): number | undefined {
    const [plays, setPlays] = useState<number>();
    useEffect(() => {
        let alive = true;
        void loadQuality().then((map) => {
            if (alive) setPlays(map.plays[slug]);
        });
        return () => {
            alive = false;
        };
    }, [slug]);
    return plays;
}

/** Order, weight and source of the six parts (reports: Game9K tính năng và lan truyền, Lớp 1). */
const PARTS: Array<{ key: 'E' | 'D' | 'S' | 'T' | 'P' | 'M'; weight: number; measured: boolean }> = [
    { key: 'E', weight: 35, measured: true },
    { key: 'D', weight: 15, measured: false },
    { key: 'S', weight: 15, measured: true },
    { key: 'T', weight: 15, measured: false },
    { key: 'P', weight: 10, measured: true },
    { key: 'M', weight: 10, measured: false },
];

export function QualityBadge({ slug, title }: { slug: string; title: string }) {
    const { t, locale } = useLanguage();
    const { ready, row, votes } = useQuality(slug);
    const dialogRef = useRef<HTMLDialogElement>(null);
    // The sheet is only in the page while it is open: there is a card per game.
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (open) dialogRef.current?.showModal();
    }, [open]);

    if (!ready || (!row && !votes && !isStudioSlug(slug))) return null;
    const q = row?.[0] ?? null;
    const liked = votes ? t('quality.liked', { p: votes[0], n: votes[1].toLocaleString(locale) }) : null;

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label={q != null ? t('quality.badgeLabel', { q }) : liked ?? t('quality.trialLabel')}
                // The pill stays small; the invisible ::before grows the tap area to 44px tall.
                className={`relative inline-flex min-h-6 shrink-0 items-center rounded-full before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-[''] border px-2 text-[11px] font-semibold tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    q != null ? 'border-color_text bg-color_reverse text-color_main' : 'border-border_detail text-color_text_sec hover:bg-color_hover'
                }`}
            >
                {q != null ? (
                    `Q ${q}`
                ) : votes ? (
                    <>
                        <FaThumbsUp aria-hidden="true" className="me-1 h-2.5 w-2.5" />
                        {votes[0]}%
                    </>
                ) : (
                    t('quality.trial')
                )}
            </button>
            {open ? <dialog
                ref={dialogRef}
                onClose={() => setOpen(false)}
                aria-labelledby={`q-${slug}-title`}
                className="m-auto w-[min(92vw,26rem)] rounded-xl border border-border_detail bg-color_sec p-0 text-color_text shadow-2xl backdrop:bg-black/60"
                onClick={(e) => {
                    if (e.target === e.currentTarget) e.currentTarget.close();
                }}
            >
                <div className="viz-q p-5">
                    <style>{`
                        .viz-q { --series-1: #257de0; }
                        .dark .viz-q { --series-1: #338ced; }
                    `}</style>
                    <p className="text-xs text-color_text_sec">{title}</p>
                    <h2 id={`q-${slug}-title`} className="mt-1 text-lg font-semibold">
                        {t('quality.sheetTitle')}
                        {q != null ? <span className="ml-2 tabular-nums">· Q {q}</span> : null}
                    </h2>
                    {liked ? <p className="mt-3 text-sm font-medium">{liked}</p> : null}
                    {row ? (
                        <>
                            <p className="mt-2 text-sm text-color_text_sec">{t('quality.sheetIntro')}</p>
                            <ul className="mt-4 space-y-3">
                                {PARTS.map((part, i) => {
                                    const value = row[i + 1];
                                    const hint = part.measured
                                        ? part.key === 'E' || part.key === 'S' || part.key === 'P'
                                            ? t(`quality.${part.key}.hint` as TranslationKey)
                                            : null
                                        : t('quality.neutral');
                                    return (
                                        <li key={part.key}>
                                            <div className="flex items-baseline justify-between gap-3 text-sm">
                                                <span className="font-medium">
                                                    {t(`quality.${part.key}` as TranslationKey)}
                                                    <span className="ml-1 text-xs font-normal text-color_text_sec">{t('quality.weight', { w: part.weight })}</span>
                                                </span>
                                                <span className="font-semibold tabular-nums">{value}</span>
                                            </div>
                                            <div className="mt-1 h-2 overflow-hidden rounded-full bg-border_detail" aria-hidden="true">
                                                <div
                                                    className="h-full rounded-full"
                                                    style={{ width: `${value}%`, background: part.measured ? 'var(--series-1)' : 'var(--color_text_sec)' }}
                                                />
                                            </div>
                                            {hint ? <p className="mt-0.5 text-xs text-color_text_sec">{hint}</p> : null}
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    ) : (
                        <p className="mt-2 text-sm text-color_text_sec">{votes ? t('quality.likedBody') : t('quality.trialBody')}</p>
                    )}
                    <form method="dialog" className="mt-5 flex justify-end">
                        <button type="submit" className="min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white dark:text-background hover:opacity-90">
                            {t('quality.close')}
                        </button>
                    </form>
                </div>
            </dialog> : null}
        </>
    );
}
