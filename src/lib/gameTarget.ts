import { getPlayComboGame } from '@/src/data/playcombo-games';

/**
 * The one thing every tracking/review call needs to know: which catalogue the
 * game belongs to, and its id *within* that catalogue.
 *
 * The two sources do not share an id space - IGDB ids are numbers, arcade ids
 * are slugs - so a bare number would be ambiguous. Passing a tagged target makes
 * the source explicit at every call site instead of inferring it from the shape
 * of the id, which is exactly the kind of guess that would let a review land on
 * the wrong game.
 */
export type GameTarget =
    | { source: 'IGDB'; gameId: number }
    | { source: 'PLAYCOMBO'; playComboId: string };

/** Arcade ids come from the static catalogue, so they are slugs, not free text. */
const PLAYCOMBO_ID_PATTERN = /^[a-z0-9]{4,64}$/;

/**
 * True only for an id that exists in the shipped catalogue. This is the gate
 * that keeps arbitrary strings out of the database: without it, a client could
 * write a status row for a game the site cannot render.
 */
export function isPlayComboId(value: unknown): value is string {
    return (
        typeof value === 'string' &&
        PLAYCOMBO_ID_PATTERN.test(value) &&
        Boolean(getPlayComboGame(value))
    );
}

/** Reads a target out of query params or a JSON body. Returns null when absent. */
export function targetFrom(input: {
    gameId?: unknown;
    playComboId?: unknown;
}): GameTarget | null {
    const { gameId, playComboId } = input;

    /**
     * A slug that looks like a slug but is not in the catalogue is not "absent",
     * it is wrong - and it is still a PLAYCOMBO target. Returning null here used
     * to make the caller fall through to `gameId` and quietly answer a question
     * about a *different* game, so the tag is preserved and let the caller reject
     * it with `isPlayComboId`.
     */
    if (playComboId !== undefined && playComboId !== null && playComboId !== '') {
        if (typeof playComboId !== 'string') return null;
        if (!PLAYCOMBO_ID_PATTERN.test(playComboId)) return null;
        return { source: 'PLAYCOMBO', playComboId };
    }

    if (gameId !== undefined && gameId !== null && gameId !== '') {
        const parsed = typeof gameId === 'number' ? gameId : Number(gameId);
        if (!Number.isInteger(parsed) || parsed <= 0) return null;
        return { source: 'IGDB', gameId: parsed };
    }

    return null;
}

/**
 * The Prisma `where` fragment for one target. Both catalogues share the tables,
 * so this is the only place the discriminator is turned into a filter.
 */
export function targetWhere(target: GameTarget) {
    return target.source === 'IGDB'
        ? { source: 'IGDB' as const, gameId: target.gameId, playComboId: null }
        : { source: 'PLAYCOMBO' as const, gameId: null, playComboId: target.playComboId };
}

/** The columns to write when creating a status or review row. */
export function targetData(target: GameTarget) {
    return targetWhere(target);
}

/**
 * Stable string key for a target, used by the client-side status cache and by
 * response maps: `igdb:1234` / `play:epicduck`.
 */
export function targetKey(target: GameTarget): string {
    return target.source === 'IGDB'
        ? `igdb:${target.gameId}`
        : `play:${target.playComboId}`;
}

/** Same key from loose values, for map lookups in components. */
export function targetKeyOf(gameId: number | null | undefined, playComboId?: string | null): string {
    if (playComboId) return `play:${playComboId}`;
    return `igdb:${gameId ?? ''}`;
}

/** Serialises a target for URLs, keeping the parameter names the APIs read. */
export function targetQuery(target: GameTarget): string {
    return target.source === 'IGDB'
        ? `gameId=${target.gameId}`
        : `playComboId=${encodeURIComponent(target.playComboId)}`;
}

/** Parses a target out of a URLSearchParams-like object. */
export function targetFromSearchParams(params: {
    get(name: string): string | null;
}): GameTarget | null {
    return targetFrom({
        gameId: params.get('gameId'),
        playComboId: params.get('playComboId'),
    });
}

/** Where this target's page lives. Arcade games keep their own route. */
export function targetHref(target: GameTarget): string {
    return target.source === 'IGDB'
        ? `/game/${target.gameId}`
        : `/play/${target.playComboId}`;
}
