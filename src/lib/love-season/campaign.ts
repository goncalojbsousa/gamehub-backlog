/**
 * Sự kiện "Đêm Giáng Sinh", tên cũ "Mùa Giáng Sinh" (docs/nghiep-vu/28-mua-giang-sinh.md; chủ dự án duyệt 17/12/2026; luật
 * A6). Pure rules, safe on the client: the calendar, the three chapters, what each asks, and the
 * real sky moments that go with them.
 *
 * From 23/12 to the end of the Christmas season (owner, 18/12/2026: renamed and moved from
 * 21/12), one good thing to do together in each of three chapters: light up (Ánh sáng), love by doing (Thương nhau), follow the star (Theo ngôi
 * sao). Everyone is invited, Christian or not. Progress counts what people do, never belief: no
 * question about belief, nothing for religious practice, no verbatim quotation. Free; rewards
 * are badges and decorations only; nothing left to chance; nobody has to be awake at a given minute.
 *
 * The same dates live in SQL (app_private.love_season_start); tests pin both.
 */

import { countedMembers, type ShipKind } from '@/src/lib/journey/stages';

/**
 * Kept as stored: sponsors of the season are saved under this key (EventSponsor.eventSlug).
 * It is not an address: the page lives at SEASON_PATH (English since 19/12/2026, doc 46).
 */
export const SEASON_SLUG = 'mua-giang-sinh';
export const SEASON_PATH = '/events/christmas-season';

/** First and last day, Vietnam time, inclusive. */
export const SEASON_START = '2026-12-23';
export const SEASON_END = '2027-01-10';
/** The home and /events banners show from this day to the last day. */
export const SEASON_ANNOUNCE = '2026-12-18';
/** A chapter is still written as done (from data of its own week) until this day. */
export const DONE_CLOSE = '2027-02-01';

export type ChapterNo = 1 | 2 | 3;
export type ChapterKey = 'light' | 'love' | 'star';

export interface Chapter {
    n: ChapterNo;
    key: ChapterKey;
    /** First and last day, Vietnam time, inclusive. */
    start: string;
    end: string;
    icon: string;
}

export const CHAPTERS: readonly Chapter[] = [
    { n: 1, key: 'light', start: '2026-12-23', end: '2026-12-27', icon: '🕯️' },
    { n: 2, key: 'love', start: '2026-12-28', end: '2027-01-02', icon: '🤝' },
    { n: 3, key: 'star', start: '2027-01-03', end: '2027-01-10', icon: '⭐' },
];
export const CHAPTER_COUNT = CHAPTERS.length;

export const chapterOf = (n: number): Chapter | undefined => CHAPTERS.find((c) => c.n === n);

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const VN = 7 * HOUR;

/** Midnight (Vietnam) at the start of a day. */
export const vnMidnight = (day: string): number => Date.parse(`${day}T00:00:00Z`) - VN;
/** The Vietnam day (YYYY-MM-DD) of an instant. */
export const vnDayAt = (t: number | Date): string => new Date((typeof t === 'number' ? t : t.getTime()) + VN).toISOString().slice(0, 10);
export const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** The instant a chapter opens; chapter 4 is the end of the event. */
export function chapterStartMs(n: number): number {
    if (n > CHAPTER_COUNT) return vnMidnight(addDays(SEASON_END, 1));
    return vnMidnight(chapterOf(n)!.start);
}
export const chapterEndMs = (n: number): number => chapterStartMs(n + 1);
export const doneCloseMs = (): number => vnMidnight(DONE_CLOSE);

export type SeasonPhase = 'before' | 'live' | 'ended';
export type ChapterPhase = 'locked' | 'live' | 'past';

export function seasonPhase(now: number): SeasonPhase {
    if (now < chapterStartMs(1)) return 'before';
    if (now >= chapterStartMs(CHAPTER_COUNT + 1)) return 'ended';
    return 'live';
}

export function chapterPhase(n: number, now: number): ChapterPhase {
    if (now < chapterStartMs(n)) return 'locked';
    if (now < chapterEndMs(n)) return 'live';
    return 'past';
}

export function currentChapter(now: number): Chapter | null {
    return CHAPTERS.find((c) => chapterPhase(c.n, now) === 'live') ?? null;
}

/** The banners show from the announcement to the last day (Vietnam days). */
export function bannerVisible(today: string): boolean {
    return today >= SEASON_ANNOUNCE && today <= SEASON_END;
}

/** The teaser of Tết shows once the event ends, or once all three chapters are done. */
export const tetTeaser = (now: number, done: readonly boolean[]): boolean => now >= chapterStartMs(CHAPTER_COUNT + 1) || allDone(done);

// ── Chapter 1 · Ánh sáng: thắp sáng ngôi sao và đèn trên hành tinh ───────────

/** A round of any game is a spark; at most this many a person a Vietnam day, so nobody has to grind. */
export const SPARKS_PER_DAY = 3;
/** Sparks needed per counted member: a group counts 2..6 people, a player alone 1. */
export const SPARKS_PER_MEMBER = 10;

export const fireTarget = (kind: ShipKind, members: number): number => SPARKS_PER_MEMBER * countedMembers(kind, members);

export interface DayRounds {
    playerId: string;
    /** Vietnam day, YYYY-MM-DD. */
    day: string;
    rounds: number;
}

/** Sparks of chapter 1: each person's rounds, capped per day, inside 21–27/12 only. */
export function sparks(rows: readonly DayRounds[]): number {
    const c = chapterOf(1)!;
    let total = 0;
    for (const r of rows) {
        if (r.day < c.start || r.day > c.end) continue;
        total += Math.min(SPARKS_PER_DAY, Math.max(0, Math.floor(r.rounds)));
    }
    return total;
}

export function sparksOn(rows: readonly DayRounds[], playerId: string, day: string): number {
    return sparks(rows.filter((r) => r.playerId === playerId && r.day === day));
}

// ── Chapter 2 · Thương nhau: bằng việc làm ──────────────────────────────────

/**
 * What a ship did during 28/12–02/01. Each part is something done, worth one step:
 *  - a member who tried a game they never played before: one step each;
 *  - two members of the group played the same game on the same day ("chơi cùng nhau"): one step;
 *  - a relative or friend who actually joined the group: one step, once per group however many
 *    joined (inviting many people is never rewarded).
 */
export interface LoveParts {
    membersTriedNew: number;
    playedTogether: number;
    newMembers: number;
}

export function loveSteps(p: LoveParts): number {
    return Math.max(0, p.membersTriedNew) + (p.playedTogether > 0 ? 1 : 0) + (p.newMembers > 0 ? 1 : 0);
}

/** Steps needed: a player alone 1; a group 2 or 3 (never more than its counted members). */
export function loveNeed(kind: ShipKind, members: number): number {
    if (kind === 'PLAYER') return 1;
    return Math.min(3, countedMembers(kind, members));
}

// ── Chapter 3 · Theo ngôi sao: 3 tin, 1 tin sai ─────────────────────────────

export const QUIZ_DAYS = 8;
export const QUIZ_DAYS_NEED = 5;

export function quizDays(): string[] {
    const c = chapterOf(3)!;
    return Array.from({ length: QUIZ_DAYS }, (_, i) => addDays(c.start, i));
}

/** Distinct chapter-3 days among answers (members of a group pool their days). */
export function daysTakenPart(answerDays: readonly string[]): number {
    const days = new Set(quizDays());
    return new Set(answerDays.filter((d) => days.has(d))).size;
}

// ── Done ────────────────────────────────────────────────────────────────────

/** A player's chapters: done once their own ship or any group they are in completed it. */
export function chaptersOf(ships: readonly (readonly boolean[])[]): [boolean, boolean, boolean] {
    const any = (i: number) => ships.some((s) => Boolean(s[i]));
    return [any(0), any(1), any(2)];
}

export const doneCount = (done: readonly boolean[]): number => done.filter(Boolean).length;
export const allDone = (done: readonly boolean[]): boolean => done.length === CHAPTER_COUNT && done.every(Boolean);

/** The decoration of a group with the three chapters (cosmetic, nothing to buy or draw). */
export const SEASON_DECOR = { id: 'season_star', icon: '⭐' } as const;

/** The orbit lab of another session, linked from chapter 3. */
export const ORBIT_LAB_PATH = '/journey/system/lab';
/** After the event: Tết (the annular eclipse of the night of mùng 1, from src/lib/astro). */
export const TET_EVENT_PATH = '/events/lunar-new-year-2027';
