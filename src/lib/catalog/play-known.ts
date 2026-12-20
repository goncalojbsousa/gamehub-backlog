/**
 * Soft-404 fix (19/12/2026). Every page streams behind the root loading screen,
 * so by the time `/play/[id]` calls notFound() the 200 status is already sent.
 * The middleware asks this first and answers a real 404 for an address no game
 * can have. Edge-safe: no server code, only the id list written by
 * tools/catalog/write-play-ids.mjs.
 */
import { idsFromPlayParam, isStudioSlug } from './shared';

/**
 * False only when no candidate id behind the segment is a catalogue id, an own
 * game's address or a studio slug (studio games live in the database; the page
 * itself decides those). A malformed segment counts as unknown.
 */
/**
 * Routes that sit beside `/play/[id]` (src/app/[lang]/play/<name>/route.ts): never a game, never a 404.
 * Without this the soft-404 answered 404 to /play/random, the 🎲 button under every game.
 */
export const PLAY_STATIC_ROUTES: ReadonlySet<string> = new Set(['random']);

export function playParamKnown(segment: string, known: ReadonlySet<string>): boolean {
    if (PLAY_STATIC_ROUTES.has(segment)) return true;
    let param: string;
    try {
        param = decodeURIComponent(segment);
    } catch {
        return false;
    }
    return idsFromPlayParam(param).some((id) => known.has(id) || isStudioSlug(id));
}
