/**
 * IGDB lists every published game, adult ones included. Game9K is open to all ages
 * (children play here too), so nothing themed Erotic or Horror reaches a page:
 * not a shelf, a list, a search result, a "similar games" row or a game page.
 *
 * A game tester found erotic titles on the home page's "Game đáng chờ" shelf and
 * under /pc/upcoming (12/2026). Every IGDB query asks for `themes.name` and its
 * answer goes through `safeGames` before anything else uses it.
 */

/** IGDB theme names that never show on Game9K. */
export const BLOCKED_THEMES: ReadonlySet<string> = new Set(['Erotic', 'Horror']);

type Themed = { themes?: { name?: string }[] | null };

/** True when IGDB marks the game with a theme Game9K does not show. */
export function isBlockedGame(game: Themed | null | undefined): boolean {
    return Boolean(game?.themes?.some((theme) => theme?.name !== undefined && BLOCKED_THEMES.has(theme.name)));
}

/** The games that may be shown, with their "similar games" filtered the same way. */
export function safeGames<T extends Themed & { similar_games?: (Themed & object)[] | null }>(games: T[]): T[] {
    return games
        .filter((game) => !isBlockedGame(game))
        .map((game) =>
            Array.isArray(game.similar_games) ? { ...game, similar_games: game.similar_games.filter((g) => !isBlockedGame(g)) } : game,
        );
}
