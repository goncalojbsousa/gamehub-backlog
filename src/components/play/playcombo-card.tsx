'use client'

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import {
    cardImageUrl,
    categoryLabel,
    type PlayComboGame,
} from '@/src/data/playcombo';

/**
 * A card for a PlayCombo game.
 *
 * Deliberately *not* `GameCard`: that one is bound to IGDB games, shows a backlog
 * status control and links to `/game/[slug]`. These games have no status, no
 * rating and no detail page - mixing the two components is how the two sources
 * would start bleeding into each other.
 *
 * The whole card is one link to `/play/[id]`, so the target is one tab stop and
 * screen readers get a single label rather than an image/title/category pile-up.
 */
export function PlayComboCard({ game }: { game: PlayComboGame }) {
    const { t, locale } = useLanguage();
    const image = cardImageUrl(game.image, 260);

    return (
        <Link
            href={`/play/${game.id}`}
            className="group block h-full overflow-hidden rounded-xl border border-border_detail bg-color_sec transition-colors hover:bg-color_hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-color_accent focus-visible:ring-offset-2 focus-visible:ring-offset-color_sec"
        >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-color_hover">
                {image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                        src={image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={260}
                        height={195}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : null}
            </div>
            <div className="p-3">
                <h3 className="line-clamp-2 text-sm font-semibold text-color_text">{game.title}</h3>
                <p className="mt-1 text-xs text-color_text_sec">{categoryLabel(game.category, t, locale)}</p>
            </div>
        </Link>
    );
}

/**
 * States the provenance in one place so a visitor is never left assuming these
 * games are part of their tracked backlog.
 */
export function PlayComboSourceBadge() {
    const { t, locale } = useLanguage();
    return (
        <p className="inline-flex items-center gap-2 rounded-full border border-border_detail bg-color_sec px-3 py-1 text-xs font-medium text-color_text_sec">
            <span
                aria-hidden="true"
                className="inline-block h-2 w-2 shrink-0 rounded-full bg-color_accent"
            />
            {t('play.sourceArcade')}
        </p>
    );
}
