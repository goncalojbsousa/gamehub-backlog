import type { Catalogue, TranslationKey } from './vi';

/**
 * The Vietnamese strings this page has so far: each file's groups add
 * themselves when the file loads (tools/i18n/vi-split.cjs, run by
 * next.config.mjs), the server adds all of vi.ts (src/constants/translations.ts).
 * Client code reads Vietnamese from here, never from vi.ts, which would put
 * every string of every page into the bundle.
 */
export const viStrings: Partial<Catalogue> = {};

export function addViStrings(part: Partial<Catalogue>): void {
    Object.assign(viStrings, part);
}

/** Whether a key has a Vietnamese string here (labels built from data, e.g. `play.category.<id>`). */
export const hasViString = (key: string): key is TranslationKey => Object.prototype.hasOwnProperty.call(viStrings, key);
