/**
 * Up to three extra numbers a game may send with the end of a round, shown under the score on the
 * result card (docs/nghiep-vu/138 A). The game sends keys of this list, never words: the page
 * translates them (`result.stat.<key>`). They are shown and forgotten: not in ROUND_END, not in a
 * record, a rank, XP or a link. No key says right or wrong, and nothing here grades (rule P8).
 */

/** Same list as STATS in public/g/g9k.js (tests/player/result-stats.test.ts). */
export const STAT_KEYS = ['time', 'steps', 'moves', 'cells', 'distance', 'level', 'combo', 'collected', 'placed', 'cleared'] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export interface ResultStat {
    key: StatKey;
    value: number;
}

export const MAX_STATS = 3;
export const MAX_STAT_VALUE = 9_999_999; // what one of three boxes holds on a 390 px phone
/** Entries looked at in one message: a game cannot keep the page busy with a long list. */
const MAX_READ = 12;

/** What the frame sent as `stats`, made safe. Anything unknown, repeated or not a usable number is left out. */
export function readStats(raw: unknown): ResultStat[] {
    if (!Array.isArray(raw)) return [];
    const out: ResultStat[] = [];
    for (const entry of raw.slice(0, MAX_READ) as unknown[]) {
        if (out.length === MAX_STATS) break;
        if (!entry || typeof entry !== 'object') continue;
        const { key, value } = entry as { key?: unknown; value?: unknown };
        const known = STAT_KEYS.find((k) => k === key);
        if (!known || out.some((s) => s.key === known)) continue;
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || Math.round(value) > MAX_STAT_VALUE) continue;
        out.push({ key: known, value: Math.round(value) });
    }
    return out;
}

/** The number as the card writes it: 83 s → "1:23", metres with their unit, the rest in the reader's digits. */
export function statText({ key, value }: ResultStat, locale: string): string {
    if (key === 'time') {
        const two = (n: number) => String(n).padStart(2, '0');
        const h = Math.floor(value / 3600);
        const m = Math.floor(value / 60) % 60;
        return h > 0 ? `${h}:${two(m)}:${two(value % 60)}` : `${m}:${two(value % 60)}`;
    }
    const n = value.toLocaleString(locale);
    return key === 'distance' ? `${n} m` : n;
}
