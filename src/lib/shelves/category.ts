/**
 * A5 · Order of a category door (`/games?category=…`).
 *  - `q` (default): Q descending; without Q, the panel score P; then the order
 *    given, which is the selection's (best first). HTMLGames games (their own
 *    ad-blocker wall) come after all the others.
 *  - `new`: the games added last come first.
 *  - `popular`: rounds played this week across Game9K.
 */
import { isAdWalledGame } from '@/src/data/playcombo';

export type CategorySort = 'q' | 'new' | 'popular';
export const CATEGORY_SORTS: readonly CategorySort[] = ['q', 'new', 'popular'];

export function parseSort(value: string | undefined): CategorySort {
    return CATEGORY_SORTS.includes(value as CategorySort) ? (value as CategorySort) : 'q';
}

export interface CategorySignals {
    q: Record<string, number>;
    panel: Record<string, number>;
    rounds: Record<string, number>;
    hidden: string[];
}

export function sortCategory<G extends { id: string; url?: string }>(
    games: G[],
    sort: CategorySort,
    s: CategorySignals,
    /** Higher for a game added later; without it the order given stands for newest first. */
    added?: (id: string) => number
): G[] {
    const index = new Map(games.map((g, i) => [g.id, i]));
    const given = (a: G, b: G) => index.get(a.id)! - index.get(b.id)!;
    const hidden = new Set(s.hidden);
    const list = games.filter((g) => !hidden.has(g.id));
    if (sort === 'new') return list.sort((a, b) => (added ? added(b.id) - added(a.id) : 0) || given(a, b));
    if (sort === 'popular') return list.sort((a, b) => (s.rounds[b.id] ?? 0) - (s.rounds[a.id] ?? 0) || given(a, b));
    // Tiers: games with Q, then with P only, then neither.
    const key = (g: G): [number, number] =>
        s.q[g.id] !== undefined ? [2, s.q[g.id]] : s.panel[g.id] !== undefined ? [1, s.panel[g.id]] : [0, 0];
    // The default order puts ad-walled games (HTMLGames) after all the others; "new" and "popular" are the player's own choice.
    const walled = (g: G) => Number(isAdWalledGame(g));
    return list.sort((a, b) => {
        const [ta, va] = key(a);
        const [tb, vb] = key(b);
        return walled(a) - walled(b) || tb - ta || vb - va || given(a, b);
    });
}
