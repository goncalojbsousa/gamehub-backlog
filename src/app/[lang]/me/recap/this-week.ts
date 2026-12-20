/**
 * S12 · "Tuần này" on /me/recap, from this device. The server's recap covers
 * last full week and counts records *beaten* (XP for PERSONAL_BEST), so a
 * player who just saw "Kỷ lục đầu tiên" on the result card read "0 kỷ lục
 * mới" here (tester report 17/12/2026). This week's numbers count a game's
 * record set this week, first ones included, as the result card does.
 */

import type { LocalDay, LocalGameStat } from '@/src/lib/player/types';

/** Monday (Vietnam calendar) of the week holding `day` (YYYY-MM-DD). */
export function mondayOf(day: string): string {
    const d = new Date(`${day}T00:00:00Z`);
    const back = (d.getUTCDay() + 6) % 7;
    return new Date(d.getTime() - back * 86_400_000).toISOString().slice(0, 10);
}

/** The days from Monday to `today`, oldest first. */
export function weekDays(today: string): string[] {
    const out: string[] = [];
    for (let d = mondayOf(today); d <= today; d = new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)) out.push(d);
    return out;
}

/** Vietnam day of an ISO instant. */
function vnDayOf(iso: string): string {
    return new Date(Date.parse(iso) + 7 * 3_600_000).toISOString().slice(0, 10);
}

export interface ThisWeek {
    rounds: number;
    games: number;
    records: number;
}

export function thisWeek(today: string, days: Array<LocalDay | null>, stats: LocalGameStat[]): ThisWeek {
    const monday = mondayOf(today);
    const inWeek = (iso: string | null) => iso !== null && vnDayOf(iso) >= monday && vnDayOf(iso) <= today;
    return {
        rounds: days.reduce((n, d) => n + (d && d.day >= monday && d.day <= today ? d.rounds : 0), 0),
        games: stats.filter((s) => inWeek(s.lastPlayedAt)).length,
        records: stats.filter((s) => s.bestScore !== null && inWeek(s.bestScoreAt)).length,
    };
}
