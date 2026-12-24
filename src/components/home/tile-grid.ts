/**
 * The columns of the game tiles (`GameTile`) on the home page and /play, on the site's five breakpoints
 * (skill game9k-screen-space), and which tiles a two-row laptop grid shows, and how large.
 * Pure. Test: tests/player/tile-grid.test.ts.
 */

export const TILE_COLUMNS = {
    /** A row that scrolls: whole tiles and a slice of the next one, so it is clear there is more. 8px gaps. */
    rail: 'auto-cols-[calc((100%-1.5rem)/3.2)] sm:auto-cols-[calc((100%-2.5rem)/5.3)] lg:auto-cols-[calc((100%-3rem)/6.3)] xl:auto-cols-[calc((100%-4rem)/8.3)] 2xl:auto-cols-[calc((100%-4.5rem)/9.3)]',
    grid: 'lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-9',
} as const;

/** Hides a rail's ‹/› (keeping their room) on the screens where all its `n` games fit (`tablet`: its columns there, half as many in two rows): a button that does nothing is worse than none. */
export const idleArrows = (n: number, tablet = n): string =>
    [tablet <= 5 ? 'sm:max-lg:invisible' : '', n <= 6 ? 'lg:max-xl:invisible' : '', n <= 8 ? 'xl:max-2xl:invisible' : '', n <= 9 ? '2xl:invisible' : ''].filter(Boolean).join(' ');

/** How many of `n` games a grid `cols` wide shows, and how many of those, at the start, are two by two. */
export function tileRows(n: number, cols: number): { show: number; big: number } {
    // Two full rows with b big tiles hold 2·cols − 3·b games: one big tile when there are enough games, else two.
    for (const big of [1, 2]) if (n >= 2 * cols - 3 * big) return { show: 2 * cols - 3 * big, big };
    // Too few for two full rows: one row, never a half-empty second one (owner 17/12/2026).
    return { show: Math.min(n, cols), big: 0 };
}

/** Tailwind needs whole class names in the source. */
const AT = [
    { cols: 6, hide: 'lg:max-xl:hidden', span: 'lg:max-xl:col-span-2 lg:max-xl:row-span-2', shape: 'lg:max-xl:aspect-auto' },
    { cols: 8, hide: 'xl:max-2xl:hidden', span: 'xl:max-2xl:col-span-2 xl:max-2xl:row-span-2', shape: 'xl:max-2xl:aspect-auto' },
    { cols: 9, hide: '2xl:hidden', span: '2xl:col-span-2 2xl:row-span-2', shape: '2xl:aspect-auto' },
] as const;

/** Classes for the cells of a laptop grid of `n` games; nothing below lg, where the games are a rail. */
export function tileGrid(n: number) {
    const at = AT.map((a) => ({ ...a, ...tileRows(n, a.cols) }));
    return {
        cell: (i: number) => at.map((a) => (i >= a.show ? a.hide : i < a.big ? a.span : '')).filter(Boolean).join(' '),
        /** A tile over two rows takes their height, not its own 8:5. */
        shape: (i: number) => at.map((a) => (i < a.big ? a.shape : '')).filter(Boolean).join(' '),
        large: (i: number) => at.some((a) => i < a.big),
    };
}
