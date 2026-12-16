'use client';

/**
 * One horizontal rail of PlayCombo cards with ‹/› buttons (hidden on phones,
 * where the rail is swiped). Shared by the home shelves (A1).
 */

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { PlayComboCard } from '@/src/components/play/playcombo-card';
import type { PlayComboGame } from '@/src/data/playcombo';

export function GameRail({
    id,
    title,
    subtitle,
    href,
    games,
    onOpen,
}: {
    id: string;
    title: string;
    subtitle?: string;
    href?: string;
    games: PlayComboGame[];
    onOpen?: (game: PlayComboGame, position: number) => void;
}) {
    const { t } = useLanguage();
    const railRef = useRef<HTMLUListElement>(null);
    // Taste re-orders the rail after mount; scroll anchoring would otherwise
    // keep an old card in view and leave the rail part-scrolled.
    useEffect(() => {
        railRef.current?.scrollTo({ left: 0 });
    }, [games]);
    if (!games.length) return null;

    const scrollBy = (direction: -1 | 1) => {
        const rail = railRef.current;
        if (!rail) return;
        rail.scrollBy({ left: direction * Math.max(200, rail.clientWidth * 0.8), behavior: 'smooth' });
    };
    const arrow =
        'flex h-11 w-11 items-center justify-center rounded-full border border-border_detail bg-color_sec text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    return (
        <section aria-labelledby={`rail-${id}`} className="mb-6 last:mb-0 sm:mb-8">
            <div className="mb-2 flex items-end justify-between gap-3 sm:mb-3">
                <div className="min-w-0">
                    <h2 id={`rail-${id}`} className="text-lg font-bold text-color_text sm:text-xl">
                        {href ? (
                            <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-color_accent hover:underline">
                                {title}
                                <span aria-hidden="true" className="ml-1.5 text-color_accent">›</span>
                            </Link>
                        ) : (
                            title
                        )}
                    </h2>
                    {subtitle ? <p className="text-sm text-color_text_sec">{subtitle}</p> : null}
                </div>
                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                    <button type="button" onClick={() => scrollBy(-1)} aria-label={t('play.scrollPrev')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">‹</span>
                    </button>
                    <button type="button" onClick={() => scrollBy(1)} aria-label={t('play.scrollNext')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">›</span>
                    </button>
                </div>
            </div>
            <ul ref={railRef} className="flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-hide sm:gap-4">
                {games.map((game, i) => (
                    <li key={game.id} className="w-36 shrink-0 snap-start sm:w-40" onClickCapture={() => onOpen?.(game, i)}>
                        <PlayComboCard game={game} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
