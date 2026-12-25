'use client';

import Link from '@/src/components/locale-link';
import { ExpertMark } from '@/src/components/expert/expert-mark';
import { useVerified } from '@/src/components/home/verified';
import { useCardStatus } from '@/src/components/play/card-status';
import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import { playHref } from '@/src/components/play/play-extras';
import { gameStatusLabel } from '@/src/constants/gameStatus';
import { useLanguage } from '@/src/context/languageContext';
import { ageLabel } from '@/src/data/age-ratings';
import { cardImageUrl, gameTitle, type PlayComboGame } from '@/src/data/playcombo';
import { minorCardAttr } from '@/src/lib/catalog/minor-blocked';
import { useLightDevice } from '@/src/lib/device/use-light-device';
import { warmGame } from '@/src/lib/perf/warm';

const TAG = 'rounded-md bg-black/75 px-1 py-0.5 text-[11px] font-bold leading-tight text-white';

/**
 * The game tile of the home page and /play (owner, 23/12/2026): the cover alone, rounded, with nothing
 * under it, so the grids are dense. The name is inside the tile: with a mouse it comes up on hover or
 * keyboard focus, with who made the game; on a touch screen it is always there, on one line, because
 * most covers do not say the game's name. It is the link's `aria-label` too.
 *
 * Marks sit on the top edge only; the bottom belongs to the name. Lists that want captions, likes and
 * round counts (/games, profile, search) keep `PlayComboCard`.
 */
export function GameTile({
    game,
    onOpen,
    priority = false,
    large = false,
    isNew = false,
    className = 'aspect-[8/5]',
}: {
    game: Omit<PlayComboGame, 'description'>;
    onOpen?: () => void;
    /** On the first screen: load the cover at once. */
    priority?: boolean;
    /** Two columns wide on some screens: offer a sharper cover there. */
    large?: boolean;
    /** The "Mới" mark. */
    isNew?: boolean;
    /** The tile's shape. A tile spanning two rows fills them instead (`aspect-auto`). */
    className?: string;
}) {
    const { t } = useLanguage();
    const title = gameTitle(game, t);
    const { current, buttons } = useCardStatus(game.id, { tight: true });
    const verified = useVerified().has(game.id);
    const age = ageLabel(game);
    // Doc 80: said only when measured, only on a light device.
    const smooth = useLightDevice() && game.fit === 'smooth';
    const image = cardImageUrl(game.image, 320);
    const warm = () => warmGame(game.url);

    return (
        <div
            {...minorCardAttr(game.url)}
            data-testid="game-tile"
            // Chip's snow plow and 9KShip find the tiles by these.
            data-snow-tile=""
            data-snow-title={title}
            className={`group @container relative h-full w-full overflow-hidden rounded-xl bg-zinc-800 shadow-md ${className}`}
            onPointerEnter={warm}
            onFocusCapture={warm}
            onTouchStart={warm}
        >
            <Link href={playHref(game.id, game.title)} onClick={onOpen} aria-label={title} className="absolute inset-0 outline-none">
                <GameCover
                    src={image}
                    srcSet={large && image ? `${image} 320w, ${cardImageUrl(game.image, 640)} 640w` : undefined}
                    sizes={large && image ? '(min-width: 1024px) 340px, 104px' : undefined}
                    title={title}
                    // The coloured tile of a missing cover writes the name itself: never twice.
                    nameClass="!hidden mouse:!contents mouse:group-hover:!hidden mouse:group-focus-within:!hidden"
                    loading={priority ? 'eager' : 'lazy'}
                    decoding="async"
                    width={320}
                    height={200}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none"
                />
                <span
                    data-testid="tile-name"
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-1.5 pb-1 pt-5 text-xs font-semibold tracking-tight text-white transition-opacity duration-200 motion-reduce:transition-none sm:px-2 sm:pb-1.5 mouse:text-sm mouse:tracking-normal mouse:opacity-0 mouse:group-hover:opacity-100 mouse:group-focus-within:opacity-100"
                >
                    <span className="block truncate">{title}</span>
                    <span className="hidden mouse:block">
                        <CreditLine game={game} className="font-normal !text-zinc-300" />
                    </span>
                </span>
            </Link>

            {buttons}
            <span className={`pointer-events-none absolute inset-x-1.5 top-1.5 flex items-start justify-between gap-1 transition-opacity ${buttons ? 'mouse:group-hover:opacity-0 mouse:group-focus-within:opacity-0' : ''}`}>
                {current ? (
                    <span className="min-w-0 truncate rounded-full bg-color_reverse_sec px-2 py-0.5 text-[11px] font-semibold text-color_main shadow">{gameStatusLabel(current, t)}</span>
                ) : verified ? (
                    <ExpertMark inline label={t('xp.badge.short')} />
                ) : smooth ? (
                    <span data-testid="fit-label" className={`${TAG} line-clamp-2 min-w-0 text-balance tracking-tight`}>
                        {t('card.smooth')}
                    </span>
                ) : (
                    <span />
                )}
                <span className="flex shrink-0 flex-col items-end gap-1">
                    {isNew ? <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-bold uppercase leading-tight text-white shadow">{t('home.new')}</span> : null}
                    {age ? <span className={TAG}>{age}</span> : null}
                </span>
            </span>
            {/* Drawn over the cover: a row that scrolls would cut an outline outside the tile. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl ring-inset ring-color_accent group-has-[a:focus-visible]:ring-4" />
        </div>
    );
}
