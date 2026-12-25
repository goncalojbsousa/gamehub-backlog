/**
 * T2 · Group festival goal (Tết 2027): pure rules, safe on the client.
 *
 * A day is met when at least half of the day's members played the day's
 * game; the group reaches the goal with 9 met days out of the event's 14. The
 * reward is lanterns on the planet until the end of tháng Giêng and a group
 * badge for every member; nothing material. Spec: docs/nghiep-vu/16-mach-truyen.md.
 */

import { TET_2027, eventDays, eventPhase, type EventPhase, type SeasonalEvent } from '@/src/lib/events/seasonal';

export interface GroupFestival {
    event: SeasonalEvent;
    /** Met days needed. */
    goalDays: number;
    /** Lanterns stay on the planet until this day (inclusive, Vietnam time). */
    lanternUntil: string;
    /** StoryBadge id every member gets. */
    badge: string;
}

/** Tháng Giêng Đinh Mùi runs from mùng 1 (06/02/2027) to 07/03/2027. */
export const TET_2027_GROUP: GroupFestival = {
    event: TET_2027,
    goalDays: 9,
    lanternUntil: '2027-03-07',
    badge: 'tet2027_group',
};

export const GROUP_FESTIVALS: readonly GroupFestival[] = [TET_2027_GROUP];

/** At least half of the members played (one member alone is enough for a group of one). */
export function dayMet(players: number, members: number): boolean {
    return members > 0 && players * 2 >= members;
}

export interface MemberJoin {
    playerId: string;
    /** When the member joined the group. */
    joinedAt: Date;
}

/** Vietnam is UTC+7 all year. */
const VN_OFFSET_MS = 7 * 3_600_000;

/** The first instant after a Vietnam day ends. */
export function vnDayEnd(day: string): Date {
    return new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000 - VN_OFFSET_MS);
}

/**
 * Count one day: members are those who had joined before the day ended (a
 * member who joins later does not pull past days down); players are those
 * members in `played`.
 */
export function countDay(day: string, members: readonly MemberJoin[], played: ReadonlySet<string>): { players: number; members: number; met: boolean } {
    const end = vnDayEnd(day).getTime();
    const counted = members.filter((m) => m.joinedAt.getTime() < end);
    const players = counted.filter((m) => played.has(m.playerId)).length;
    return { players, members: counted.length, met: dayMet(players, counted.length) };
}

export type FestivalDayState = 'met' | 'missed' | 'today' | 'future';

export interface FestivalDayView {
    day: string;
    /** 1 … 14 */
    n: number;
    state: FestivalDayState;
}

export interface TetGoalView {
    phase: EventPhase;
    start: string;
    end: string;
    goal: number;
    metDays: number;
    days: FestivalDayView[];
    /** Today is an event day and the group already has enough players. */
    todayMet: boolean;
    reached: boolean;
    lanternUntil: string;
    /** Lanterns are on the planet today. */
    lanterns: boolean;
}

/**
 * The 14-day grid. A met day shows met even when it is today; today not yet
 * met shows as today; a past day not met is missed.
 */
export function festivalView(festival: GroupFestival, today: string, metDays: ReadonlySet<string>, rewarded: boolean): TetGoalView {
    const days = eventDays(festival.event).map((day, i): FestivalDayView => {
        let state: FestivalDayState;
        if (metDays.has(day)) state = 'met';
        else if (day === today) state = 'today';
        else if (day < today) state = 'missed';
        else state = 'future';
        return { day, n: i + 1, state };
    });
    const met = days.filter((d) => d.state === 'met').length;
    const reached = rewarded || met >= festival.goalDays;
    return {
        phase: eventPhase(today, festival.event),
        start: festival.event.start,
        end: festival.event.end,
        goal: festival.goalDays,
        metDays: met,
        days,
        todayMet: metDays.has(today),
        reached,
        lanternUntil: festival.lanternUntil,
        lanterns: reached && today <= festival.lanternUntil,
    };
}

/** Event days to count today: started days only, never future ones. */
export function daysToCount(festival: GroupFestival, today: string): string[] {
    return eventDays(festival.event).filter((d) => d <= today);
}

/** Whether the story card should mention the festival: from the event's announcement until it ends. */
export function festivalShown(festival: GroupFestival, today: string): boolean {
    const announce = new Date(`${festival.event.start}T00:00:00Z`);
    announce.setUTCDate(announce.getUTCDate() - festival.event.announceDays);
    return today >= announce.toISOString().slice(0, 10) && today <= festival.event.end;
}
