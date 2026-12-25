'use client'

import { useCardStatus } from '@/src/components/play/card-status';
import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import { playHref } from '@/src/components/play/play-extras';
import { minorCardAttr } from '@/src/lib/catalog/minor-blocked';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { gameStatusLabel } from '@/src/constants/gameStatus';
import { cardImageUrl, categoryLabel, gameTitle, type PlayComboGame } from '@/src/data/playcombo';
import { ageLabel } from '@/src/data/age-ratings';
import { QualityBadge, usePlays } from '@/src/components/play/quality-badge';
import { cardCredit } from '@/src/lib/catalog/card-credit';
import { playsText } from '@/src/lib/catalog/plays';
import { useLightDevice } from '@/src/lib/device/use-light-device';
import { warmGame } from '@/src/lib/perf/warm';

/**
 * The card of a game to play. The data is static, so hundreds are cheap to
 * render; the cover is wide (8:5) like the publishers' own covers. A visitor
 * can set a status from the hover overlay, and open the game's own page where
 * reviews live.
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
    const { t, locale } = useLanguage();
    const plays = playsText(usePlays(game.id), locale);
    const { current: currentStatus, buttons } = useCardStatus(game.id, { status, onChange: onStatusChange });

    const image = cardImageUrl(game.image, 320);
    const href = playHref(game.id, game.title);
    const age = ageLabel(game);
    // Doc 80: said only when measured, only on a light device; never the other way round ("máy bạn yếu").
    const smooth = useLightDevice() && game.fit === 'smooth';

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
                {/* Backlog controls: the same four statuses as the game page */}
                {buttons}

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
