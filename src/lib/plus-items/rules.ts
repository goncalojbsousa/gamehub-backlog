/** Who sees a planned price (docs/nghiep-vu/161 mục 12). Pure: no database, safe in tests. */
import { isMinor } from '@/src/lib/player/age';
import { PLUS_ITEMS } from './catalog';

/** The switch over every price. */
export const MASTER = 'all';

/** Saved switches by id. An item without a row follows the master; the master without a row is off. */
export type Switches = Readonly<Record<string, boolean>>;

export const isSwitchId = (id: string): boolean => id === MASTER || PLUS_ITEMS.some((i) => i.id === id);
export const masterOn = (s: Switches): boolean => s[MASTER] === true;
export const itemOn = (s: Switches, id: string): boolean => s[id] !== false;

/** Known to be 18 or over. No birth year is not an adult here (docs/quy-tac/02 A7). */
export const isKnownAdult = (birthYear: number | null | undefined, year?: number): boolean => birthYear != null && !isMinor(birthYear, year);

export interface ShownItem {
    id: string;
    vi: string;
    en: string;
    /** null: this viewer gets no number, so none reaches the browser. */
    vnd: number | null;
}

/** The list for one viewer; null when the master switch is off (the page is then a 404). */
export function shownItems(s: Switches, adult: boolean): ShownItem[] | null {
    if (!masterOn(s)) return null;
    return PLUS_ITEMS.map(({ id, vi, en, vnd }) => ({ id, vi, en, vnd: adult && itemOn(s, id) ? vnd : null }));
}

export interface PriceReport {
    master: boolean;
    items: { id: string; name: string; vnd: number; visible: boolean }[];
}

export const reportOf = (s: Switches): PriceReport => ({
    master: masterOn(s),
    items: PLUS_ITEMS.map((i) => ({ id: i.id, name: i.vi, vnd: i.vnd, visible: itemOn(s, i.id) })),
});
