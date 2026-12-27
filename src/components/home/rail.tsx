'use client';

/**
 * The frame of a row of games: title, ‹/› buttons (hidden on phones, where the row is swiped), and the
 * order of its games once it has been seen. `GameRail` fills it with tiles (home, /play), `CaptionRail`
 * with captioned cards (/family, /search); apart, so a page loads only the kind it shows.
 *
 * `pagerBelow` (owner 17/12/2026, "Chơi tiếp"): always one row, on every
 * screen, with ‹/› under the row, shown only when the row holds more games than
 * fit across.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { PlayComboGame } from '@/src/data/playcombo';

export interface RailProps {
    id: string;
    title: string;
    subtitle?: string;
    href?: string;
    games: PlayComboGame[];
    onOpen?: (game: PlayComboGame, position: number) => void;
    /** Number the cards: the order of this rail means something. */
    ranked?: boolean;
    /** Today (YYYY-MM-DD): tiles of games that arrived lately say "Mới". */
    newOn?: string;
    /** `dark`: the rail sits on a dark, coloured panel (the season row). */
    tone?: 'default' | 'dark';
    /** S12: a two-row grid from lg up instead of a rail (home shelves); a ranked rail keeps its row. */
    gridOnLaptop?: boolean;
    /** One row everywhere, ‹/› below it when the games do not all fit. */
    pagerBelow?: boolean;
    /** Phones: the row runs to the screen edge (the parent has the page's 1rem gutter and no padding). */
    bleed?: boolean;
    /** Doc 80: `games` is in the order for a light device (known only once the page runs). */
    byDevice?: boolean;
    /** Between the title and the games: the chips of "Game giáo dục". */
    children?: ReactNode;
}

/** Is this rail a grid from lg up? */
export const isGrid = ({ gridOnLaptop, ranked, pagerBelow }: Pick<RailProps, 'gridOnLaptop' | 'ranked' | 'pagerBelow'>) => Boolean(gridOnLaptop && !ranked && !pagerBelow);

export function Rail({
    id,
    title,
    subtitle,
    href,
    games,
    ranked = false,
    tone = 'default',
    gridOnLaptop = false,
    pagerBelow = false,
    bleed = false,
    byDevice = false,
    children,
    heights,
    arrows,
    list,
}: Omit<RailProps, 'onOpen'> & {
    /** Reserved heights (`contain-intrinsic-size`) while the browser skips a rail far below the screen. */
    heights: string;
    /** Extra classes for ‹/› above the row, from how many games it shows. */
    arrows?: (count: number) => string;
    /** The `<ol>` of games; `row` holds the classes that make it scroll sideways. */
    list: (shown: PlayComboGame[], ref: RefObject<HTMLOListElement | null>, row: string) => ReactNode;
}) {
    const { t } = useLanguage();
    const railRef = useRef<HTMLOListElement>(null);
    const sectionRef = useRef<HTMLElement>(null);
    // K-1 (CLS 0.25 on laptops): taste may re-order a rail after mount. Once a
    // rail has been near the screen (or painted by content-visibility, which
    // starts about half a screen away), its order is kept: a card that jumps a
    // cell while the player looks is a layout shift. Rails further down still
    // take the new order before they are ever shown.
    const seen = useRef(false);
    const [shown, setShown] = useState(games);
    useLayoutEffect(() => {
        const section = sectionRef.current;
        if (!section) return;
        const near = (rect: DOMRect) => rect.bottom > -window.innerHeight && rect.top < window.innerHeight * 2;
        if (near(section.getBoundingClientRect())) seen.current = true;
        if (seen.current || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    seen.current = true;
                    observer.disconnect();
                }
            },
            { rootMargin: '100% 0px' },
        );
        observer.observe(section);
        return () => observer.disconnect();
    }, []);
    // Doc 80: the order for a light device arrives right after the page wakes up. It is taken once,
    // even by a rail near the screen, but only while the rail is still below it: nobody sees a card move.
    const ordered = useRef(byDevice);
    useEffect(() => {
        if (byDevice && !ordered.current) {
            ordered.current = true;
            if ((sectionRef.current?.getBoundingClientRect().top ?? 0) >= window.innerHeight) return setShown(games);
        }
        // Games added after the shown ones (Chơi tiếp filling in) are fine: nothing moves.
        const appended = (current: PlayComboGame[]) => current.every((g, i) => games[i]?.id === g.id);
        setShown((current) => (current === games || (seen.current && current.length > 0 && !appended(current)) ? current : games));
    }, [games, byDevice]);
    // A rail re-ordered before it was shown starts at its first card.
    useEffect(() => {
        railRef.current?.scrollTo({ left: 0 });
    }, [shown]);
    // pagerBelow: are there more games than fit across, and where is the row?
    const [overflow, setOverflow] = useState(false);
    const [edge, setEdge] = useState<{ start: boolean; end: boolean }>({ start: true, end: false });
    useEffect(() => {
        const rail = railRef.current;
        if (!pagerBelow || !rail) return;
        const measure = () => {
            const max = rail.scrollWidth - rail.clientWidth;
            setOverflow(max > 1);
            const at = Math.abs(rail.scrollLeft);
            setEdge({ start: at <= 1, end: at >= max - 1 });
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(rail);
        rail.addEventListener('scroll', measure, { passive: true });
        return () => {
            observer.disconnect();
            rail.removeEventListener('scroll', measure);
        };
    }, [pagerBelow, shown]);
    if (!shown.length) return null;

    const scrollBy = (direction: -1 | 1) => {
        const rail = railRef.current;
        if (!rail) return;
        rail.scrollBy({ left: direction * Math.max(200, rail.clientWidth * 0.8), behavior: 'smooth' });
    };
    const grid = isGrid({ gridOnLaptop, ranked, pagerBelow });
    const arrow =
        'flex h-11 w-11 items-center justify-center rounded-full border border-border_detail bg-color_sec text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    return (
        // Rails below the first screen are skipped by the browser until they come near the
        // view (content-visibility): the home page has about 2,800 elements and phones spent
        // seconds laying out rows nobody had scrolled to. `auto` keeps the real height once seen;
        // until then the reserved height is close to the real one (K-1: a 300px guess for a
        // 500px two-row grid pushed the page down when a fast scroll reached it). Measured
        // in game-rail.tsx and caption-rail.tsx.
        <section
            ref={sectionRef}
            aria-labelledby={`rail-${id}`}
            className={`mb-5 last:mb-0 sm:mb-6 [content-visibility:auto] ${heights}`}
        >
            {/* Owner 20/12/2026: name, count and ‹/› share one line, to give the games the room. */}
            <div className="mb-2 flex items-center justify-between gap-3 sm:mb-3">
                <div className="flex min-w-0 items-baseline gap-2">
                    <h2 id={`rail-${id}`} className={`shrink-0 text-lg font-bold sm:text-xl ${tone === 'dark' ? 'text-white' : 'text-color_text'}`}>
                        {href ? (
                            <Link href={href} className={`inline-flex min-h-11 items-center underline-offset-4 hover:underline ${tone === 'dark' ? 'hover:text-amber-200' : 'hover:text-color_accent'}`}>
                                {title}
                                <span aria-hidden="true" className={`ml-1.5 ${tone === 'dark' ? 'text-amber-200' : 'text-color_accent'}`}>›</span>
                            </Link>
                        ) : (
                            title
                        )}
                    </h2>
                    {subtitle ? (
                        <p title={subtitle} className={`min-w-0 truncate text-sm ${tone === 'dark' ? 'text-zinc-200' : 'text-color_text_sec'}`}>
                            {subtitle}
                        </p>
                    ) : null}
                </div>
                <div className={`hidden shrink-0 items-center gap-2 ${pagerBelow ? '' : 'sm:flex'} ${grid ? 'lg:hidden' : ''} ${arrows?.(shown.length) ?? ''}`}>
                    <button type="button" onClick={() => scrollBy(-1)} aria-label={t('play.scrollPrev')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">‹</span>
                    </button>
                    <button type="button" onClick={() => scrollBy(1)} aria-label={t('play.scrollNext')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">›</span>
                    </button>
                </div>
            </div>
            {children}
            {list(shown, railRef, `overflow-x-auto scrollbar-hide ${bleed ? 'max-sm:-mx-4 max-sm:scroll-px-4 max-sm:px-4' : ''}`)}
            {pagerBelow && overflow ? (
                <div className="mt-2 flex items-center justify-center gap-3">
                    <button type="button" onClick={() => scrollBy(-1)} disabled={edge.start} aria-label={t('play.scrollPrev')} className={`${arrow} disabled:opacity-40`}>
                        <span aria-hidden="true" className="text-lg leading-none">‹</span>
                    </button>
                    <button type="button" onClick={() => scrollBy(1)} disabled={edge.end} aria-label={t('play.scrollNext')} className={`${arrow} disabled:opacity-40`}>
                        <span aria-hidden="true" className="text-lg leading-none">›</span>
                    </button>
                </div>
            ) : null}
        </section>
    );
}
