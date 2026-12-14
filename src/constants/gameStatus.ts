import type { TranslationKey } from './translations';

/**
 * The four backlog states, in the exact spelling the database stores.
 *
 * These strings are a database contract: `UserGameStatus.status` holds
 * "Plan to play", with the space, and the API compares against it. They are
 * never sent to the DOM as-is - every render site goes through
 * `gameStatusLabel()`, which maps the stored value to a catalogue key.
 */
export const GAME_STATUSES = ['Played', 'Playing', 'Dropped', 'Plan to play'] as const;

export type GameStatus = (typeof GAME_STATUSES)[number];

/** Stored status value -> catalogue key. */
const STATUS_KEYS: Record<string, TranslationKey> = {
    'Played': 'status.played',
    'Playing': 'status.playing',
    'Dropped': 'status.dropped',
    'Plan to play': 'status.planToPlay',
};

/** Stored status value -> catalogue key, for callers that already know the status. */
export const gameStatusKey = (status: string | null | undefined): TranslationKey | null =>
    status ? STATUS_KEYS[status] ?? null : null;

/**
 * Translate a stored backlog status for display.
 *
 * Unknown values fall through unchanged rather than showing a blank chip, so a
 * status added to the database before the catalogue still renders something.
 */
export const gameStatusLabel = (
    status: string | null | undefined,
    t: (key: TranslationKey) => string,
): string => {
    if (!status) return '';
    const key = STATUS_KEYS[status];
    return key ? t(key) : status;
};
