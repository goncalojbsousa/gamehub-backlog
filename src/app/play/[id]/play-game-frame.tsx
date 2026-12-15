'use client'

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { GameReviews } from '@/src/components/game-reviews';
import { GameRatingStars } from '@/src/components/game-rating-stars';
import { GameStatusControls } from '@/src/components/game-status-controls';
import { PlayComboSourceBadge } from '@/src/components/play/playcombo-card';
import { PlanStageBar } from '@/src/components/play/plan-stage-bar';
import { useLanguage } from '@/src/context/languageContext';
import { cardImageUrl, categoryLabel, type PlayComboGame } from '@/src/data/playcombo';
import { rememberPlayed } from '@/src/lib/recentlyPlayed';
import { useUser } from '@/src/context/userContext';
import { ABANDON_MIN_DWELL_SECONDS, isThinkingGame } from '@/src/lib/gamification/rules';
import { targetKey } from '@/src/lib/gameTarget';

/** How long to wait before assuming a silent embed was refused. */
const EMBED_TIMEOUT_MS = 6000;

/**
 * One arcade game's page: the player, plus the same tracking and review surfaces
 * an IGDB game gets.
 *
 * The layout deliberately mirrors `/game/[slug]` - title and status controls in
 * the header, a narrow facts column on the left, the player and the review
 * thread in the main column - so "how do I log and review this" is answered by
 * muscle memory rather than by reading a second, slightly different page.
 *
 * What is genuinely different, and stays different:
 *  - the game runs in a third-party iframe, so there is a silent-refusal
 *    fallback (see below);
 *  - the facts column shows the arcade category instead of IGDB genres, themes
 *    and platforms, because the source catalogue has none of those.
 */
export default function PlayGameFrame({ game }: { game: PlayComboGame }) {
    const { t, locale } = useLanguage();
    const { isAuthenticated } = useUser();
    const [state, setState] = useState<'loading' | 'ready' | 'blocked'>('loading');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const target = { source: 'PLAYCOMBO' as const, playComboId: game.id };
    const pageTargetKey = targetKey(target);

    // Session tracking for the HP side: a thinking game opened and left after
    // at least two minutes WITHOUT any status change is an abandoned round and
    // costs one heart. The server checks the matching THINKING_GAME_PLAYED
    // ledger row from today, so this report cannot be forged from another page.
    const openedAtRef = useRef<number>(Date.now());
    const statusChangedRef = useRef(false);
    const abandonSentRef = useRef(false);

    useEffect(() => {
        openedAtRef.current = Date.now();
        statusChangedRef.current = false;
        abandonSentRef.current = false;

        const onStatusChanged = (event: Event) => {
            const detail = (event as CustomEvent<{ targetKey?: string }>).detail;
            if (detail?.targetKey === pageTargetKey) statusChangedRef.current = true;
        };
        window.addEventListener('game9k:status-changed', onStatusChanged);
        return () => window.removeEventListener('game9k:status-changed', onStatusChanged);
    }, [pageTargetKey]);

    useEffect(() => {
        if (!isAuthenticated || !isThinkingGame(game.category)) return;

        const reportAbandon = () => {
            if (abandonSentRef.current || statusChangedRef.current) return;
            const dwellSeconds = Math.floor((Date.now() - openedAtRef.current) / 1000);
            if (dwellSeconds < ABANDON_MIN_DWELL_SECONDS) return;
            abandonSentRef.current = true;
            const payload = JSON.stringify({
                type: 'SESSION_ABANDONED',
                playComboId: game.id,
                dwellSeconds,
            });
            // pagehide / unmount: a beacon survives the navigation, a fetch
            // with keepalive is the fallback.
            try {
                if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
                    const blob = new Blob([payload], { type: 'application/json' });
                    if (navigator.sendBeacon('/api/gamification/events', blob)) return;
                }
            } catch {
                /* fall through to fetch */
            }
            fetch('/api/gamification/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: payload,
                keepalive: true,
            }).catch(() => { /* best-effort */ });
        };

        window.addEventListener('pagehide', reportAbandon);
        return () => {
            window.removeEventListener('pagehide', reportAbandon);
            reportAbandon();
        };
    }, [game.id, game.category, isAuthenticated]);

    // Opening the game is the "play" event the recently-played shelf records -
    // the same moment the reference catalogue's CHƠI NGAY button writes its
    // localStorage entry. It is keyed on the slug so navigating from one game
    // page to the next records the new one, not the one we arrived with.
    useEffect(() => {
        rememberPlayed(game.id);
    }, [game.id]);

    // Opening a thinking game is the "started a session" event for XP/HP (and
    // a family participation point when the player opted in). The server checks
    // the slug against the shipped catalogue and the daily cap; firing this on
    // a non-thinking game would be a no-op, so it is gated on the category.
    useEffect(() => {
        if (!isAuthenticated || !isThinkingGame(game.category)) return;
        let cancelled = false;
        fetch('/api/gamification/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'THINKING_GAME_PLAYED', playComboId: game.id }),
        })
            .then((res) => {
                if (!cancelled && res.ok && typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('game9k:xp-awarded'));
                }
            })
            .catch(() => { /* gamification is best-effort; never breaks play */ });
        return () => { cancelled = true; };
    }, [game.id, game.category, isAuthenticated]);

    useEffect(() => {
        // Several publishers refuse framing silently: no `load`, no error. A
        // timer is the only signal we get, so it is not a nicety - without it a
        // blocked embed is an empty rectangle with no explanation.
        timer.current = setTimeout(() => {
            setState((current) => (current === 'loading' ? 'blocked' : current));
        }, EMBED_TIMEOUT_MS);
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    const onLoad = () => {
        if (timer.current) clearTimeout(timer.current);
        setState('ready');
    };

    const cover = cardImageUrl(game.image, 600);

    return (
        <main className="min-h-screen bg-background pt-36 sm:pt-32 lg:pt-24 transition-colors duration-200">
            <Navbar />

            <div className="container mx-auto px-4 py-6 lg:px-8">
                {/* Header: title, provenance, backlog controls */}
                <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-3">
                            <h1 className="text-3xl font-bold leading-tight text-color_text lg:text-4xl">
                                {game.title}
                            </h1>
                            <PlayComboSourceBadge />
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <span className="rounded-full bg-color_reverse_sec px-3 py-1 font-medium text-color_main">
                                {categoryLabel(game.category, t, locale)}
                            </span>
                            <span className="text-color_text_sec">{t('play.externalNote')}</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <GameStatusControls target={target} />
                        <div className="flex flex-wrap items-center gap-2">
                            {/* Deliberately no "Mở tab mới" link here: the game is meant to be
                                played in the frame below, and a second button to leave the page is
                                an exit from the experience rather than part of it. */}
                            <Link
                                href="/play"
                                className="rounded-lg border border-border_detail px-3 py-2 text-sm font-medium text-color_text transition-colors duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                            >
                                {t('play.backToCatalog')}
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
                    {/* Facts column, mirroring the IGDB page's sidebar */}
                    <aside className="space-y-6 lg:col-span-1">
                        {cover ? (
                            <div className="overflow-hidden rounded-xl border border-border_detail bg-color_sec shadow-lg">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={cover}
                                    alt={t('a11y.gameCover', { name: game.title })}
                                    width={600}
                                    height={450}
                                    className="h-auto w-full"
                                    draggable={false}
                                />
                            </div>
                        ) : null}

                        <div className="space-y-4 rounded-xl border border-border_detail bg-color_sec p-6 shadow-lg">
                            <h2 className="text-lg font-semibold text-color_text">{t('gameinfo.gameDetails')}</h2>
                            <div>
                                <h3 className="mb-2 font-medium text-color_text">{t('play.categoryLabel')}</h3>
                                <span className="rounded-full border border-border_detail bg-color_main px-3 py-1 text-sm text-color_text">
                                    {categoryLabel(game.category, t, locale)}
                                </span>
                            </div>
                            <div>
                                <h3 className="mb-2 font-medium text-color_text">{t('play.sourceLabel')}</h3>
                                <p className="text-sm text-color_text_sec">{t('play.sourceArcade')}</p>
                            </div>
                            {/* Site reviews average, exactly like the IGDB sidebar */}
                            <div className="border-t border-border_detail pt-4">
                                <h3 className="mb-3 font-medium text-color_text">{t('gameinfo.userReviews')}</h3>
                                <div className="flex items-center justify-center">
                                    <GameRatingStars target={target} />
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Player + reviews */}
                    <div className="space-y-8 lg:col-span-3">
                        <div className="relative overflow-hidden rounded-xl border border-border_detail bg-color_sec">
                            {state === 'loading' && (
                                <p role="status" className="p-10 text-center text-sm text-color_text_sec">
                                    {t('play.loading')}
                                </p>
                            )}

                            {/* The frame stays mounted while loading so a slow
                                publisher still gets its chance; it is only
                                replaced once we are sure the embed was refused. */}
                            {state !== 'blocked' && (
                                <iframe
                                    src={game.url}
                                    title={game.title}
                                    onLoad={onLoad}
                                    allow="autoplay; fullscreen; gamepad; microphone; accelerometer; gyroscope"
                                    allowFullScreen
                                    referrerPolicy="no-referrer-when-downgrade"
                                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-orientation-lock"
                                    className="h-[70vh] min-h-[420px] w-full border-0"
                                />
                            )}

                            {state === 'blocked' && (
                                <div className="p-10 text-center">
                                    <h2 className="text-lg font-semibold text-color_text">{t('play.blockedTitle')}</h2>
                                    <p className="mx-auto mt-2 max-w-xl text-sm text-color_text_sec">
                                        {t('play.blockedText')}
                                    </p>
                                </div>
                            )}
                        </div>

                        {game.description ? (
                            <div className="rounded-xl border border-border_detail bg-color_sec p-6 shadow-lg">
                                <h2 className="mb-4 text-2xl font-bold text-color_text">{t('gamepage.summary')}</h2>
                                <p className="text-lg leading-relaxed text-color_text_sec">{game.description}</p>
                            </div>
                        ) : null}

                        <GameReviews target={target} />
                    </div>
                </div>
            </div>

            <div className="mt-16">
                <Footer />
            </div>

            {/* Armed only by ?plan=…&stage=… from a Game Plan link (S6);
                a direct /play/… visit renders nothing. */}
            <PlanStageBar />
        </main>
    );
}
