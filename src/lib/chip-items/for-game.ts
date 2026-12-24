/**
 * "Chip của bạn trong game" (docs/nghiep-vu/138 B): what G9K.chip() is answered with. Loaded only
 * when an own game asks. The answer is built slot by slot from the catalogue, so it can hold item
 * ids and two paint colours and nothing else: no name, age, id, level or XP.
 *
 * Ownership is not worked out again here (that needs GET /api/journey, a request during play). The
 * Garage only lets a player wear what they own, so the saved loadout is already right; someone who
 * edits their own device only dresses the Chip they see themselves.
 */
import { getMeta } from '@/src/lib/player/record';
import { ITEMS, ITEM_BY_ID } from './catalog';
import { cleanLoadout, loadoutKey, type Loadout } from './unlock';

export interface ChipLook {
    items: Loadout;
    /** The two colours of the paint in use. */
    colors: { hull: string; trim: string };
}

const EVERY_ID: ReadonlySet<string> = new Set(ITEMS.map((i) => i.id));

/** Whatever was saved, or nothing at all → a full look. Unknown ids and wrong slots fall back to the default. */
export function chipLook(saved: unknown): ChipLook {
    const items = cleanLoadout(saved, EVERY_ID);
    const [hull, trim] = ITEM_BY_ID.get(items.paint ?? '')?.colors ?? ['#FFF7ED', '#F97316'];
    return { items, colors: { hull, trim } };
}

/** The look worn on this device. */
export async function readChipLook(playerId: string): Promise<ChipLook> {
    return chipLook(await getMeta<unknown>(loadoutKey(playerId)).catch(() => null));
}
