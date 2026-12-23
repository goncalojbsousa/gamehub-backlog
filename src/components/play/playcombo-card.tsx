'use client'

import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import { playHref } from '@/src/components/play/play-extras';
import { minorCardAttr } from '@/src/lib/catalog/minor-blocked';
import Link from '@/src/components/locale-link';
import { useState } from 'react';
import { IoGameControllerOutline } from 'react-icons/io5';
import { CiPlay1 } from 'react-icons/ci';
import { FaList, FaPause } from 'react-icons/fa6';
import { useUser } from '@/src/context/userContext';
import { useLanguage } from '@/src/context/languageContext';
import { useHydrated } from '@/src/hooks/useHydrated';
import { useGameStatusOptimized } from '@/src/hooks/useGameStatusOptimized';
import { targetKey } from '@/src/lib/gameTarget';
import { gameStatusLabel } from '@/src/constants/gameStatus';
import { cardImageUrl, categoryLabel, gameTitle, type PlayComboGame } from '@/src/data/playcombo';
import { ageLabel } from '@/src/data/age-ratings';
import { QualityBadge, usePlays } from '@/src/components/play/quality-badge';
import { cardCredit } from '@/src/lib/catalog/card-credit';
import { playsText } from '@/src/lib/catalog/plays';
import { useLightDevice } from '@/src/lib/device/use-light-device';
import { warmGame } from '@/src/lib/perf/warm';

/**
 * The four backlog statuses, in the same order and with the same icons as the
 * IGDB `GameCard`. Kept in one array so the two catalogues cannot drift into
 * offering different statuses - the whole point of this round is that an arcade
 * game is tracked exactly like a backlog game.
 */
const STATUS_OPTIONS = [
    { value: 'Played', key: 'status.played', Icon: IoGameControllerOutline, compact: false },
    { value: 'Playing', key: 'status.playing', Icon: CiPlay1, compact: false },
    { value: 'Dropped', key: 'status.dropped', Icon: FaPause, compact: false },
    { value: 'Plan to play', key: 'status.planToPlay', Icon: FaList, compact: true },
] as const;

/**
 * A PlayCombo arcade card, with the same backlog controls as an IGDB card.
 *
 * Two things stay deliberately different from `GameCard`:
 *  - the data is static (no IGDB lookup), so the card is cheap to render 444 of;
 *  - the cover is wide (8:5) like the publishers' own covers, not 3:4 poster art.
 *
 * Everything the *visitor* can do is identical: set a status from the hover
 * overlay, and open the game's own page where reviews live.
 */
export function PlayComboCard({
    game,
    /**
     * Status override for surfaces that already know the row's status - the
     * profile grid, where the status is part of why the row is on screen and a
     * missing badge read as "not tracked". Left undefined elsewhere, so the
     * card keeps resolving it from the context cache on its own.
     */
    status,
    onStatusChange,
    priority = false,
}: {
    game: PlayComboGame;
    status?: string;
    /** Cards in the first rows of a grid: load the cover at once (it is the page's largest picture on a phone). */
    priority?: boolean;
    /** Fired after the server accepted a write, so owning pages can re-count. */
    onStatusChange?: () => void;
}) {
    const signedIn = useUser().isAuthenticated;
    const isAuthenticated = useHydrated() && signedIn;
    const { t, locale } = useLanguage();
    const plays = playsText(usePlays(game.id), locale);
    const target = { source: 'PLAYCOMBO' as const, playComboId: game.id };

    const { gameStatuses, updateGameStatus, removeGameStatus } = useGameStatusOptimized([], [game.id]);
    const currentStatus = status ?? gameStatuses[targetKey(target)] ?? '';
    const [isUpdating, setIsUpdating] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

    const image = cardImageUrl(game.image, 320);
    const href = playHref(game.id, game.title);
    const age = ageLabel(game);
    // Doc 80: said only when measured, only on a light device; never the other way round ("máy bạn yếu").
    const smooth = useLightDevice() && game.fit === 'smooth';

    /**
     * Clicking the active status clears it, matching the IGDB card: one control
     * sets and unsets, so there is no separate "remove" affordance to hunt for.
     */
    const handleStatusUpdate = async (newStatus: string, event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();

        if (isUpdating || !isAuthenticated) return;

        setIsUpdating(true);
        setUpdatingStatus(newStatus);

        try {
            if (currentStatus === newStatus) {
                await removeGameStatus(target);
            } else {
                await updateGameStatus(target, newStatus);
            }
            onStatusChange?.();
        } finally {
            setIsUpdating(false);
            setUpdatingStatus(null);
        }
    };

    const warm = () => warmGame(game.url);

    return (
        <div
            {...minorCardAttr(game.url)}
            // Chip's snow plow on the home page freezes and clears the whole card (show.ts finds its link).
            data-snow-tile=""
            data-snow-title={gameTitle(game, t)}
            className="group relative block h-full overflow-hidden rounded-xl bg-color_sec shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-xl"
            onPointerEnter={warm}
            onFocusCapture={warm}
            onTouchStart={warm}
        >
            <div className="relative">
                {/* Backlog controls: same four statuses, same behaviour as GameCard */}
                {isAuthenticated && (
                    <div className="absolute left-2 right-2 top-2 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-coarse:hidden">
                        <div className="flex justify-center gap-1">
                            {STATUS_OPTIONS.map(({ value, key, Icon }) => {
                                const active = currentStatus === value;
                                return (
                                    <button
                                        key={value}
                                        onClick={(event) => handleStatusUpdate(value, event)}
                                        disabled={isUpdating}
                                        aria-pressed={active}
                                        className={`rounded-lg border-2 p-2 transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text ${
                                            active
                                                ? 'border-color_reverse_sec bg-color_reverse_sec text-color_main shadow-lg'
                                                : 'border-border_detail bg-color_sec text-color_text hover:border-color_reverse_sec hover:bg-color_hover'
                                        } ${isUpdating ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                                        title={active ? t('status.remove') : `${t('status.set')} ${t(key)}`}
                                        aria-label={active ? t('status.remove') : `${t('status.set')} ${t(key)}`}
                                    >
                                        {updatingStatus === value ? (
                                            <span className="block h-4 w-4 animate-spin rounded-full border-b-2 border-current" />
                                        ) : (
                                            <Icon className="h-4 w-4" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* The title link below names the game; this one is a bigger target for the same page,
                    so it stays out of the tab order and the accessibility tree (Lighthouse: a link with no name). */}
                <Link href={href} className="block" tabIndex={-1} aria-hidden="true">
                    <div className="aspect-[8/5] overflow-hidden">
                        <GameCover
                            src={image}
                            title={gameTitle(game, t)}
                            loading={priority ? 'eager' : 'lazy'}
                            fetchPriority={priority ? 'high' : undefined}
                            decoding="async"
                            width={320}
                            height={200}
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                    </div>
                </Link>

                {age && (
                    <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-bold text-white">{age}</span>
                )}

                {/* An already-tracked arcade game says so without needing hover */}
                {currentStatus ? (
                    <span className="absolute bottom-2 left-2 max-w-[calc(100%-3.5rem)] truncate rounded-full bg-color_reverse_sec px-2 py-0.5 text-[11px] font-semibold text-color_main shadow">
                        {gameStatusLabel(currentStatus, t)}
                    </span>
                ) : smooth ? (
                    // On the cover, over nothing that takes space: the card keeps its height when this appears.
                    <span data-testid="fit-label" className={`pointer-events-none absolute bottom-1.5 left-1.5 line-clamp-2 text-balance rounded-md bg-black/75 px-1 py-0.5 text-[11px] font-semibold leading-tight tracking-tight text-white ${age ? 'max-w-[calc(100%-3.5rem)]' : 'max-w-[calc(100%-0.75rem)]'}`}>
                        {t('card.smooth')}
                    </span>
                ) : null}
            </div>

            <div className="px-3 pb-2.5 pt-2">
                <Link href={href} className="block py-1">
                    <h3 className="line-clamp-2 text-sm font-semibold text-color_text transition-colors group-hover:text-color_reverse_sec">
                        {gameTitle(game, t)}
                    </h3>
                </Link>
                {/* Who made it and, from 1,000 rounds up, how often it was played here: one line, so the number moves nothing when it arrives. */}
                <div className="flex min-h-4 items-center gap-1 text-xs leading-4 text-color_text_sec">
                    <CreditLine game={game} className="min-w-0" />
                    {plays ? <span data-testid="game-plays" className="shrink-0 tabular-nums">{cardCredit(game) ? '· ' : ''}{t('card.plays', { n: plays })}</span> : null}
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-color_text_sec">{categoryLabel(game.category, t)}</p>
                    <QualityBadge slug={game.id} title={gameTitle(game, t)} />
                </div>
            </div>
        </div>
    );
}
