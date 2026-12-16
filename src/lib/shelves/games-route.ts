/**
 * `/games?…` is served from the cached route `/games/v/<list>/<sort>/<page>`
 * (see GAMES_REWRITES in next.config.mjs); this gives back the public address.
 */

/** The public address of a listing page, as players and crawlers see it. */
export function gamesHref(heading: { shelf: string } | { category: string }, sort: string, page: number): string {
    const list = 'shelf' in heading ? `shelf=${heading.shelf}` : `category=${heading.category}`;
    return `/games?${list}${sort !== 'q' ? `&sort=${sort}` : ''}${page > 1 ? `&page=${page}` : ''}`;
}
