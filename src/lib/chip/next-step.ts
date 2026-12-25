/**
 * Chip hoa tiêu · one next step on the result card (docs/nghiep-vu/49-chip-hoa-tieu.md).
 *
 * Like a watch on a driver's wrist showing only the next turn: between two
 * rounds Chip offers exactly one line and one button. Never during a round,
 * never by itself (no auto-start, no countdown, no extra buttons).
 *
 * Pure rules, so the play screen and tests/player/chip-navigator.test.ts agree.
 * Order of priority:
 *   1. time: an under-18 limit near or reached, or a long stretch → a break;
 *   2. a record close at hand (gap ≤ 20% of the record, never after a 0-point round);
 *   3. today's challenge, not played yet;
 *   4. one game to try: on the shelf, right for the player's age, not removed.
 * Only data already on the device or from existing APIs; nothing new is stored.
 */

import { LORE_REMOVED_IDS, REMOVED_GAME_IDS } from '@/src/data/playcombo';
import { RETIRED_OWN_GAMES } from '@/src/data/own-game-rules';

/** Under 18: say "nearly enough for today" when this little is left. */
export const LIMIT_NOTE_MS = 15 * 60_000;
/** Anyone: after this much continuous play, Chip suggests resting the eyes. */
export const REST_AFTER_MS = 45 * 60_000;
/** A record is "close" when the gap is at most this share of it. */
export const RECORD_NEAR_SHARE = 0.2;
/** Unknown age (guest, or an account without a birth year): the general shelf's rating. */
export const UNKNOWN_AGE_MAX = 12;

export interface NextStepGame {
    id: string;
    title: string;
    image?: string;
    /** The game's minimum age (src/data/age-ratings.ts). Unknown counts as 18. */
    age?: number;
}

export type NextStep =
    | { kind: 'limitHit' }
    | { kind: 'limit' }
    | { kind: 'rest' }
    | { kind: 'record'; gap: number; lowerIsBetter: boolean }
    | { kind: 'daily'; game: NextStepGame; minutes: number | null }
    | { kind: 'suggest'; game: NextStepGame };

export interface RoundFacts {
    score: number | null;
    best: number | null;
    previousBest: number | null;
    personalBest: boolean;
}

export interface TimeFacts {
    /** The under-18 limit stopped play (time-guard state "hit"). */
    hit: boolean;
    /** Under 18 with a known limit: time left today (ms), else null. */
    leftMs: number | null;
    /** Continuous play in this game (PlayClock), any player. */
    continuousMs: number;
    /** Chip's eye-rest line is showing for a guest of unknown age (time-guard state "nudge", doc 50). */
    breakDue: boolean;
}

export interface DailyFacts {
    game: NextStepGame;
    /** Rounds of today's challenge game this player has today (0 = not played). */
    played: boolean;
    /** Minutes when the goal is "play N minutes", else null. */
    minutes: number | null;
}

/** Rules 1 and 2: known as soon as the round ends, without any request. */
export function earlyStep(input: { round: RoundFacts; lowerIsBetter?: boolean; time: TimeFacts }): NextStep | null {
    const { time, round } = input;
    if (time.hit) return { kind: 'limitHit' };
    if (time.leftMs !== null && time.leftMs <= LIMIT_NOTE_MS) return { kind: 'limit' };
    if (time.breakDue || time.continuousMs >= REST_AFTER_MS) return { kind: 'rest' };
    const gap = recordGap(round, input.lowerIsBetter ?? false);
    return gap === null ? null : { kind: 'record', gap, lowerIsBetter: input.lowerIsBetter ?? false };
}

/**
 * How far this round is from the record, when the record is close enough to
 * name. Null for a new record, no score, a 0-point round or a far record.
 */
export function recordGap(round: RoundFacts, lowerIsBetter: boolean): number | null {
    const { score, best } = round;
    if (score === null || score === 0 || best === null || best <= 0 || round.personalBest) return null;
    const gap = lowerIsBetter ? score - best : best - score;
    if (gap <= 0) return null;
    return gap <= best * RECORD_NEAR_SHARE ? gap : null;
}

/** The oldest game age the player may be offered: their own age when known, else the general shelf's. */
export function maxAgeFor(age: number | null): number {
    return age ?? UNKNOWN_AGE_MAX;
}

/** A game taken off the shelf: removed (A1/A2), unverified lore (A8) or a retired own game. */
export function isGoneGame(id: string): boolean {
    return REMOVED_GAME_IDS.has(id) || LORE_REMOVED_IDS.has(id) || RETIRED_OWN_GAMES.has(id);
}

/**
 * Rules 3 and 4, once today's challenge is known (or failed to load: null).
 * `isGone` says a game is off the shelf (removed, retired, hidden).
 */
export function laterStep(input: {
    gameSlug: string;
    daily: DailyFacts | null;
    candidates: readonly NextStepGame[];
    maxAge: number;
    isGone: (id: string) => boolean;
}): NextStep | null {
    const fits = (g: NextStepGame) => g.id !== input.gameSlug && !input.isGone(g.id) && (g.age ?? 18) <= input.maxAge;
    const d = input.daily;
    if (d && !d.played && fits(d.game)) return { kind: 'daily', game: d.game, minutes: d.minutes };
    const pick = input.candidates.find(fits);
    return pick ? { kind: 'suggest', game: pick } : null;
}

/** All four rules at once (tests, and the doc's examples). */
export function chooseNextStep(input: Parameters<typeof earlyStep>[0] & Parameters<typeof laterStep>[0]): NextStep | null {
    return earlyStep(input) ?? laterStep(input);
}

/**
 * The player's age in full years, when known: an account's birth year first;
 * else the answer a guest gave on this device ("Hỏi tuổi khách", doc 50:
 * play-game-frame passes `guard.guestAge`, set for an under-18 band only).
 */
export function knownAge(accountAge: number | null | undefined, guestAge: number | null = null): number | null {
    if (typeof accountAge === 'number' && Number.isFinite(accountAge)) return accountAge;
    return typeof guestAge === 'number' && Number.isFinite(guestAge) ? guestAge : null;
}
