/**
 * The station's window (docs/nghiep-vu/78-cua-so-tram-theo-chang.md): the room stays, what is
 * outside follows the stage the player's own ship has reached.
 *
 * One scene a stage. A scene that has been open stays open: `stages done` never falls, and the
 * device also keeps the furthest stage it has shown. The player may look at any earlier scene
 * again; reaching a new stage shows the new one. Nothing to collect, count down or press "claim".
 *
 * Pure: no React, no database.
 */

import { RELEASED_UP_TO, STAGE_COUNT, STAGE_IDS, type StageId } from '../journey/stages';

/** Device key (IndexedDB `meta`): the furthest scene shown and the one chosen. Never sent anywhere. */
export const windowKey = (playerId: string) => `chipWindow:${playerId}`;

export interface WindowMemo {
    /** Furthest stage whose scene this device has shown, 1..10. */
    reached: number;
    /** The scene the player chose, or null to follow the ship. */
    pick: StageId | null;
}
export const NO_MEMO: WindowMemo = { reached: 1, pick: null };

/** The stage the ship is at: the one after the last completed, once its content is out. */
export function stageReached(stagesDone: number): number {
    return Math.max(1, Math.min(stagesDone + 1, RELEASED_UP_TO, STAGE_COUNT));
}

/** The stored value made safe. */
export function cleanMemo(raw: unknown): WindowMemo {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof WindowMemo, unknown>>;
    const reached = Number.isInteger(r.reached) ? Math.max(1, Math.min(STAGE_COUNT, r.reached as number)) : 1;
    const n = STAGE_IDS.indexOf(r.pick as StageId) + 1;
    return { reached, pick: n >= 1 && n <= reached ? (r.pick as StageId) : null };
}

/** Bring the memory up to the ship: a new stage opens its scene and shows it; nothing ever closes. */
export function followShip(memo: WindowMemo, stagesDone: number): WindowMemo {
    const now = stageReached(stagesDone);
    return now > memo.reached ? { reached: now, pick: null } : memo;
}

export const openScenes = (memo: WindowMemo): readonly StageId[] => STAGE_IDS.slice(0, memo.reached);
export const sceneShown = (memo: WindowMemo): StageId => memo.pick ?? STAGE_IDS[memo.reached - 1];

/** The drawing in public/brand/chip-station/: Earth's is the window as first mended. */
export const sceneArt = (id: StageId) => (id === 'earth' ? 'window' : `window-${id}`);
