/**
 * The player's colours on this device and in the account (docs/nghiep-vu/139 §6). They are one more
 * save of docs/nghiep-vu/100 under the reserved name `chip-paint`: written to IndexedDB first, sent
 * after, carried along on sign-in, and on two machines the last painting stays.
 */
import type { ActiveIdentity } from '@/src/lib/player/types';
import { keepSave, openSave, pushSave, readSave, type SaveOptions } from '@/src/lib/saves/device';
import { PAINT_SAVE, paintOfState, paintState, type PaintBook } from './paint';

/** This device's copy. No request. */
export async function readPaint(playerId: string): Promise<PaintBook> {
    return paintOfState((await readSave(playerId, PAINT_SAVE))?.state);
}

/** A page waits this long for the account before it lets the player paint on this device's copy. */
export const PAINT_WAIT_MS = 6_000;

const opening = new Map<string, Promise<PaintBook>>();

/** The newest colours: what this device has not sent goes up, otherwise the account's come down. Two parts of one page share the request. */
export function openPaint(identity: ActiveIdentity, options: SaveOptions & { waitMs?: number } = {}): Promise<PaintBook> {
    const { playerId } = identity;
    let run = opening.get(playerId);
    if (!run) {
        run = openSave(identity, PAINT_SAVE, null, { waitMs: PAINT_WAIT_MS, ...options })
            .then((row) => paintOfState(row?.state))
            .finally(() => opening.delete(playerId));
        opening.set(playerId, run);
    }
    return run;
}

/** Kept on this device. `sendPaint` follows. */
export async function keepPaint(playerId: string, book: PaintBook, now = new Date()): Promise<void> {
    const base = (await readSave(playerId, PAINT_SAVE))?.rev ?? null;
    await keepSave(playerId, PAINT_SAVE, { rev: crypto.randomUUID(), state: paintState(book), progress: null, savedAt: now.toISOString() }, base);
}

/** To the account when there is one. Quiet on failure: the next visit sends it. */
export const sendPaint = (identity: ActiveIdentity, options?: SaveOptions): Promise<void> => pushSave(identity, PAINT_SAVE, options);
