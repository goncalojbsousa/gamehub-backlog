'use client';

/**
 * Categories at the top of the home page, one swipe wide. CrazyGames keeps its
 * categories in a sidebar and Poki mixes them into the grid: either way a
 * visitor who knows what they feel like playing never scrolls to find the
 * door. While a seasonal event is near or live it leads the row.
 */

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { categoryLabel, type PlayComboCategoryId } from '@/src/data/playcombo';
import { useSeason } from '@/src/components/season/use-season';

const ICONS: Partial<Record<PlayComboCategoryId, string>> = {
    puzzle: '🧩',
    arcade: '👾',
    match3: '💎',
    memory: '🧠',
    quiz: '❓',
    '2048': '🔢',
    adventure: '🗺️',
    platform: '🍄',
    shooter: '🎯',
    racing: '🏎️',
    sports: '⚽',
    stickman: '🤸',
    girls: '👗',
};

const CHIP =
    'inline-flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

export function CategoryStrip({ categories }: { categories: PlayComboCategoryId[] }) {
    const { t } = useLanguage();
    const { event } = useSeason();
    const strip = useRef<HTMLUListElement>(null);
    // The season's chip arrives after mount; scroll snapping would otherwise keep
    // the old first chip in view and push the season off the left edge.
    useEffect(() => {
        strip.current?.scrollTo({ left: 0 });
    }, [event?.slug]);
    return (
        <nav aria-label={t('home.categoryNav')} className="-mx-4 mb-4 sm:mx-0 sm:mb-6">
            <ul ref={strip} className="flex snap-x gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide sm:flex-wrap sm:overflow-visible sm:px-0">
                {event ? (
                    <li>
                        <Link
                            href="/events"
                            className={`${CHIP} border-transparent text-white shadow ${event.season === 'christmas' ? 'bg-gradient-to-r from-red-700 to-emerald-700' : 'bg-gradient-to-r from-red-600 to-amber-500'}`}
                        >
                            <span aria-hidden="true">{event.emoji}</span>
                            {t(event.copy.title)}
                        </Link>
                    </li>
                ) : null}
                {categories.map((id) => (
                    <li key={id}>
                        <Link href={`/games?category=${id}`} className={`${CHIP} border-border_detail bg-color_sec text-color_text hover:bg-color_hover`}>
                            {ICONS[id] ? <span aria-hidden="true">{ICONS[id]}</span> : null}
                            {categoryLabel(id, t)}
                        </Link>
                    </li>
                ))}
                <li>
                    <Link href="/play" className={`${CHIP} border-color_accent text-color_accent hover:bg-color_hover`}>
                        {t('home.allGames')}
                        <span aria-hidden="true">›</span>
                    </Link>
                </li>
            </ul>
        </nav>
    );
}
