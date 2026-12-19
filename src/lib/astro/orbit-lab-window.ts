/**
 * Phòng thí nghiệm quỹ đạo · the window its two badge steps count in (docs/nghiep-vu/27-phong-thi-nghiem-quy-dao.md).
 *
 * The lab is open all year. From 03 to 10/01/2027 (Vietnam time), chapter 3 "Theo ngôi sao · 03/01"
 * of the campaign "Mùa Giáng Sinh" (/events/christmas-season), two light steps earn the badge "Nhà quỹ đạo": run an orbit (LAB) and
 * look up how long light takes from a body (LIGHT). No fee, no prize, nothing left to chance: everyone
 * who does both gets it. The database checks the same window with its own clock
 * (app_private.orbit_lab_window()). Pure, client-safe.
 */

export const ORBIT_LAB_WINDOW = {
    /** First and last day, Vietnam time, inclusive. */
    start: '2027-01-03',
    end: '2027-01-10',
} as const;

export const STEPS = ['LAB', 'LIGHT'] as const;
export type Step = (typeof STEPS)[number];
/** Steps needed for the badge: both. */
export const BADGE_STEPS = STEPS.length;

export type WindowPhase = 'upcoming' | 'live' | 'ended';

const VN_MS = 7 * 3_600_000;
/** 00:00 on 03/01 to 24:00 on 10/01, Vietnam time (UTC+7 all year). */
export const WINDOW_FROM = new Date(Date.parse(`${ORBIT_LAB_WINDOW.start}T00:00:00Z`) - VN_MS);
export const WINDOW_TO = new Date(Date.parse(`${ORBIT_LAB_WINDOW.end}T00:00:00Z`) + 86_400_000 - VN_MS);

export function windowPhase(today: string): WindowPhase {
    if (today < ORBIT_LAB_WINDOW.start) return 'upcoming';
    if (today > ORBIT_LAB_WINDOW.end) return 'ended';
    return 'live';
}

export function inWindow(at: Date): boolean {
    return at.getTime() >= WINDOW_FROM.getTime() && at.getTime() < WINDOW_TO.getTime();
}
