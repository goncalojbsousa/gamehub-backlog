/**
 * The one thing every tracking/review call needs to know: which game of the
 * catalogue (PlayCombo, own games, approved studio games) it is about.
 *
 * The tables still have a `source` column and a numeric `gameId`, from the
 * PC/console catalogue that left the product in 12/2026. Its few old rows stay
 * in the database and are never shown: every query goes through `targetWhere`
 * or `CATALOGUE_ROWS`.
 */
export type GameTarget = { source: 'PLAYCOMBO'; playComboId: string };

/** The `where` fragment for lists and counts: only rows about a game of the catalogue. */
export const CATALOGUE_ROWS = { source: 'PLAYCOMBO' } as const;

/** Arcade ids are catalogue slugs: lower-case letters, digits and hyphens. */
export const PLAYCOMBO_ID_PATTERN = /^[a-z0-9][a-z0-9-]{3,63}$/;

/**
 * Reads a target out of query params or a JSON body. Null when absent or not a
 * slug (an old numeric `gameId` is not read). A well-formed slug that is not in
 * the catalogue is still a target: callers reject it with `isPlayComboId`
 * (`gameTargetServer.ts`).
 */
export function targetFrom(input: { playComboId?: unknown }): GameTarget | null {
    const { playComboId } = input;
    if (typeof playComboId !== 'string' || !PLAYCOMBO_ID_PATTERN.test(playComboId)) return null;
    return { source: 'PLAYCOMBO', playComboId };
}

/** The Prisma `where` fragment for one target. */
export function targetWhere(target: GameTarget) {
    return { source: 'PLAYCOMBO' as const, gameId: null, playComboId: target.playComboId };
}

/** The columns to write when creating a status or review row. */
export function targetData(target: GameTarget) {
    return targetWhere(target);
}

/** Stable string key for a target, used by the client-side status cache and by response maps: `play:epicduck`. */
export function targetKey(target: GameTarget): string {
    return `play:${target.playComboId}`;
}

/** Serialises a target for URLs, keeping the parameter name the APIs read. */
export function targetQuery(target: GameTarget): string {
    return `playComboId=${encodeURIComponent(target.playComboId)}`;
}

/** Parses a target out of a URLSearchParams-like object. */
export function targetFromSearchParams(params: { get(name: string): string | null }): GameTarget | null {
    return targetFrom({ playComboId: params.get('playComboId') });
}
