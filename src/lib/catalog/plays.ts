/** The number of rounds on a game card (doc 79). Client-safe. */

/** Owner 22/12/2026: below this a card shows no number. */
export const PLAYS_SHOWN_FROM = 1000;

/** 77_249 → "77,2K" in Vietnamese, "77.2K" in English; never rounded up. Null below the mark. */
export function playsText(n: number | undefined, locale: string): string | null {
    if (!n || !Number.isFinite(n) || n < PLAYS_SHOWN_FROM) return null;
    const [unit, letter] = n >= 1_000_000 ? [1_000_000, 'M'] : [1000, 'K'];
    const value = Math.floor((n / unit) * 10) / 10;
    return `${value.toLocaleString(locale === 'ar' ? 'ar-u-nu-latn' : locale, { maximumFractionDigits: 1 })}${letter}`;
}
