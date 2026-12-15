import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboGame } from '@/src/data/playcombo';

/**
 * Search over the instant-play arcade, shaped to sit alongside IGDB results.
 *
 * This is its own module, not a function inside `playcombo-games.ts`, for one
 * reason that matters at runtime: that file is reachable from `'use server'`
 * services, so anything imported through it would be a server action - and the
 * navbar dropdown, which is a client component, could not call it. Search runs
 * on the server only: `/search` calls it directly, and the navbar and `/play`
 * ask `/api/arcade`. The catalogue is 2,000+ games and must not ship to clients.
 *
 * No start-up cost, no network: the arcade is a static module, so the shelf can
 * be shown before IGDB answers - which is the point of searching it first.
 */

export { NAVBAR_ARCADE_LIMIT, PAGE_ARCADE_LIMIT, groupArcadeByCategory } from '@/src/lib/arcadeGroups';
import { PAGE_ARCADE_LIMIT } from '@/src/lib/arcadeGroups';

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

/** Standalone probe: is there anything at all in the arcade for this term? */
export function arcadeHitCount(query: string): number {
    return searchArcadeGames(query, Number.MAX_SAFE_INTEGER).length;
}
