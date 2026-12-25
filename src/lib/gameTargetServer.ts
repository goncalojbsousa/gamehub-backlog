import { findGame } from '@/src/lib/catalog/studio';
import { PLAYCOMBO_ID_PATTERN } from '@/src/lib/gameTarget';

/**
 * Server half of `gameTarget.ts`: checking an arcade id needs the whole
 * catalogue (1,970+ games), which client components must not bundle.
 */

/**
 * True only for an id that exists in the catalogue (shipped or approved studio game). This is the gate
 * that keeps arbitrary strings out of the database: without it, a client could
 * write a status row for a game the site cannot render.
 */
export async function isPlayComboId(value: unknown): Promise<boolean> {
    // E2: approved studio games (CatalogGame) count too.
    return typeof value === 'string' && PLAYCOMBO_ID_PATTERN.test(value) && Boolean(await findGame(value));
}
