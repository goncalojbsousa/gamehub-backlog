/** Rule A2's list on its own: browser code reads it too, so nothing is imported here. */

/**
 * Pure dice games stay in the catalogue but off the home page (owner,
 * 18/12/2026, rule A2): no betting in them, yet winning is mostly luck. A studio
 * game goes in by its catalogue id too (`st-…`, the end of its /play address).
 */
export const HOME_EXCLUDED: ReadonlySet<string> = new Set([
    'ludo-legend', // Ludo: the die says how far a piece goes
    'ludo-maximus', // Ludo, another maker
    'snakes-and-ladders', // the die alone decides, no choice at all
    'senet', // Egyptian race game: pieces move by the number thrown
    'empire-estate-pro', // Monopoly-like: the dice choose the land you stop on
    'stick-roll-arena', // the number rolled is the size of your army
]);

/** The games of a list that the home page may offer. Every home row goes through this or HOME_EXCLUDED. */
export const onHome = <T extends { id: string }>(games: readonly T[]): T[] => games.filter((g) => !HOME_EXCLUDED.has(g.id));
