'use client';

/**
 * One horizontal rail of PlayCombo cards with ‹/› buttons (hidden on phones,
 * where the rail is swiped). Shared by the home shelves (A1).
 *
 * S12: on laptops (lg+) a rail is a two-row grid instead, as dense as Poki's,
 * with nothing hidden behind ‹/› (tester report 17/12/2026). Opt-in (`gridOnLaptop`);
 * a ranked rail keeps its row: the big numbers need it.
 *
 * `pagerBelow` (owner 17/12/2026, "Chơi tiếp"): always one row, on every
 * screen, with ‹/› under the row, shown only when the row holds more games than
 * fit across.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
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
    pagerBelow = false,
    bleed = false,
    byDevice = false,
    children,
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
    /** One row everywhere, ‹/› below it when the games do not all fit. */
    pagerBelow?: boolean;
    /** Phones: the row runs to the screen edge (the parent has the page's 1rem gutter and no padding). */
    bleed?: boolean;
    /** Doc 80: `games` is in the order for a light device (known only once the page runs). */
    byDevice?: boolean;
    /** Between the title and the games: the chips of "Game giáo dục". */
    children?: ReactNode;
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
    const grid = gridOnLaptop && !ranked && !pagerBelow;
    /**
     * lg shows five columns, xl six: at most two rows, and only full rows (owner 17/12/2026: a
     * half-empty last row looks unbalanced). The rest is one tap away via the title link.
     */
    const fullRows = (cols: number) => {
        const n = Math.min(shown.length, cols * 2);
        return n < cols ? n : n - (n % cols);
    };
    const lgShow = fullRows(5);
    const xlShow = fullRows(6);
    const cellHide = (i: number) => {
        if (!grid) return '';
        const lg = i < lgShow;
        const xl = i < xlShow;
        if (lg && xl) return '';
        if (!lg && !xl) return 'lg:hidden';
        return lg ? 'xl:hidden' : 'lg:max-xl:hidden';
    };
    const arrow =
        'flex h-11 w-11 items-center justify-center rounded-full border border-border_detail bg-color_sec text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

    return (
        // Rails below the first screen are skipped by the browser until they come near the
        // view (content-visibility): the home page has about 2,800 elements and phones spent
        // seconds laying out rows nobody had scrolled to. `auto` keeps the real height once seen;
        // until then the reserved height is close to the real one (K-1: a 300px guess for a
        // 500px two-row grid pushed the page down when a fast scroll reached it). Measured
        // 20/12/2026: phones 255-280px, tablets 275-315px, the lg+ grid 465-550px.
        <section
            ref={sectionRef}
            aria-labelledby={`rail-${id}`}
            className={`mb-5 last:mb-0 sm:mb-8 [content-visibility:auto] [contain-intrinsic-size:auto_270px] sm:[contain-intrinsic-size:auto_300px] ${grid ? 'lg:[contain-intrinsic-size:auto_500px]' : ''}`}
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
                <div className={`hidden shrink-0 items-center gap-2 ${pagerBelow ? '' : 'sm:flex'} ${grid ? 'lg:hidden' : ''}`}>
                    <button type="button" onClick={() => scrollBy(-1)} aria-label={t('play.scrollPrev')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">‹</span>
                    </button>
                    <button type="button" onClick={() => scrollBy(1)} aria-label={t('play.scrollNext')} className={arrow}>
                        <span aria-hidden="true" className="text-lg leading-none">›</span>
                    </button>
                </div>
            </div>
            {children}
            <ol ref={railRef} className={`flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-hide sm:gap-4 ${bleed ? 'max-sm:-mx-4 max-sm:scroll-px-4 max-sm:px-4' : ''} ${grid ? 'lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0 xl:grid-cols-6' : ''}`}>
                {shown.map((game, i) => (
                    <li key={game.id} className={`relative shrink-0 snap-start ${ranked ? 'w-40 ps-7 sm:w-56 sm:ps-12' : `w-[9.5rem] sm:w-52 ${grid ? 'lg:w-auto lg:min-w-0' : ''}`} ${cellHide(i)}`} onClickCapture={() => onOpen?.(game, i)}>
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
