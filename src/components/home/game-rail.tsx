'use client';

/**
 * One horizontal rail of PlayCombo cards with ‹/› buttons (hidden on phones,
 * where the rail is swiped). Shared by the home shelves (A1).
 *
 * S12: on laptops (lg+) a rail is a two-row grid instead, as dense as Poki's,
 * with nothing hidden behind ‹/› (tester report 17/12/2026). Opt-in (`gridOnLaptop`);
 * a ranked rail keeps its row: the big numbers need it.
 */

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { PlayComboCard } from '@/src/components/play/playcombo-card';
import type { PlayComboGame } from '@/src/data/playcombo';
import { VerifiedMark } from './verified';

export function GameRail({
    id,
    title,
    subtitle,
    href,
    games,
    onOpen,
    ranked = false,
    tone = 'default',
    gridOnLaptop = false,
}: {
    id: string;
    title: string;
    subtitle?: string;
    href?: string;
    games: PlayComboGame[];
    onOpen?: (game: PlayComboGame, position: number) => void;
    /** Number the cards: the order of this rail means something. */
    ranked?: boolean;
    /** `dark`: the rail sits on a dark, coloured panel (the season row). */
    tone?: 'default' | 'dark';
    /** S12: a two-row grid from lg up instead of a rail (home shelves). */
    gridOnLaptop?: boolean;
}) {
    const { t } = useLanguage();
    const railRef = useRef<HTMLOListElement>(null);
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
    const grid = gridOnLaptop && !ranked;
    /** lg shows five columns, xl six: two full rows each, the rest one tap away via the title link. */
    const cellHide = (i: number) => (!grid ? '' : i >= 12 ? 'lg:hidden' : i >= 10 ? 'lg:max-xl:hidden' : '');
    const arrow =
        'flex h-11 w-11 items-center justify-center rounded-full border border-border_detail bg-color_sec text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    return (
        <section aria-labelledby={`rail-${id}`} className="mb-6 last:mb-0 sm:mb-8">
            <div className="mb-2 flex items-end justify-between gap-3 sm:mb-3">
                <div className="min-w-0">
                    <h2 id={`rail-${id}`} className={`text-lg font-bold sm:text-xl ${tone === 'dark' ? 'text-white' : 'text-color_text'}`}>
                        {href ? (
                            <Link href={href} className={`inline-flex min-h-11 items-center underline-offset-4 hover:underline ${tone === 'dark' ? 'hover:text-amber-200' : 'hover:text-color_accent'}`}>
                                {title}
                                <span aria-hidden="true" className={`ml-1.5 ${tone === 'dark' ? 'text-amber-200' : 'text-color_accent'}`}>›</span>
                            </Link>
                        ) : (
                            title
                        )}
                    </h2>
                    {subtitle ? <p className={`text-sm ${tone === 'dark' ? 'text-zinc-200' : 'text-color_text_sec'}`}>{subtitle}</p> : null}
                </div>
                <div className={`hidden shrink-0 items-center gap-2 sm:flex ${grid ? 'lg:hidden' : ''}`}>
                    <button type="button" onClick={() => scrollBy(-1)} aria-label={t('play.scrollPrev')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">‹</span>
                    </button>
                    <button type="button" onClick={() => scrollBy(1)} aria-label={t('play.scrollNext')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">›</span>
                    </button>
                </div>
            </div>
            <ol ref={railRef} className={`flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-hide sm:gap-4 ${grid ? 'lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0 xl:grid-cols-6' : ''}`}>
                {games.map((game, i) => (
                    <li key={game.id} className={`relative shrink-0 snap-start ${ranked ? 'w-44 ps-8 sm:w-56 sm:ps-12' : 'w-44 sm:w-52 lg:w-auto lg:min-w-0'} ${cellHide(i)}`} onClickCapture={() => onOpen?.(game, i)}>
                        {ranked ? (
                            <span className="absolute bottom-16 start-0 text-5xl font-black leading-none tracking-tighter text-color_text/80 sm:text-7xl">{i + 1}</span>
                        ) : null}
                        {/* S5: expert-verified corner mark (fades on hover, where the status buttons sit). */}
                        <div className="group/card relative">
                            <PlayComboCard game={game} />
                            <span className="transition-opacity [@media(hover:hover)]:group-hover/card:opacity-0">
                                <VerifiedMark slug={game.id} />
                            </span>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}
