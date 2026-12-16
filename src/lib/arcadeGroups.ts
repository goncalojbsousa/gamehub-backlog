import type { PlayComboCategoryId } from '@/src/data/playcombo';

/**
 * Pieces of arcade search that client components need. Kept apart from
 * `searchArcade.ts` because that module imports the whole catalogue (2,000+
 * games), which must stay on the server: clients ask `/api/arcade`.
 */

/** How many arcade hits the navbar dropdown shows before "see all". */
export const NAVBAR_ARCADE_LIMIT = 6;

/** How many arcade hits the full search page shows above its IGDB grid. */
export const PAGE_ARCADE_LIMIT = 24;

/** Editorial category order shared by the arcade and search. */
export const ARCADE_CATEGORY_ORDER: PlayComboCategoryId[] = ['puzzle', 'arcade', 'match3', 'memory', 'mahjong', 'cards', 'quiz', '2048', 'adventure', 'platform', 'shooter', 'racing', 'sports', 'stickman', 'girls'];

/**
 * Arcade hits grouped by category, in the catalogue's editorial category order.
 * Empty groups are dropped, so a caller never renders a heading with no cards.
 */
export function groupArcadeByCategory<G extends { category: PlayComboCategoryId }>(games: G[]): Array<{ category: PlayComboCategoryId; games: G[] }> {
    const groups = new Map<PlayComboCategoryId, G[]>();
    for (const game of games) {
        const bucket = groups.get(game.category) ?? [];
        bucket.push(game);
        groups.set(game.category, bucket);
    }
    return ARCADE_CATEGORY_ORDER.filter((category) => groups.has(category)).map((category) => ({ category, games: groups.get(category) ?? [] }));
}
