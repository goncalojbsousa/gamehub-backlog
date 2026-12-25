/**
 * The number of games on the shelves as /about and /parents print it ("over N").
 * The count itself comes from `playableGames()` (src/lib/catalog/studio.ts), the list
 * /play shows; without a database that is the selection in the repo.
 * Nothing is imported here: browser code reads it too.
 */

/** The largest multiple of ten strictly below `count`, so "over N" is always true (340 games: over 330). */
export const overFigure = (count: number): number => Math.max(0, Math.floor((count - 1) / 10) * 10);

/** A figure in the page's language, always in 0-9 digits like the other numbers in our texts. */
export const figure = (n: number, locale: string): string => n.toLocaleString(`${locale}-u-nu-latn`);
