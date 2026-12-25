/**
 * Hộ chiếu Game9K (docs/nghiep-vu/136-ho-chieu-game9k.md): calendar and shapes, client-safe.
 *
 * A year's passport opens on 25/12 (Vietnam time) and is shown off until 20/2, through Tết. After
 * that the invitations go away but the passport does not: it opens at the same address for good,
 * with the numbers of its own year.
 */

import { vnDay } from '@/src/lib/player/ids';

export const FIRST_PASSPORT_YEAR = 2026;
const OPENS = '12-25';
const SEASON_ENDS = '02-20';

/** The day that year's passport opens, as dd/mm/yyyy. */
export const passportOpensOn = (year: number) => `${OPENS.slice(3)}/${OPENS.slice(0, 2)}/${year}`;

/** The newest year whose passport has opened, or null before 25/12/2026. */
export function latestPassportYear(now: Date = new Date()): number | null {
    const today = vnDay(now);
    const y = Number(today.slice(0, 4));
    const year = today.slice(5) >= OPENS ? y : y - 1;
    return year >= FIRST_PASSPORT_YEAR ? year : null;
}

/** The year being celebrated now (25/12 to 20/2): the only time other pages invite people to it. */
export function passportSeason(now: Date = new Date()): number | null {
    const day = vnDay(now).slice(5);
    return day >= OPENS || day <= SEASON_ENDS ? latestPassportYear(now) : null;
}

export function passportOpen(year: number, now: Date = new Date()): boolean {
    const latest = latestPassportYear(now);
    return Number.isInteger(year) && latest !== null && year >= FIRST_PASSPORT_YEAR && year <= latest;
}

export const passportPath = (year: number) => `/me/passport/${year}`;

/**
 * Longest run of days, by the rule of the site's streak (app_private.recompute_progress): one missed
 * day in an ISO week is bridged and not counted. `days`: YYYY-MM-DD, any order, repeats allowed.
 */
export function longestRun(days: Iterable<string>): number {
    const sorted = [...new Set(days)].sort();
    const rests = new Set<number>();
    let longest = 0;
    let run = 0;
    let prev = 0;
    for (const day of sorted) {
        const n = Date.parse(`${day}T00:00:00Z`) / 86_400_000;
        // ISO weeks start on Monday; 1970-01-05 (day 4) was one.
        const week = Math.floor((n - 1 - 4) / 7);
        if (run && n === prev + 1) run += 1;
        else if (run && n === prev + 2 && !rests.has(week)) {
            rests.add(week);
            run += 1;
        } else run = 1;
        longest = Math.max(longest, run);
        prev = n;
    }
    return longest;
}

export interface PassportGame {
    slug: string;
    title: string;
    image: string;
    rounds: number;
    /** The holder's own best score of the year; null for a game without scores. */
    best: number | null;
}

export interface PassportPostcard {
    slug: string;
    image: string;
}

/**
 * Everything a passport shows. Nothing here says who the holder is: no id, email, birth year or
 * real name, no play time, and no comparison with anyone else.
 */
export interface YearPassport {
    year: number;
    /** Rank 1..9 at the end of the year. */
    level: number;
    rounds: number;
    gamesPlayed: number;
    daysPlayed: number;
    /** Times the holder beat their own record. */
    records: number;
    topGames: PassportGame[];
    /** Hành trình stages completed (1..10), own ship or a group's. */
    planets: number[];
    challengeDays: number;
    longestStreak: number;
    /** Bưu thiếp của Chip (doc 129): empty until that feature is live; the page keeps their place. */
    postcards: PassportPostcard[];
    garage: {
        chip: string[];
        vehicle: string;
        paint: string | null;
        decal: string | null;
        parts: string[];
        hullBuilt: number;
        shelf: string[];
        owned: number;
        total: number;
    };
}

/** Why a passport cannot go outside the holder's groups. */
export type PublicBlock = 'sign_in' | 'birth_year' | 'minor';

/** GET /api/player/passport/[year], for its holder. */
export interface MyPassport {
    passport: YearPassport;
    /** The name strangers would see: only a public profile with a self-chosen name has one. */
    name: string | null;
    /** null: sharing outside is allowed. */
    publicBlock: PublicBlock | null;
}

export interface PassportGroup {
    id: string;
    name: string;
    kind: 'FRIENDS' | 'FAMILY';
    members: number;
    canPost: boolean;
    /** The holder's post of this year there, or null. */
    postId: string | null;
}

export interface GroupPassportPost {
    id: string;
    year: number;
    nickname: string;
    mine: boolean;
    /** The holder, the group's owner or a deputy may take it down. */
    canRemove: boolean;
}
