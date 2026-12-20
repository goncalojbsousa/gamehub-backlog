/**
 * H2 · the saved Earth's shape and limits (src/lib/planet/workshop.ts checks it on the server).
 * No zod: the workshop page (/friends/[id]/planet) and its panels import this.
 */

import type { WorkshopTimeMode, WorkshopToolId } from './unlocks';

export const WORLD_VERSION = 1;
/** The group's planet: always the Earth of the terrarium (theme "earth"). */
export const EARTH_THEME = 'earth';
/** Tool taps kept per world; the page stops placing at this point and says so. */
export const MAX_ACTIONS = 800;
/** Largest JSON body the API accepts (bytes). */
export const MAX_WORLD_BYTES = 64 * 1024;
export const NAME_MAX = 40;

export type Vec3 = [number, number, number];
export type SavedAction = { t: WorkshopToolId; d: Vec3 } | { t: 'grow' };

export interface SavedWorld {
    v: typeof WORLD_VERSION;
    /** "" = the Earth's own name. */
    name: string;
    theme: typeof EARTH_THEME;
    time: WorkshopTimeMode;
    actions: SavedAction[];
    /** Highest share of stage 1 the group ever reached (0..100). Written by the server only. */
    peak: number;
}

export function emptyWorld(): SavedWorld {
    return { v: WORLD_VERSION, name: '', theme: EARTH_THEME, time: 'auto', actions: [], peak: 0 };
}

/** One line, no control characters, at most `max` characters. */
export function cleanName(raw: string, max = NAME_MAX): string {
    return raw
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max);
}
