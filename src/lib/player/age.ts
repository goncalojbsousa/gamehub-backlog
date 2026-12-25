/**
 * D3 · Birth year and the under-18 play limits (Nghị định 147).
 *
 * Pure rules shared by the server (`/api/player/me`, `/api/player/time`,
 * `/api/player/birth-year`) and the play screen, so both count the same way.
 */

/** 60 minutes per game per day. */
export const GAME_LIMIT_MS = 60 * 60_000;
/** 180 minutes per day across Game9K. */
export const DAY_LIMIT_MS = 180 * 60_000;
/** Warn when this much time is left. */
export const WARN_LEFT_MS = 10 * 60_000;
/** Guests get a skippable break reminder after this much continuous play in one game. */
export const GUEST_BREAK_MS = 60 * 60_000;
/** A pause this long ends a "continuous" stretch. */
export const CONTINUOUS_RESET_MS = 10 * 60_000;
/** The birth year may be changed once per this many days. */
export const BIRTH_YEAR_CHANGE_DAYS = 30;
/** Oldest year offered in the picker. */
export const BIRTH_YEAR_SPAN = 100;
/** Youngest age offered in the picker. */
export const MIN_PICKER_AGE = 4;

/** The calendar year in Vietnam (UTC+7, no DST). */
export function vnYear(now: Date = new Date()): number {
    return new Date(now.getTime() + 7 * 3_600_000).getUTCFullYear();
}

/**
 * Minor on the safe side: without a birthday we assume it has not come yet,
 * so someone born in 2008 counts as under 18 until the end of 2026.
 */
export function isMinor(birthYear: number | null | undefined, year: number = vnYear()): boolean {
    if (birthYear == null) return false;
    return year - birthYear <= 18;
}

/** Full years, on the safe side: the birthday is taken as still to come this year. */
export function safeAge(birthYear: number, year: number = vnYear()): number {
    return year - birthYear - 1;
}

export type AgeBucket = '<13' | '13-15' | '16-17' | '18+';

/** Analytics bucket (spec §B: the year itself is never sent). */
export function ageBucket(birthYear: number, year: number = vnYear()): AgeBucket {
    const age = safeAge(birthYear, year);
    if (age < 13) return '<13';
    if (age < 16) return '13-15';
    if (age < 18) return '16-17';
    return '18+';
}

/** Content age rating for shelves and catalogue (A1 `age` param). */
export function contentAge(birthYear: number | null | undefined, year: number = vnYear()): '16+' | '18+' {
    if (birthYear == null) return '16+';
    return isMinor(birthYear, year) ? '16+' : '18+';
}

export function pickerYears(year: number = vnYear()): number[] {
    const out: number[] = [];
    for (let y = year - MIN_PICKER_AGE; y >= year - BIRTH_YEAR_SPAN; y--) out.push(y);
    return out;
}

export function validBirthYear(value: unknown, year: number = vnYear()): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value <= year - MIN_PICKER_AGE && value >= year - BIRTH_YEAR_SPAN;
}

export type BirthYearChange =
    | { ok: true }
    | { ok: false; code: 'age.too_soon'; retryAt: string }
    | { ok: false; code: 'age.needs_admin' };

/**
 * May an account set `next` now? First set is always allowed. After that, once
 * per 30 days, and never from minor to adult without an admin (that is how a
 * teen would lift the limit).
 */
export function canChangeBirthYear(
    current: { birthYear: number | null; birthYearSetAt: Date | null },
    next: number,
    now: Date = new Date()
): BirthYearChange {
    if (current.birthYear == null) return { ok: true };
    if (current.birthYear === next) return { ok: true };
    const year = vnYear(now);
    if (isMinor(current.birthYear, year) && !isMinor(next, year)) return { ok: false, code: 'age.needs_admin' };
    if (current.birthYearSetAt) {
        const retry = current.birthYearSetAt.getTime() + BIRTH_YEAR_CHANGE_DAYS * 86_400_000;
        if (retry > now.getTime()) return { ok: false, code: 'age.too_soon', retryAt: new Date(retry).toISOString() };
    }
    return { ok: true };
}

export type LimitScope = 'game' | 'day';

export interface TimeLeft {
    /** Milliseconds left before the first limit is hit (may be ≤ 0). */
    leftMs: number;
    /** Which limit is closer. */
    scope: LimitScope;
}

/** `dayLimitMs`: a parent may set less than the legal day limit, never more. */
export function timeLeft(gameMs: number, dayMs: number, dayLimitMs: number = DAY_LIMIT_MS): TimeLeft {
    const game = GAME_LIMIT_MS - gameMs;
    const day = Math.min(dayLimitMs, DAY_LIMIT_MS) - dayMs;
    return game <= day ? { leftMs: game, scope: 'game' } : { leftMs: day, scope: 'day' };
}

/** What the server tells a device about age and today's time (GET /api/player/me, /time). */
export interface AgeInfo {
    birthYear: number | null;
    minor: boolean;
    /** True when the account still has to answer the birth-year sheet. */
    needsBirthYear: boolean;
    /** Today's play time across every device of the account (ms). */
    dayMs: number;
    /** Today's limit for an under-18 account: 180 minutes, or less when a parent set so (ms). */
    dayLimitMs: number;
}
