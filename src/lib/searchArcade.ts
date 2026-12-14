import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboGame, PlayComboCategoryId } from '@/src/data/playcombo';

/**
 * Search over the instant-play arcade, shaped to sit alongside IGDB results.
 *
 * This is its own module, not a function inside `playcombo-games.ts`, for one
 * reason that matters at runtime: that file is reachable from `'use server'`
 * services, so anything imported through it would be a server action - and the
 * navbar dropdown, which is a client component, could not call it. Search has to
 * run on both sides: instantly on the client for the arcade (the catalogue is
 * already in the bundle), and on the server for `/search`, where it prevents the
 * first paint from waiting for IGDB.
 *
 * No start-up cost, no network: the arcade is a static module, so the shelf can
 * be shown before IGDB answers - which is the point of searching it first.
 */

/**
 * How many arcade hits the navbar dropdown shows before "see all".
 *
 * Was 3, which is why a search for "candy" looked smaller in the combobox than
 * on /play: the arcade holds more matches than that, and the dropdown was
 * truncating a result set it had already computed. The list is capped by height
 * now (it scrolls), so a wider window costs nothing - what it must not do is
 * disagree with the page it links to.
 */
export const NAVBAR_ARCADE_LIMIT = 6;

/** How many arcade hits the full search page shows above its IGDB grid. */
export const PAGE_ARCADE_LIMIT = 24;

/**
 * Display order of a hit, not a relevance score: same rule as the reference
 * catalogue's search, where a game whose *title* matches is what the visitor is
 * looking for and a description match is a bonus.
 */
const RANK = { titleStart: 0, titleWord: 1, title: 2, description: 3 } as const;

/** Lower-cases and strips diacritics so "bài" matches "bai". */
const fold = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

export interface ArcadeSearchHit {
    game: PlayComboGame;
    rank: number;
}

export function searchArcadeGames(query: string, limit = PAGE_ARCADE_LIMIT): PlayComboGame[] {
    const needle = fold(query.trim());
    if (needle.length < 2) return [];

    const hits: ArcadeSearchHit[] = [];
    for (const game of playComboGames) {
        const title = fold(game.title);
        let rank: number;
        if (title.startsWith(needle)) rank = RANK.titleStart;
        else if (title.includes(` ${needle}`)) rank = RANK.titleWord;
        else if (title.includes(needle)) rank = RANK.title;
        else if (fold(game.description).includes(needle)) rank = RANK.description;
        else continue;
        hits.push({ game, rank });
    }

    // Stable within a rank: the catalogue order is alphabetical per category, so
    // equal-rank hits stay in a predictable order instead of shuffling per call.
    hits.sort((a, b) => a.rank - b.rank);
    return hits.slice(0, limit).map((hit) => hit.game);
}

/**
 * Arcade hits grouped by category, in the catalogue's editorial category order.
 * Empty groups are dropped, so a caller never renders a heading with no cards.
 */
export function groupArcadeByCategory(
    games: PlayComboGame[]
): Array<{ category: PlayComboCategoryId; games: PlayComboGame[] }> {
    const order: PlayComboCategoryId[] = ['puzzle', 'arcade', 'match3', 'mahjong', 'cards', 'quiz', '2048', 'adventure', 'platform', 'shooter', 'racing', 'sports', 'stickman', 'girls'];
    const groups = new Map<PlayComboCategoryId, PlayComboGame[]>();
    for (const game of games) {
        const bucket = groups.get(game.category) ?? [];
        bucket.push(game);
        groups.set(game.category, bucket);
    }
    return order
        .filter((category) => groups.has(category))
        .map((category) => ({ category, games: groups.get(category) ?? [] }));
}

/** Standalone probe: is there anything at all in the arcade for this term? */
export function arcadeHitCount(query: string): number {
    return searchArcadeGames(query, Number.MAX_SAFE_INTEGER).length;
}
