/**
 * B5 · Recap calendar (client-safe). The weekly recap shows the last full
 * week from Monday; the yearly recap is open 15/12 to 15/2 (Vietnam time),
 * so it runs through Tết.
 */

import { vnDay } from '@/src/lib/player/ids';
import { weekStartOf } from '@/src/lib/player/skillMeta';

/** Monday of last week, YYYY-MM-DD. */
export function lastWeekStart(now: Date = new Date()): string {
    const d = new Date(`${weekStartOf(vnDay(now))}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 7);
    return d.toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}

/** The year whose recap is open now, or null outside 15/12–15/2. */
export function openRecapYear(now: Date = new Date()): number | null {
    const [y, m, d] = vnDay(now).split('-').map(Number);
    if (m === 12 && d >= 15) return y;
    if (m === 1 || (m === 2 && d <= 15)) return y - 1;
    return null;
}

/** A RECAP share link may name a year whose recap has been open. */
export function validRecapYear(year: number, now: Date = new Date()): boolean {
    const open = openRecapYear(now);
    const [y] = vnDay(now).split('-').map(Number);
    return Number.isInteger(year) && year >= 2026 && year <= (open ?? y - 1);
}

export interface WeekRecap {
    weekStart: string;
    weekEnd: string;
    rounds: number;
    minutes: number;
    daysPlayed: number;
    topGame: { slug: string; title: string } | null;
    newRecords: number;
    newGames: number;
    /** Skill with the largest gain over the week before, when any gained. */
    improvedSkill: { skill: string; delta: number } | null;
    streak: number;
}

/** Public part of a year: no play time, no skill scores (D3). */
export interface YearRecapPublic {
    year: number;
    rounds: number;
    gamesPlayed: number;
    daysPlayed: number;
    newRecords: number;
    longestStreak: number;
    topGames: { slug: string; title: string }[];
    topSkill: string | null;
}

export interface YearRecap extends YearRecapPublic {
    minutes: number;
}
