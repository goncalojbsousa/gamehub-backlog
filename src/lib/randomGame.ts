import type { PlayComboGame } from '@/src/data/playcombo';
import { minAge, PROMOTED_AGE } from '@/src/data/age-ratings';

const PROMOTED = Number.parseInt(PROMOTED_AGE, 10);

/**
 * "Game ngẫu nhiên" (the footer's dice, like CrazyGames' Random game): one game from the
 * curated, playable catalogue. Only games Game9K would put forward by itself (12+ at most,
 * the home page's rule: the visitor's age is unknown here), never the game being played.
 * `rand` is injectable so tests are deterministic.
 */
export function pickRandomGame(
    games: readonly PlayComboGame[],
    ratings: Record<string, string>,
    exclude: string | null = null,
    rand: () => number = Math.random,
): PlayComboGame | null {
    const pool = games.filter((g) => g.id !== exclude && minAge(g, ratings[g.id]) <= PROMOTED);
    if (pool.length === 0) return null;
    return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}
