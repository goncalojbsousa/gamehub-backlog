/** Who sees a planned price, and who may mark interest (docs/nghiep-vu/161 mục 12). Pure: no database, safe in tests. */
import { isMinor } from '@/src/lib/player/age';
import { PLUS_ITEMS } from './catalog';

/** The switch over every price. */
export const MASTER = 'all';

/** Saved switches by id. An item without a row follows the master; the master without a row is off. */
export type Switches = Readonly<Record<string, boolean>>;

export const isSwitchId = (id: string): boolean => id === MASTER || PLUS_ITEMS.some((i) => i.id === id);
export const isItemId = (id: string): boolean => PLUS_ITEMS.some((i) => i.id === id);
export const masterOn = (s: Switches): boolean => s[MASTER] === true;
export const itemOn = (s: Switches, id: string): boolean => s[id] !== false;

/** Known to be 18 or over. No birth year is not an adult here (docs/quy-tac/02 A7). */
export const isKnownAdult = (birthYear: number | null | undefined, year?: number): boolean => birthYear != null && !isMinor(birthYear, year);

/** A price and the Quan tâm button are seen together, and only by a known adult while the switches allow it. */
export const priceVisible = (s: Switches, adult: boolean, id: string): boolean => masterOn(s) && adult && itemOn(s, id);

export interface ShownItem {
    id: string;
    vi: string;
    en: string;
    /** null: this viewer gets no number, so none reaches the browser. */
    vnd: number | null;
    /** true when this viewer may see the price and mark interest. */
    canInterest: boolean;
}

/** The shelf for one viewer. Always listed: names are public, prices only when priceVisible. */
export function shownItems(s: Switches, adult: boolean): ShownItem[] {
    return PLUS_ITEMS.map(({ id, vi, en, vnd }) => {
        const shown = priceVisible(s, adult, id);
        return { id, vi, en, vnd: shown ? vnd : null, canInterest: shown };
    });
}

export interface PriceReport {
    master: boolean;
    items: { id: string; name: string; vnd: number; visible: boolean }[];
}

export const reportOf = (s: Switches): PriceReport => ({
    master: masterOn(s),
    items: PLUS_ITEMS.map((i) => ({ id: i.id, name: i.vi, vnd: i.vnd, visible: itemOn(s, i.id) })),
});
