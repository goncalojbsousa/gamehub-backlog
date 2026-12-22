/**
 * A2 · How long until an appointment in the sky, in days and hours; minutes only in the last
 * hour, never seconds (owner, 22/12/2026: a reminder of a real moment, not a ticking clock).
 */

/** "Tôi đã ở đó" and "Đang diễn ra": 10 minutes either side. Kept here, away from the ephemeris, for the browser. */
export const PRESENCE_WINDOW_MS = 10 * 60_000;

export type TimeLeft = 'live' | 'past' | Array<[number, 'day' | 'hour' | 'minute']>;

/** "live" within ±10 minutes of the moment, "past" after, else the units to show, largest first. */
export function timeLeft(ms: number): TimeLeft {
    if (Math.abs(ms) <= PRESENCE_WINDOW_MS) return 'live';
    if (ms < 0) return 'past';
    const minutes = Math.floor(ms / 60_000);
    if (minutes < 60) return [[minutes, 'minute']];
    const d = Math.floor(minutes / 1440);
    const h = Math.floor((minutes % 1440) / 60);
    const out: Array<[number, 'day' | 'hour' | 'minute']> = [];
    if (d > 0) out.push([d, 'day']);
    if (h > 0) out.push([h, 'hour']);
    return out;
}

/** "3 ngày 4 giờ", "3 days 4 hours": each language's own words and plurals, from the browser. */
export function unitsText(parts: Exclude<TimeLeft, string>, locale: string): string {
    return parts
        .map(([n, unit]) => new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long', numberingSystem: 'latn' }).format(n))
        .join(' ');
}
