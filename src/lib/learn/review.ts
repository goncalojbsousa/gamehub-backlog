/**
 * When to look at a note again: Leitner boxes with growing gaps (docs/research/game-plan-chuan-hoc-tap-2026-12.md).
 * "Nhớ rồi" moves a note one box on, "Cần xem thêm" sends it back to the first. Written for Game9K, no library.
 * Pure: the page, the server and the tests share it. Nothing is ever overdue: a note waits until it is opened.
 */
import { splitKey, type NoteBook } from './notes';

/** TrackEvent of one look back: { gameSlug, note, step }. No answer text, no score. */
export const REVIEW_EVENT = 'learn_review';
/** Days until the next look, by box. */
export const GAPS = [1, 3, 7, 16, 35] as const;
/** Notes offered at one time: about five minutes. */
export const REVIEW_SIZE = 3;

export interface ReviewState {
    step: number;
    /** ISO time of the last look. */
    at: string;
}
export type ReviewBook = Record<string, ReviewState>;

const DAY = 86_400_000;
const VN = 7 * 3_600_000;
/** Whole days in Vietnam, so "ngày mai" starts at midnight there and not 24 hours later. */
const dayOf = (ms: number): number => Math.floor((ms + VN) / DAY);
const cleanStep = (n: unknown): number => Math.min(GAPS.length - 1, Math.max(0, Math.trunc(Number(n)) || 0));

/** Noon in Vietnam of the day the note comes back, in ms: safe to print as a date. */
export function dueAt(state: ReviewState): number {
    return (dayOf(Date.parse(state.at)) + GAPS[cleanStep(state.step)]) * DAY + DAY / 2 - VN;
}
export const isDue = (state: ReviewState, now: number): boolean => dayOf(dueAt(state)) <= dayOf(now);

export function afterReview(state: ReviewState | undefined, remembered: boolean, now: number): ReviewState {
    return { step: remembered ? cleanStep((state?.step ?? 0) + 1) : 0, at: new Date(now).toISOString() };
}

/** Two devices: the later look counts. */
export function mergeReviews(...books: readonly (ReviewBook | null | undefined)[]): ReviewBook {
    const out: ReviewBook = {};
    for (const book of books)
        for (const [key, s] of Object.entries(book ?? {})) {
            if (!splitKey(key) || !s || Number.isNaN(Date.parse(s.at))) continue;
            if (!out[key] || s.at > out[key].at) out[key] = { step: cleanStep(s.step), at: s.at };
        }
    return out;
}

/** Every note of the notebook has a place in the schedule: one never looked at again counts from the day it was met. */
export function schedule(notes: NoteBook, reviews: ReviewBook, now: number, first: (game: string) => boolean = () => false): { due: string[]; next: number | null } {
    const all = Object.entries(notes)
        .filter(([key]) => splitKey(key))
        .map(([key, met]) => ({ key, state: reviews[key] ?? { step: 0, at: met } }));
    const due = all.filter((n) => isDue(n.state, now)).sort((a, b) => Number(first(splitKey(b.key)!.game)) - Number(first(splitKey(a.key)!.game)) || dueAt(a.state) - dueAt(b.state) || a.key.localeCompare(b.key));
    const later = all.filter((n) => !isDue(n.state, now)).map((n) => dueAt(n.state));
    return { due: due.map((n) => n.key), next: later.length ? Math.min(...later) : null };
}

/** The days a finished plan is worth playing again, counted from the day it was finished. */
export function planDays(finished: number): number[] {
    let day = dayOf(finished);
    return GAPS.slice(0, 4).map((gap) => (day += gap) * DAY + DAY / 2 - VN);
}
