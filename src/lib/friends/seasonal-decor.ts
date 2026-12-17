/**
 * J4 · Đồ trang trí theo mùa trên Trái Đất của nhóm (thay theme lễ hội;
 * docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 4a.6, màn H6).
 *
 * Pure rules and data, safe on the client. Every group's Earth gets the same
 * decorations at the same time: no chance, nothing to buy, nothing to unlock.
 * They appear a few days before a festival and are put away by themselves
 * after it (Vietnam time, inclusive days).
 *
 *  - Noel: 15/12 → 01/01 every year.
 *  - Tết: 7 days before mùng 1 → Rằm tháng Giêng (mùng 1 + 14).
 *  - Trung Thu: 7 days before Rằm tháng Tám → the day after it.
 *
 * Lunar dates are a fixed table (Vietnamese calendar, UTC+7). A year missing
 * from the table shows no Tết or Trung Thu decorations: add the next years
 * before 2031 ends.
 *
 * How to draw them on the 3D Earth is J1's (or PM's) work: each item names a
 * place (`anchor`) and an emoji for the 2D fallback.
 */

export const FESTIVALS = ['noel', 'tet', 'trungthu'] as const;
export type Festival = (typeof FESTIVALS)[number];

/** Where on the Earth scene an item goes. */
export type DecorAnchor = 'village' | 'houses' | 'trees' | 'sky' | 'square';

export interface DecorItem {
    id: string;
    festival: Festival;
    anchor: DecorAnchor;
    /** 2D fallback and list icon. */
    icon: string;
}

export const DECOR_ITEMS: readonly DecorItem[] = [
    { id: 'fir_star', festival: 'noel', anchor: 'square', icon: '🎄' },
    { id: 'roof_snow', festival: 'noel', anchor: 'houses', icon: '❄️' },
    { id: 'string_lights', festival: 'noel', anchor: 'houses', icon: '✨' },
    { id: 'mai_tree', festival: 'tet', anchor: 'trees', icon: '🌼' },
    { id: 'dao_tree', festival: 'tet', anchor: 'trees', icon: '🌸' },
    { id: 'red_lanterns', festival: 'tet', anchor: 'houses', icon: '🏮' },
    { id: 'star_lantern', festival: 'trungthu', anchor: 'village', icon: '⭐' },
    { id: 'mooncake', festival: 'trungthu', anchor: 'square', icon: '🥮' },
    { id: 'full_moon', festival: 'trungthu', anchor: 'sky', icon: '🌕' },
];

/** Mùng 1 Tết, Vietnam calendar. */
export const TET_DAYS: Readonly<Record<number, string>> = {
    2026: '2026-02-17',
    2027: '2027-02-06',
    2028: '2028-01-26',
    2029: '2029-02-13',
    2030: '2030-02-03',
    2031: '2031-01-23',
};

/** Rằm tháng Tám (Tết Trung Thu), Vietnam calendar. */
export const TRUNG_THU_DAYS: Readonly<Record<number, string>> = {
    2026: '2026-09-25',
    2027: '2027-09-15',
    2028: '2028-10-03',
    2029: '2029-09-22',
    2030: '2030-09-12',
    2031: '2031-10-01',
};

export interface DecorWindow {
    festival: Festival;
    /** First and last day the decorations stay up, YYYY-MM-DD, inclusive. */
    from: string;
    until: string;
}

const DAY = 86_400_000;
const shift = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

/** The windows that can touch a given calendar year (Noel of the year before reaches 1 January). */
export function decorWindows(year: number): DecorWindow[] {
    const out: DecorWindow[] = [{ festival: 'noel', from: `${year - 1}-12-15`, until: `${year}-01-01` }];
    const tet = TET_DAYS[year];
    if (tet) out.push({ festival: 'tet', from: shift(tet, -7), until: shift(tet, 14) });
    const moon = TRUNG_THU_DAYS[year];
    if (moon) out.push({ festival: 'trungthu', from: shift(moon, -7), until: shift(moon, 1) });
    out.push({ festival: 'noel', from: `${year}-12-15`, until: `${year + 1}-01-01` });
    return out;
}

export interface SeasonalDecor extends DecorWindow {
    items: DecorItem[];
}

/** Vietnam day (YYYY-MM-DD) of an instant. */
export function vnDayOf(now: Date): string {
    return new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
}

/** The decorations up on `day` (Vietnam, YYYY-MM-DD), or null between festivals. */
export function seasonalDecorOn(day: string): SeasonalDecor | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const w = decorWindows(Number(day.slice(0, 4))).find((x) => x.from <= day && day <= x.until);
    return w ? { ...w, items: DECOR_ITEMS.filter((i) => i.festival === w.festival) } : null;
}

/** The next window that starts after `day`, for "sắp tới" lines; null past the table. */
export function nextDecor(day: string): DecorWindow | null {
    const year = Number(day.slice(0, 4));
    return [...decorWindows(year), ...decorWindows(year + 1)].filter((w) => w.from > day).sort((a, b) => a.from.localeCompare(b.from))[0] ?? null;
}
