/**
 * S1 · A group planet's weekly goal, level and group streak (design N4, N6, N7, N8).
 *
 * Pure rules, no database: `src/lib/friends/planet.ts` reads the XP ledger and
 * passes the rows in. Days and weeks are Vietnam time (UTC+7, no daylight
 * saving), weeks start on Monday, as on the weekly board.
 *
 *  - Goal of a week = 250 XP × members who played the week before, at least 500.
 *  - A member gives at most 60 XP a day to each of their groups (up to 5).
 *  - Reaching the goal raises the planet one level (one level a week, up to 99).
 *  - A day keeps the group streak when at least half of last week's players
 *    played (one at least; a group of two needs one). One day off a week.
 */

export const XP_PER_PLAYER = 250;
export const MIN_GOAL = 500;
export const DAILY_CAP = 60;
export const MAX_LEVEL = 99;
/** Weeks of history the streak looks at; the streak shows at most this many days. */
export const STREAK_WEEKS = 14;
export const STREAK_MAX_DAYS = STREAK_WEEKS * 7;

const VN_OFFSET_MS = 7 * 3_600_000;
const DAY_MS = 86_400_000;

/** "YYYY-MM-DD" of the Vietnam day containing `at`. */
export function vnDayKey(at: Date): string {
    return new Date(at.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

/** The UTC instant of 00:00 Vietnam time on day `key`. */
export function vnDayStart(key: string): Date {
    return new Date(Date.parse(`${key}T00:00:00.000Z`) - VN_OFFSET_MS);
}

export function addDays(key: string, n: number): string {
    return new Date(Date.parse(`${key}T00:00:00.000Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

/** Monday of the Vietnam week containing day `key`. */
export function weekOf(key: string): string {
    const dow = (new Date(`${key}T00:00:00.000Z`).getUTCDay() + 6) % 7; // Monday = 0
    return addDays(key, -dow);
}

export function weeklyGoal(activePlayers: number): number {
    return Math.max(MIN_GOAL, XP_PER_PLAYER * Math.max(0, activePlayers));
}

/** XP a member earned on one Vietnam day (from the ledger, before the cap). */
export interface DayXp {
    playerId: string;
    day: string;
    xp: number;
}

export interface WeekTally {
    /** Total the group gave, after the 60 XP a day cap. */
    xp: number;
    /** Given per member. */
    byPlayer: Map<string, number>;
    /** Given per day ("YYYY-MM-DD"). */
    byDay: Map<string, number>;
}

/**
 * A week's group XP: each member each day at most DAILY_CAP, then times the day's factor
 * (`boost`, day → factor; A4 "Hành tinh của bạn vào cuộc" doubles a big astronomy day). Days
 * missing from `boost` count once.
 */
export function tallyWeek(rows: readonly DayXp[], boost?: ReadonlyMap<string, number>): WeekTally {
    const byPlayer = new Map<string, number>();
    const byDay = new Map<string, number>();
    const cell = new Map<string, number>();
    for (const r of rows) {
        if (r.xp <= 0) continue;
        const k = `${r.playerId}|${r.day}`;
        cell.set(k, (cell.get(k) ?? 0) + r.xp);
    }
    let xp = 0;
    for (const [k, raw] of cell) {
        const [playerId, day] = k.split('|');
        const given = Math.min(DAILY_CAP, raw) * (boost?.get(day) ?? 1);
        xp += given;
        byPlayer.set(playerId, (byPlayer.get(playerId) ?? 0) + given);
        byDay.set(day, (byDay.get(day) ?? 0) + given);
    }
    return { xp, byPlayer, byDay };
}

/** Day of the week (1 = Monday … 7) on which the running total first reached `goal`; null if it did not. */
export function reachDay(byDay: Map<string, number>, weekStart: string, goal: number): number | null {
    let sum = 0;
    for (let i = 0; i < 7; i++) {
        sum += byDay.get(addDays(weekStart, i)) ?? 0;
        if (sum >= goal) return i + 1;
    }
    return null;
}

/** Days left in the week, today included (Monday = 7, Sunday = 1). */
export function daysLeft(todayKey: string): number {
    const dow = (new Date(`${todayKey}T00:00:00.000Z`).getUTCDay() + 6) % 7;
    return 7 - dow;
}

/** Players needed on a day for the group streak, from last week's players. */
export function streakNeed(activeLastWeek: number): number {
    return Math.max(1, Math.ceil(activeLastWeek / 2));
}

export interface GroupStreak {
    /** Days kept in a row, up to STREAK_MAX_DAYS. */
    days: number;
    /** Today already has enough players. */
    keptToday: boolean;
    /** Players needed today. */
    need: number;
    /** Players who played today. */
    playedToday: number;
    /** This week's day off has been used. */
    restUsed: boolean;
}

/**
 * The group streak on `today`. `played` maps each Vietnam day to the members
 * who played that day (only the days that matter: the last STREAK_WEEKS weeks
 * and the week before them).
 *
 * Today counts once it has enough players; until then it neither adds nor
 * breaks. Going back day by day, a day without enough players is the week's
 * day off if that week has not used it yet; the second such day ends the streak.
 */
export function groupStreak(today: string, played: Map<string, ReadonlySet<string>>): GroupStreak {
    const playersIn = (monday: string) => {
        const seen = new Set<string>();
        for (let i = 0; i < 7; i++) for (const p of played.get(addDays(monday, i)) ?? []) seen.add(p);
        return seen.size;
    };
    const needCache = new Map<string, number>();
    const needOn = (day: string) => {
        const monday = weekOf(day);
        if (!needCache.has(monday)) needCache.set(monday, streakNeed(playersIn(addDays(monday, -7))));
        return needCache.get(monday)!;
    };
    const count = (day: string) => played.get(day)?.size ?? 0;

    const need = needOn(today);
    const playedToday = count(today);
    const keptToday = playedToday >= need;
    const restWeeks = new Set<string>();
    let days = keptToday ? 1 : 0;
    for (let back = 1; back < STREAK_MAX_DAYS && days < STREAK_MAX_DAYS; back++) {
        const day = addDays(today, -back);
        if (count(day) >= needOn(day)) {
            days++;
            continue;
        }
        const monday = weekOf(day);
        if (restWeeks.has(monday)) break;
        restWeeks.add(monday);
    }
    // Rest days only matter while the streak is alive: a group that never played has no streak.
    if (days === 0) restWeeks.clear();
    return { days, keptToday, need, playedToday, restUsed: restWeeks.has(weekOf(today)) };
}

/** The level after a week that reached its goal. */
export const nextLevel = (level: number) => Math.min(MAX_LEVEL, level + 1);
