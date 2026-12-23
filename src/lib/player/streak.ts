/**
 * The day streak as of today. "PlayerProgress"."currentStreak" is written when the player syncs, so
 * for someone who stopped playing it keeps the last value; every reader passes it through here.
 *
 * Two days in a row without play end a streak (spec 02 B3). One missed day may be the week's rest
 * day, which only the next sync can tell: until then the streak is shown as alive.
 */
export function liveStreak(current: number | null | undefined, lastActiveDay: string | Date | null | undefined, today: string): number {
    if (!current || !lastActiveDay) return 0;
    const last = typeof lastActiveDay === 'string' ? lastActiveDay : lastActiveDay.toISOString().slice(0, 10);
    return Date.parse(`${today}T00:00:00Z`) - Date.parse(`${last}T00:00:00Z`) > 2 * 86_400_000 ? 0 : current;
}
