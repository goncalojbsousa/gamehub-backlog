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

/**
 * Page numbers to show around the current one: always the first and the last,
 * `siblings` on each side, and `null` where numbers are skipped. A gap of one
 * page is shown as that page, since "…" would take the same room.
 */
export function pageWindow(page: number, totalPages: number, siblings: number): Array<number | null> {
    const wanted = new Set([1, totalPages]);
    for (let n = page - siblings; n <= page + siblings; n++) if (n >= 1 && n <= totalPages) wanted.add(n);
    const out: Array<number | null> = [];
    let last = 0;
    for (const n of [...wanted].sort((a, b) => a - b)) {
        if (n - last === 2) out.push(n - 1);
        else if (n - last > 2) out.push(null);
        out.push(n);
        last = n;
    }
    return out;
}
