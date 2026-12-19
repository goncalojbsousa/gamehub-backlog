/**
 * Where the player is in Chip's messages, kept on the device (localStorage), and
 * the rules that open the next day. Pure functions plus two small storage
 * helpers; the chat launcher imports this to show its dot, so it holds no words.
 *
 * Rules (docs/nghiep-vu/31-dien-thoai-cua-chip.md):
 * - Day 1 is open from the first visit.
 * - Day n + 1 opens on any Vietnam calendar day after the one on which day n was
 *   answered. A day away loses nothing and resets nothing: the player carries on
 *   from where they stopped (P6, no streak pressure).
 * - An answer is final, like a message once sent.
 */

import { isChipChoice, isChipDay, CHIP_DAY_COUNT, type ChipChoice } from './days';

export const CHIP_STORE = 'g9k:chip:v1';

export interface ChipDayState {
    choice: ChipChoice;
    /** Vietnam day (YYYY-MM-DD) the answer was given. */
    on: string;
    /**
     * Where the mission game stood in "recently played" when the day was answered:
     * -1 when it was not there. Used to tell a new play from an old one.
     */
    base: number;
    /** The mission game was played after the day was answered. */
    played?: boolean;
}

export interface ChipState {
    days: Record<number, ChipDayState>;
}

export const emptyChipState = (): ChipState => ({ days: {} });

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Whatever is stored, as a valid state: unknown or broken entries are dropped. */
export function parseChipState(raw: string | null): ChipState {
    if (!raw) return emptyChipState();
    try {
        const data = JSON.parse(raw) as { days?: Record<string, unknown> };
        const days: Record<number, ChipDayState> = {};
        for (const [key, value] of Object.entries(data?.days ?? {})) {
            const n = Number(key);
            const v = value as Partial<ChipDayState> | null;
            if (!isChipDay(n) || !v || !isChipChoice(v.choice) || typeof v.on !== 'string' || !DAY_RE.test(v.on)) continue;
            days[n] = { choice: v.choice, on: v.on, base: Number.isInteger(v.base) ? (v.base as number) : -1, ...(v.played ? { played: true } : {}) };
        }
        // Days are answered in order: keep the unbroken run from day 1.
        const kept: Record<number, ChipDayState> = {};
        for (let n = 1; n <= CHIP_DAY_COUNT && days[n]; n += 1) kept[n] = days[n];
        return { days: kept };
    } catch {
        return emptyChipState();
    }
}

export function readChipState(): ChipState {
    try {
        return parseChipState(window.localStorage.getItem(CHIP_STORE));
    } catch {
        return emptyChipState();
    }
}

export function writeChipState(state: ChipState): void {
    try {
        window.localStorage.setItem(CHIP_STORE, JSON.stringify(state));
    } catch {
        /* private mode: the messages still work for this visit */
    }
}

/** Number of days answered (they always run 1..done). */
export const answeredDays = (state: ChipState) => Object.keys(state.days).length;

export type ChipToday =
    /** Day `n` is waiting to be read. */
    | { kind: 'open'; n: number }
    /** Day `n` was answered today; the next one opens tomorrow. */
    | { kind: 'wait'; n: number }
    /** All days answered. */
    | { kind: 'done' };

export function chipToday(state: ChipState, today: string): ChipToday {
    const done = answeredDays(state);
    if (done >= CHIP_DAY_COUNT) return { kind: 'done' };
    if (done === 0) return { kind: 'open', n: 1 };
    const last = state.days[done];
    return last.on < today ? { kind: 'open', n: done + 1 } : { kind: 'wait', n: done };
}

/** The launcher shows a dot while a day is waiting to be read. */
export const hasNewChipMessage = (state: ChipState, today: string) => chipToday(state, today).kind === 'open';

/** Record an answer for day `n` (only the next unanswered day; answers are final). */
export function answer(state: ChipState, n: number, choice: ChipChoice, today: string, base: number): ChipState {
    if (n !== answeredDays(state) + 1 || chipToday(state, today).kind !== 'open') return state;
    return { days: { ...state.days, [n]: { choice, on: today, base } } };
}

/**
 * Did the player play the mission game after answering? "Recently played" keeps
 * ids newest first, so a play shows as the game appearing (it was not there) or
 * moving to the front (it was further back). A game that was already first and
 * is played again cannot be told apart; the card then simply stays unmarked.
 */
export function missionPlayed(day: ChipDayState, game: string, recent: readonly string[]): boolean {
    if (day.played) return true;
    const now = recent.indexOf(game);
    if (now < 0) return false;
    return day.base < 0 || (day.base > 0 && now === 0);
}

/** Mark newly played missions. Returns the same object when nothing changed. */
export function markPlayed(state: ChipState, gameOf: (n: number) => string | undefined, recent: readonly string[]): ChipState {
    let changed = false;
    const days = { ...state.days };
    for (const [key, day] of Object.entries(state.days)) {
        const game = gameOf(Number(key));
        if (!day.played && game && missionPlayed(day, game, recent)) {
            days[Number(key)] = { ...day, played: true };
            changed = true;
        }
    }
    return changed ? { days } : state;
}
