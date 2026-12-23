'use client';

/**
 * Categories at the top of the home page, one swipe wide. CrazyGames keeps its
 * categories in a sidebar and Poki mixes them into the grid: either way a
 * visitor who knows what they feel like playing never scrolls to find the
 * door. While a seasonal event is near or live it leads the row.
 *
 * Owner 17/12/2026: always ONE line. Phones swipe it, "Toàn bộ game" last;
 * from sm up the chips that do not fit are clipped whole (the row is one chip
 * tall) and "Toàn bộ game" stays pinned at the end, one tap away.
 * "Thời trang & trang điểm" is left off the home row (still under Toàn bộ game).
 */

import Link from '@/src/components/locale-link';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { eduPath } from '@/src/data/education';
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
};

/** Categories the home row leaves out (owner 17/12/2026); /play still lists them. */
const OFF_HOME: ReadonlySet<PlayComboCategoryId> = new Set<PlayComboCategoryId>(['girls']);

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
    const allGames = (
        <Link href="/play" className={`${CHIP} border-color_accent bg-color_sec text-color_accent hover:bg-color_hover`}>
            {t('home.allGames')}
            <span aria-hidden="true">›</span>
        </Link>
    );
    return (
        <nav aria-label={t('home.categoryNav')} className="-mx-4 mb-4 flex items-start gap-2 sm:mx-0 sm:mb-6">
            <ul ref={strip} className="flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide sm:h-11 sm:flex-wrap sm:overflow-hidden sm:p-0">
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
                {/* Owner 23/12/2026: right after the season, before "Giải đố". */}
                <li>
                    <Link href={eduPath()} className={`${CHIP} border-border_detail bg-color_sec text-color_text hover:bg-color_hover`}>
                        <span aria-hidden="true">🎓</span>
                        {t('edu.chip')}
                    </Link>
                </li>
                {categories.filter((id) => !OFF_HOME.has(id)).map((id) => (
                    <li key={id}>
                        <Link href={`/games?category=${id}`} className={`${CHIP} border-border_detail bg-color_sec text-color_text hover:bg-color_hover`}>
                            {ICONS[id] ? <span aria-hidden="true">{ICONS[id]}</span> : null}
                            {categoryLabel(id, t)}
                        </Link>
                    </li>
                ))}
                <li className="sm:hidden">{allGames}</li>
            </ul>
            <div className="hidden shrink-0 sm:block">{allGames}</div>
        </nav>
    );
}
