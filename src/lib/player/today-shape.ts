/** GET /api/player/today: what the "today" card of /gamification draws. Client-safe. */
export const MONTH_TARGET = 20;

export interface TodayQuests {
    /** The Vietnam day, YYYY-MM-DD. */
    day: string;
    quests: { round: boolean; newGame: boolean; daily: boolean };
    /** Monday to Sunday of this week; `played` = at least one round that day. */
    week: { day: string; played: boolean }[];
    /** Quests done this month, one of each kind a day at most. */
    monthDone: number;
}

export function weekDays(day: string): string[] {
    const at = Date.parse(`${day}T00:00:00Z`);
    const monday = at - ((new Date(at).getUTCDay() + 6) % 7) * 86_400_000;
    return Array.from({ length: 7 }, (_, i) => new Date(monday + i * 86_400_000).toISOString().slice(0, 10));
}
