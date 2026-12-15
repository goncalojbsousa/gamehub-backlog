import { getPlayComboGame } from '@/src/data/playcombo-games';
import { PLAYCOMBO_ID_PATTERN } from '@/src/lib/gameTarget';

/**
 * Server half of `gameTarget.ts`: checking an arcade id needs the whole
 * catalogue (2,000+ games), which client components must not bundle.
 */

/**
 * True only for an id that exists in the shipped catalogue. This is the gate
 * that keeps arbitrary strings out of the database: without it, a client could
 * write a status row for a game the site cannot render.
 */
export function isPlayComboId(value: unknown): value is string {
    return typeof value === 'string' && PLAYCOMBO_ID_PATTERN.test(value) && Boolean(getPlayComboGame(value));
}
