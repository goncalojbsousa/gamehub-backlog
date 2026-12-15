/**
 * A5 · Order of a category door (`/games?category=…`).
 *  - `q` (default): Q descending; without Q, the panel score P; then the name.
 *  - `new`: newest in the catalogue first (provider order).
 *  - `popular`: rounds played this week across Game9K.
 */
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

export function sortCategory<G extends { id: string; title: string }>(games: G[], sort: CategorySort, s: CategorySignals): G[] {
    const index = new Map(games.map((g, i) => [g.id, i]));
    const byName = (a: G, b: G) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true });
    const hidden = new Set(s.hidden);
    const list = games.filter((g) => !hidden.has(g.id));
    if (sort === 'new') return list.sort((a, b) => index.get(a.id)! - index.get(b.id)!);
    if (sort === 'popular') return list.sort((a, b) => (s.rounds[b.id] ?? 0) - (s.rounds[a.id] ?? 0) || byName(a, b));
    // Tiers: games with Q, then with P only, then neither (by name).
    const key = (g: G): [number, number] =>
        s.q[g.id] !== undefined ? [2, s.q[g.id]] : s.panel[g.id] !== undefined ? [1, s.panel[g.id]] : [0, 0];
    return list.sort((a, b) => {
        const [ta, va] = key(a);
        const [tb, vb] = key(b);
        return tb - ta || vb - va || byName(a, b);
    });
}
