/**
 * Pagination math for the category listing (`/games?category=…&page=…`).
 *
 * Kept pure and separate from the page so the edge cases the UI must not
 * get wrong — page 0, a page past the end, a category with one page —
 * are unit-testable without rendering.
 */

export interface PageSlice<T> {
    items: T[];
    /** 1-based, always inside [1, totalPages]. */
    page: number;
    totalPages: number;
    total: number;
}

export function paginate<T>(items: readonly T[], rawPage: number, perPage: number): PageSlice<T> {
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    // NaN → 1; 0/negative → 1; past the end → last page (a stale bookmark
    // lands on real content instead of an empty grid).
    const page = Number.isFinite(rawPage) ? Math.min(Math.max(1, Math.floor(rawPage)), totalPages) : 1;
    const start = (page - 1) * perPage;
    return { items: items.slice(start, start + perPage), page, totalPages, total };
}
