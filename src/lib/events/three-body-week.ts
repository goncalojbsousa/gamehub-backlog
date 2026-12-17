/**
 * Tuần lễ Ba Vật Thể, 11–17/01/2027 giờ Việt Nam (docs/nghiep-vu/27-tuan-le-ba-vat-the.md).
 *
 * Chapter 4 ("Bùng nổ công nghệ") of the campaign "Bốn tín hiệu" (docs/nghiep-vu/28).
 * A science week of Game9K's own: the three-body problem (Newton, Poincaré), how long light takes
 * to reach the Earth, the Fermi question, and steering the (fictional) Khối Lạnh with Jupiter's pull.
 * Four light missions, one badge ("Nhà quỹ đạo") for everyone who does all four. No fee, no prize, nothing left to chance, no stake. Pure, client-safe.
 *
 * The database checks the same window with its own clock (app_private.three_body_week()).
 */

import { quartersBetween, type Quarter } from '@/src/lib/astro/moon-phase';

export const THREE_BODY_WEEK = {
    /** /events/tuan-le-ba-vat-the; chapter 4 of "Bốn tín hiệu" (/events/bon-tin-hieu). */
    slug: 'tuan-le-ba-vat-the',
    start: '2027-01-11',
    end: '2027-01-17',
    /** /events shows it this many days ahead. */
    announceDays: 7,
    emoji: '🪐',
} as const;

/** LAB, LIGHT, FERMI, and COMET: "Lái Khối Lạnh" made it (the campaign's "1 mảnh kế hoạch"). */
export const STEPS = ['LAB', 'LIGHT', 'FERMI', 'COMET'] as const;
export type Step = (typeof STEPS)[number];
/** Missions needed for the badge: all four. */
export const BADGE_STEPS = STEPS.length;

export type WeekPhase = 'upcoming' | 'live' | 'ended';

const VN_MS = 7 * 3_600_000;
/** 00:00 on 11/01 to 24:00 on 17/01, Vietnam time (UTC+7 all year). */
export const WEEK_FROM = new Date(Date.parse(`${THREE_BODY_WEEK.start}T00:00:00Z`) - VN_MS);
export const WEEK_TO = new Date(Date.parse(`${THREE_BODY_WEEK.end}T00:00:00Z`) + 86_400_000 - VN_MS);

export function weekPhase(today: string): WeekPhase {
    if (today < THREE_BODY_WEEK.start) return 'upcoming';
    if (today > THREE_BODY_WEEK.end) return 'ended';
    return 'live';
}

export function inWeek(at: Date): boolean {
    return at.getTime() >= WEEK_FROM.getTime() && at.getTime() < WEEK_TO.getTime();
}

const addDays = (day: string, n: number) => {
    const d = new Date(`${day}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

/** /events shows the week from its announcement (04/01) to its last day. */
export function weekShown(today: string): boolean {
    return today >= addDays(THREE_BODY_WEEK.start, -THREE_BODY_WEEK.announceDays) && today <= THREE_BODY_WEEK.end;
}

/** The Moon's quarters inside the week, as src/lib/astro works them out (none: nothing is shown). */
export function weekSky(): { quarter: Quarter; at: string }[] {
    return quartersBetween(WEEK_FROM, WEEK_TO).map((q) => ({ quarter: q.quarter, at: q.at.toISOString() }));
}
