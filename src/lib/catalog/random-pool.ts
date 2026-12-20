import type { PlayComboGame } from '@/src/data/playcombo';
import { minAge, PROMOTED_AGE } from '@/src/data/age-ratings';

/**
 * The games "Chơi ngẫu nhiên" may land on (`/play/random`) and the covers the
 * Chip launch card shows (`/api/random-picks`): one rule, one place.
 *
 *  - only games promoted to everyone (≤ 12+, the floor in data/age-ratings.ts
 *    or an admin's higher rating);
 *  - never a hidden game (GameCuration HIDDEN/REMOVED, link check);
 *  - never the game the player came from (`not`);
 *  - one category when asked.
 *
 * Pure (no database): the loader in random-source.ts feeds it, tests call it
 * with fixtures. More rules (for example an age filter on one game source for
 * players under 18) go in `keep`, so both callers get them at once.
 */
export interface RandomPoolInput {
    games: readonly PlayComboGame[];
    hidden: Iterable<string>;
    ratings: Readonly<Record<string, string>>;
    category?: string | null;
    not?: string | null;
    /** Extra rule every game must pass, e.g. an age rule for one source. */
    keep?: (game: PlayComboGame) => boolean;
}

export function randomPool({ games, hidden, ratings, category, not, keep }: RandomPoolInput): PlayComboGame[] {
    const cap = parseInt(PROMOTED_AGE, 10);
    const blocked = new Set(hidden);
    return games.filter(
        (g) =>
            g.id !== not &&
            !blocked.has(g.id) &&
            minAge(g, ratings[g.id]) <= cap &&
            (!category || g.category === category) &&
            (!keep || keep(g)),
    );
}

/**
 * `count` different games from the pool, each pool order equally likely
 * (partial Fisher-Yates). `rand` is injectable for tests.
 */
export function pickSome<T>(pool: readonly T[], count: number, rand: () => number = Math.random): T[] {
    const copy = pool.slice();
    const n = Math.max(0, Math.min(count, copy.length));
    for (let i = 0; i < n; i += 1) {
        const j = i + Math.floor(rand() * (copy.length - i));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, n);
}
