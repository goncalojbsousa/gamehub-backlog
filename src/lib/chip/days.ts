/**
 * "Điện thoại của Chip" (docs/nghiep-vu/31-dien-thoai-cua-chip.md): the parts of
 * each day that are not words. The words are in src/app/[lang]/chip/copy.ts, one entry
 * per day in the same order. Pure data, safe on the client.
 */

export interface ChipDay {
    /** Day of the season, 1..7 for the Earth stage. Also the number stored in ChipChoice. */
    n: number;
    /** Today's mission: an own game on the shelves (src/data/own-games.ts, not retired). */
    game: string;
    /** Where each answer's link goes, when the day has one (day 7: friends or family group). */
    links?: readonly [string, string];
}

export const CHIP_DAYS: readonly ChipDay[] = [
    { n: 1, game: 'g9k-tinh-nham' },
    { n: 2, game: 'g9k-dau-phao-tuyet' },
    { n: 3, game: 'g9k-sudoku' },
    { n: 4, game: 'g9k-xay-thap' },
    { n: 5, game: 'g9k-o-an-quan' },
    { n: 6, game: 'g9k-ban-sao' },
    { n: 7, game: 'g9k-do-min', links: ['/friends', '/family'] },
];

export const CHIP_DAY_COUNT = CHIP_DAYS.length;

/** The two answers of every day. Stored as one letter. */
export const CHIP_CHOICES = ['a', 'b'] as const;
export type ChipChoice = (typeof CHIP_CHOICES)[number];

export const isChipChoice = (v: unknown): v is ChipChoice => v === 'a' || v === 'b';
export const isChipDay = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= CHIP_DAY_COUNT;

/** Below this many answers a share would be noise ("100% chose like you"), so none is shown. */
export const MIN_ANSWERS_FOR_SHARE = 20;

/** Percentage of answers equal to `mine`, or null when there are too few answers to say. */
export function sameShare(counts: Partial<Record<ChipChoice, number>>, mine: ChipChoice): number | null {
    const total = CHIP_CHOICES.reduce((sum, c) => sum + Math.max(0, counts[c] ?? 0), 0);
    if (total < MIN_ANSWERS_FOR_SHARE) return null;
    return Math.round((100 * Math.max(0, counts[mine] ?? 0)) / total);
}
