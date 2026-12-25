/** Device keys (IndexedDB `meta`), per player. Apart from station.ts, so the check on the home page brings no catalogue. */
/** The level last celebrated on this device. */
export const levelKey = (playerId: string) => `chipLevel:${playerId}`;
/** The starter kit was put away. */
export const kitKey = (playerId: string) => `chipKit:${playerId}`;
/** Chip's torch was mended (the lamp card); it never breaks again. */
export const lampKey = (playerId: string) => `chipLamp:${playerId}`;
