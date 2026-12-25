/**
 * "Chip của bạn" on the result card (docs/nghiep-vu/134 B): the pictures of Chip as the player dressed
 * it in the Garage, for Game9K's own pages only. Nothing of it enters a game frame (doc 44 §2).
 *
 * Ownership is not worked out again (that needs GET /api/journey): the Garage only lets a player wear
 * what they own, and someone who edits their own device only changes the Chip they see themselves.
 */
import { getMeta } from '@/src/lib/player/record';
import { ITEMS } from './catalog';
import { chipLayers, cleanLoadout, loadoutKey } from './unlock';

const EVERY_ID: ReadonlySet<string> = new Set(ITEMS.map((i) => i.id));

/** The layers back to front (files of /brand/chip-items/), or null when Chip wears nothing of the player's choice. */
export function wornLayers(saved: unknown): string[] | null {
    const layers = chipLayers(cleanLoadout(saved, EVERY_ID));
    return layers.length > 1 ? layers : null;
}

export async function readWornLayers(playerId: string): Promise<string[] | null> {
    return wornLayers(await getMeta<unknown>(loadoutKey(playerId)).catch(() => null));
}
