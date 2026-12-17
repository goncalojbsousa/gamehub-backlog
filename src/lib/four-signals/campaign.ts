/**
 * Chiến dịch "Bốn tín hiệu" (docs/nghiep-vu/28-chien-dich-bon-tin-hieu.md; chủ dự án duyệt
 * 17/12/2026). Pure rules, safe on the client: the calendar, the four words, what each chapter
 * asks, and the sky appointments that go with it.
 *
 * Đêm Đông chí, Chíp bắt được một tín hiệu lạ gồm 4 mảnh; mỗi tuần nhóm giải mã một mảnh (một chữ).
 * Tuần cuối 4 chữ ghép quanh dấu "?", và ngày 14/01 dấu "?" thành một câu hỏi khoa học thật.
 *
 * Free; rewards are badges and decorations only; nothing left to chance: everyone who does enough decodes the
 * word. Being awake at a sky moment is never needed to finish a chapter (children included);
 * the late-night appointments are optional and already have their own "Tôi đã ở đó" badge.
 *
 * The same dates live in SQL (app_private.four_signals_start); tests pin both.
 */

import { countedMembers, type ShipKind } from '@/src/lib/journey/stages';

export const CAMPAIGN_SLUG = 'bon-tin-hieu';
export const CAMPAIGN_PATH = `/events/${CAMPAIGN_SLUG}`;

/** First and last day, Vietnam time, inclusive. */
export const CAMPAIGN_START = '2026-12-21';
export const CAMPAIGN_END = '2027-01-17';
/** The home and /events banners show from this day (the campaign is announced) to the last day. */
export const CAMPAIGN_ANNOUNCE = '2026-12-18';
/** Decodes are still written (from data of each chapter's own week) until this instant. */
export const DECODE_CLOSE = '2027-02-01';

/** The question mark becomes a question on this day. */
export const FERMI_DAY = '2027-01-14';

export type ChapterNo = 1 | 2 | 3 | 4;
export type ChapterKey = 'survival' | 'expansion' | 'doubt' | 'boom';

export interface Chapter {
    n: ChapterNo;
    key: ChapterKey;
    /** The decoded word, Vietnamese (the same in every language: it is the signal itself). */
    word: string;
    /** First and last day, Vietnam time, inclusive. */
    start: string;
    end: string;
    icon: string;
    /** Corner of the diagram: top-left, top-right, bottom-left, bottom-right. */
    corner: 'tl' | 'tr' | 'bl' | 'br';
}

export const CHAPTERS: readonly Chapter[] = [
    { n: 1, key: 'survival', word: 'Sinh tồn', start: '2026-12-21', end: '2026-12-27', icon: '🔥', corner: 'tl' },
    { n: 2, key: 'expansion', word: 'Mở rộng', start: '2026-12-28', end: '2027-01-03', icon: '🌱', corner: 'tr' },
    { n: 3, key: 'doubt', word: 'Chuỗi nghi ngờ', start: '2027-01-04', end: '2027-01-10', icon: '🔎', corner: 'bl' },
    { n: 4, key: 'boom', word: 'Bùng nổ công nghệ', start: '2027-01-11', end: '2027-01-17', icon: '🚀', corner: 'br' },
];

export const chapterOf = (n: number): Chapter | undefined => CHAPTERS.find((c) => c.n === n);

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const VN = 7 * HOUR;

/** Midnight (Vietnam) at the start of a day. */
export const vnMidnight = (day: string): number => Date.parse(`${day}T00:00:00Z`) - VN;
/** The Vietnam day (YYYY-MM-DD) of an instant. */
export const vnDayAt = (t: number | Date): string => new Date((typeof t === 'number' ? t : t.getTime()) + VN).toISOString().slice(0, 10);
export const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** The instant a chapter opens; chapter 5 is the end of the campaign. */
export function chapterStartMs(n: number): number {
    if (n >= 5) return vnMidnight(addDays(CAMPAIGN_END, 1));
    return vnMidnight(chapterOf(n)!.start);
}
export const chapterEndMs = (n: number): number => chapterStartMs(n + 1);
export const decodeCloseMs = (): number => vnMidnight(DECODE_CLOSE);

export type CampaignPhase = 'before' | 'live' | 'ended';
export type ChapterPhase = 'locked' | 'live' | 'past';

export function campaignPhase(now: number): CampaignPhase {
    if (now < chapterStartMs(1)) return 'before';
    if (now >= chapterStartMs(5)) return 'ended';
    return 'live';
}

export function chapterPhase(n: number, now: number): ChapterPhase {
    if (now < chapterStartMs(n)) return 'locked';
    if (now < chapterEndMs(n)) return 'live';
    return 'past';
}

/** The chapter running now (null before and after the campaign). */
export function currentChapter(now: number): Chapter | null {
    return CHAPTERS.find((c) => chapterPhase(c.n, now) === 'live') ?? null;
}

/** The banners show from the announcement to the last day (Vietnam days). */
export function bannerVisible(today: string): boolean {
    return today >= CAMPAIGN_ANNOUNCE && today <= CAMPAIGN_END;
}

/** Whether the "?" has become the question (14/01 onwards, Vietnam time). */
export const fermiOpen = (now: number): boolean => now >= vnMidnight(FERMI_DAY);

/** The teaser of the next signal (Tết) shows once the campaign ends, or once all four words are decoded. */
export const tetTeaser = (now: number, letters: readonly boolean[]): boolean => now >= chapterStartMs(5) || (letters.length === 4 && letters.every(Boolean));

// ── Chapter 1 · Sinh tồn: giữ ngọn lửa qua đêm dài nhất ──────────────────────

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

/** Sparks of one person, per day (the bar under "Hôm nay bạn góp …"). */
export function sparksOn(rows: readonly DayRounds[], playerId: string, day: string): number {
    return sparks(rows.filter((r) => r.playerId === playerId && r.day === day));
}

// ── Chapter 2 · Mở rộng ─────────────────────────────────────────────────────

/**
 * What a ship did during 28/12–03/01. Every part is something that happened, worth one step:
 *  - a member who opened something new for themselves (a game never played before, or a stage of
 *    their own ship) counts one step each;
 *  - the group's Earth opened at least one new entry: one step;
 *  - the group's ship completed a stage: one step;
 *  - a new member who actually joined the group: one step, once per group, however many joined
 *    (inviting many people is never rewarded).
 */
export interface ExpansionParts {
    membersExpanded: number;
    earthOpened: number;
    groupStages: number;
    newMembers: number;
}

export function expansionSteps(p: ExpansionParts): number {
    return Math.max(0, p.membersExpanded) + (p.earthOpened > 0 ? 1 : 0) + (p.groupStages > 0 ? 1 : 0) + (p.newMembers > 0 ? 1 : 0);
}

/** Steps needed: a player alone 1; a group 2 or 3 (never more than its counted members). */
export function expansionNeed(kind: ShipKind, members: number): number {
    if (kind === 'PLAYER') return 1;
    return Math.min(3, countedMembers(kind, members));
}

// ── Chapter 3 · Chuỗi kiểm chứng ────────────────────────────────────────────

/** Days of 04–10/01 a ship took part on (right or wrong: taking part is what counts). */
export const QUIZ_DAYS = 7;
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

// ── Letters ─────────────────────────────────────────────────────────────────

/**
 * A player's four letters: a word is theirs once their own ship or any group they are in decoded
 * it (chapter 4: once they have the "Nhà quỹ đạo" badge, see ./orbit-badge.ts).
 */
export function lettersOf(ships: readonly (readonly boolean[])[], own4: boolean): [boolean, boolean, boolean, boolean] {
    const any = (i: number) => ships.some((s) => Boolean(s[i]));
    return [any(0), any(1), any(2), own4 || any(3)];
}

export const letterCount = (letters: readonly boolean[]): number => letters.filter(Boolean).length;

/** The final badge and the group decoration: all four words. */
export const allFour = (letters: readonly boolean[]): boolean => letters.length === 4 && letters.every(Boolean);

/** Decoration a group's Earth gets once the group has the four words (cosmetic, nothing to buy or draw). */
export const SIGNAL_DECOR = { id: 'signal_dish', icon: '📡' } as const;

// ── Links of chapter 4 (made by the "Tuần lễ Ba Vật Thể" week) ──────────────

export const THREE_BODY_EVENT_PATH = '/events/tuan-le-ba-vat-the';
export const ORBIT_LAB_PATH = '/journey/system/lab';
/** The answer box of the 14/01 question lives on the week's page. */
export const FERMI_ANSWER_PATH = `${THREE_BODY_EVENT_PATH}#cau-hoi`;
/** The next signal: Tết (the annular eclipse of the night of mùng 1, from src/lib/astro). */
export const TET_EVENT_PATH = '/events/lunar-new-year-2027';
