/**
 * C5 · Giáng Sinh 2026, the first seasonal event. Pure rules, safe on the
 * client: dates, scoring, badge threshold.
 *
 * The event reuses B3: each of its 14 days has a DailyChallenge row (scheduled
 * by migration 20261215210000_christmas_2026_challenges), and completion is
 * PlayerDay.challengeDoneAt. No prizes, no paid entry, no betting: points only
 * rank friends inside a friend group.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md C5.
 */

export const CHRISTMAS_2026 = {
    slug: 'giang-sinh-2026',
    /** First and last event day, Vietnam time, inclusive. */
    start: '2026-12-18',
    end: '2026-12-31',
    /** The home banner announces the event this many days before it starts. */
    announceDays: 7,
    /** Completed challenge days needed for the badge. */
    badgeDays: 10,
    pointsPerChallenge: 100,
    pointsPerRound: 10,
    /** Round points per day are capped, so the board rewards showing up, not grinding. */
    roundPointsCap: 50,
} as const;

export type EventPhase = 'upcoming' | 'live' | 'ended';

function dayNumber(day: string): number {
    return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
}

function addDays(day: string, n: number): string {
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}

/** Every event day, oldest first. */
export function eventDays(event = CHRISTMAS_2026): string[] {
    const count = dayNumber(event.end) - dayNumber(event.start) + 1;
    return Array.from({ length: count }, (_, i) => addDays(event.start, i));
}

export function eventPhase(today: string, event = CHRISTMAS_2026): EventPhase {
    if (today < event.start) return 'upcoming';
    if (today > event.end) return 'ended';
    return 'live';
}

/** Whether the home banner shows: from the announcement until the last day. */
export function bannerVisible(today: string, event = CHRISTMAS_2026): boolean {
    return today >= addDays(event.start, -event.announceDays) && today <= event.end;
}

/** Days until the event starts (0 once it has started). */
export function daysUntilStart(today: string, event = CHRISTMAS_2026): number {
    return Math.max(0, dayNumber(event.start) - dayNumber(today));
}

export interface EventDayResult {
    day: string;
    rounds: number;
    challengeDone: boolean;
}

/** Points for one day: 100 for the challenge, 10 per round up to 50. */
export function dayPoints(result: EventDayResult, event = CHRISTMAS_2026): number {
    const rounds = Math.min(Math.max(0, result.rounds) * event.pointsPerRound, event.roundPointsCap);
    return (result.challengeDone ? event.pointsPerChallenge : 0) + rounds;
}

export interface EventScore {
    points: number;
    daysDone: number;
    badge: boolean;
}

/** Total over the event window; days outside it are ignored. */
export function eventScore(results: EventDayResult[], event = CHRISTMAS_2026): EventScore {
    let points = 0;
    let daysDone = 0;
    for (const r of results) {
        if (r.day < event.start || r.day > event.end) continue;
        points += dayPoints(r, event);
        if (r.challengeDone) daysDone += 1;
    }
    return { points, daysDone, badge: daysDone >= event.badgeDays };
}
