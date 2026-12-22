/**
 * `/games?…` is served from the cached route `/games/v/<list>/<sort>/<page>`
 * (see GAMES_REWRITES in next.config.mjs); this gives back the public address.
 */

/**
 * The list of games with a live "Đã kiểm chứng kiến thức" label (doc 76): `/games?shelf=fact-checked`.
 * Not a home shelf: it is read from the signed checks and is empty until an expert signs one.
 */
export const FACT_CHECKED = 'fact-checked';

/** The public address of a listing page, as players and crawlers see it. */
export function gamesHref(heading: { shelf: string } | { category: string }, sort: string, page: number): string {
    const list = 'shelf' in heading ? `shelf=${heading.shelf}` : `category=${heading.category}`;
    return `/games?${list}${sort !== 'q' ? `&sort=${sort}` : ''}${page > 1 ? `&page=${page}` : ''}`;
}
