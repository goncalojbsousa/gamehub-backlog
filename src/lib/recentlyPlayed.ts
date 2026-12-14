import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboGame } from '@/src/data/playcombo';

/**
 * "Recently played" for the arcade, kept in the browser and nowhere else.
 *
 * The reference catalogue (github.com/khanhlegood2/giochi-playcombo) does this
 * with `localStorage['recenti_playcombo_<category>']`: it stores whole game
 * objects and renders them back on the catalogue page. Two things are
 * deliberately different here:
 *
 *  - **Only ids are stored.** A stored copy of a game's title and image would
 *    survive a catalogue change and start lying - a renamed game, a dead image
 *    URL, a game pulled from the source. Ids are resolved against the catalogue
 *    on every read, so the shelf can only ever show games that still exist.
 *  - **One shelf, not one per category.** The visitor is browsing the arcade,
 *    not a category; splitting the list by category would hide the three games
 *    they just played because they moved from Puzzle to Mahjong.
 *
 * It is a local UI convenience, never a record: this list is not the backlog and
 * is not sent anywhere. A signed-in visitor who wants a record uses the status
 * controls, which do persist. Clearing browser data clears this, as expected.
 *
 * Storage failures (Safari private mode, blocked cookies, quota) are swallowed on
 * purpose: a missing shelf is a smaller problem than a broken page.
 */

/** Newest first, capped like the reference (20) so the shelf stays a shelf. */
const MAX_RECENT = 20;

/** Bumped only if the stored shape ever changes, so old entries can be ignored. */
const STORAGE_KEY = 'game9k.recentlyPlayed.v1';

/** A malformed or absent entry is just an empty shelf. */
export function readRecentlyPlayed(): string[] {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((id): id is string => typeof id === 'string').slice(0, MAX_RECENT);
    } catch {
        return [];
    }
}

/**
 * Move a game to the front of the shelf.
 *
 * Re-playing an old game reorders rather than duplicates - the reference filters
 * before unshifting for the same reason.
 */
export function rememberPlayed(gameId: string): void {
    if (!gameId) return;
    try {
        const next = [gameId, ...readRecentlyPlayed().filter((id) => id !== gameId)].slice(0, MAX_RECENT);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        // Storage unavailable - the shelf simply stays empty for this visitor.
    }
}

/**
 * Resolve stored ids to catalogue games, newest first.
 *
 * An id the catalogue no longer knows is dropped rather than rendered as a
 * placeholder card, and because resolution happens on read, a game removed from
 * the source disappears from the shelf without any cleanup elsewhere.
 */
export function recentlyPlayedGames(ids: string[]): PlayComboGame[] {
    const byId = new Map(playComboGames.map((game) => [game.id, game]));
    return ids
        .map((id) => byId.get(id))
        .filter((game): game is PlayComboGame => Boolean(game));
}
