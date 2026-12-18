import type { TranslationKey } from '@/src/constants/translations';
/**
 * XP / HP rules — the single source of truth for every number the gamification
 * layer hands out.
 *
 * The rules are deliberately small and boring, and they all reward *showing up
 * or finishing something*, never raw screen time:
 *
 *   - GAME_STARTED      +5 XP   (moving a game to "Đang chơi")
 *   - GAME_COMPLETED    +30 XP  + HP refill (moving a game to "Đã hoàn thành")
 *   - REVIEW_CREATED    +10 XP  (writing a review)
 *   - THINKING_GAME_PLAYED +2 XP (opening a puzzle / strategy arcade game)
 *
 * One event costs something instead of paying: SESSION_ABANDONED (leaving a
 * thinking game after at least two minutes without changing its status) takes
 * one heart. It pays no XP and does not touch the streak.
 *
 * Caps and idempotency are enforced in the database (see `award.ts`), this file
 * only describes *what* an event is worth when the caps allow it.
 */

export type GamificationEventType =
    | 'GAME_STARTED'
    | 'GAME_COMPLETED'
    | 'REVIEW_CREATED'
    | 'THINKING_GAME_PLAYED'
    | 'SESSION_ABANDONED';

export interface EventRule {
    type: GamificationEventType;
    xp: number;
    /** HP change on award; positive values refill, 0 leaves HP alone. */
    hpDelta: number;
    /** Maximum number of times this event can award XP per UTC day. */
    dailyCap: number | null;
    /** Maximum number of times this event can award XP per lifetime (per game). */
    lifetimeCapPerGame: boolean;
    /** True when the event targets a game (so the cap keys are per game). */
    perGame: boolean;
    /** Docs shown publicly on GET /api/gamification/rules. */
    description: string;
}

export const EVENT_RULES: Record<GamificationEventType, EventRule> = {
    GAME_STARTED: {
        type: 'GAME_STARTED',
        xp: 5,
        hpDelta: 0,
        dailyCap: null,
        lifetimeCapPerGame: false,
        perGame: true,
        description: 'Started playing a game (status → Playing). Once per game per UTC day.',
    },
    GAME_COMPLETED: {
        type: 'GAME_COMPLETED',
        xp: 30,
        hpDelta: 5,
        dailyCap: null,
        lifetimeCapPerGame: true,
        perGame: true,
        description: 'Completed a game (status → Played). Once per game, forever. Refills HP.',
    },
    REVIEW_CREATED: {
        type: 'REVIEW_CREATED',
        xp: 10,
        hpDelta: 0,
        dailyCap: null,
        lifetimeCapPerGame: true,
        perGame: true,
        description: 'Wrote a review for a game. Once per game.',
    },
    THINKING_GAME_PLAYED: {
        type: 'THINKING_GAME_PLAYED',
        xp: 2,
        hpDelta: 0,
        dailyCap: 10,
        lifetimeCapPerGame: false,
        perGame: true,
        description: 'Played a thinking game from the arcade (puzzle, match-3, memory, quiz, 2048). Max 10/day.',
    },
    SESSION_ABANDONED: {
        type: 'SESSION_ABANDONED',
        xp: 0,
        hpDelta: -1,
        dailyCap: 5,
        lifetimeCapPerGame: false,
        perGame: true,
        description:
            'Left a thinking game after playing it without changing its status (2+ minutes). Costs 1 HP, never below 0. Once per game per UTC day, max 5/day.',
    },
};

// ---------------------------------------------------------------------------
// HP
// ---------------------------------------------------------------------------

export const MAX_HP = 5;
/** One heart regenerates every 30 minutes. */
export const HP_REGEN_MINUTES = 30;
/** One heart is lost for every full UTC day with no activity (floor 0). */
export const HP_IDLE_DECAY_PER_DAY = 1;
/** A session shorter than this is a peek, not an abandoned round. */
export const ABANDON_MIN_DWELL_MS = 2 * 60_000;
/**
 * The client only *reports* a dwell time; the server never trusts it. To cost a
 * heart the ledger must also hold the matching THINKING_GAME_PLAYED award from
 * this device session (at least 2 minutes before the report, same UTC day) —
 * so a forged `dwellSeconds: 9999` without having opened the game pays nothing.
 */
export const ABANDON_MIN_DWELL_SECONDS = ABANDON_MIN_DWELL_MS / 1000;

/**
 * HP after regeneration at `now`.
 *
 * HP only ever goes up here: the stored value is `hp` at `hpUpdatedAt`, and
 * every elapsed full 30-minute window adds one heart, capped at MAX_HP. The UI
 * shows the result; a real change is written back lazily on the next read so
 * the table does not need a cron job.
 */
export function regenerateHp(
    hp: number,
    hpUpdatedAt: Date,
    now: Date = new Date()
): { hp: number; hpUpdatedAt: Date } {
    const clamped = Math.max(0, Math.min(MAX_HP, Math.floor(hp)));
    if (clamped >= MAX_HP) {
        return { hp: MAX_HP, hpUpdatedAt: now };
    }
    const elapsedMs = Math.max(0, now.getTime() - hpUpdatedAt.getTime());
    const gained = Math.floor(elapsedMs / (HP_REGEN_MINUTES * 60_000));
    if (gained <= 0) return { hp: clamped, hpUpdatedAt };

    const next = Math.min(MAX_HP, clamped + gained);
    // Move the anchor forward by the windows actually consumed so the partial
    // window toward the next heart is not thrown away.
    const consumedMs = gained * HP_REGEN_MINUTES * 60_000;
    return { hp: next, hpUpdatedAt: next >= MAX_HP ? now : new Date(hpUpdatedAt.getTime() + consumedMs) };
}

/**
 * Whole UTC days that passed with no activity at all.
 *
 * `lastActiveDay` is the UTC day of the last XP event. Being active yesterday
 * means today is not a skipped day yet, so the gap only counts from the day
 * *before* today: last = Dec 10, today = Dec 13 -> Dec 11 and Dec 12 were
 * skipped -> 2.
 */
export function skippedDays(lastActiveDay: Date | null, now: Date = new Date()): number {
    if (!lastActiveDay) return 0;
    const last = Date.parse(`${utcDayKey(lastActiveDay)}T00:00:00.000Z`);
    const today = Date.parse(`${utcDayKey(now)}T00:00:00.000Z`);
    const diffDays = Math.round((today - last) / 86_400_000);
    return Math.max(0, diffDays - 1);
}

/**
 * Bring stored HP up to date at `now`: regenerate first (so an idle gap does
 * not also swallow the regeneration the player already earned), then charge the
 * skipped-day decay, then move the anchor to `now` if anything decayed.
 *
 * Used by every read and every award so the stored value is only ever a cache
 * of this calculation.
 */
export function materialiseHp(
    hp: number,
    hpUpdatedAt: Date,
    lastActiveDay: Date | null,
    now: Date = new Date()
): { hp: number; hpUpdatedAt: Date; decayedDays: number } {
    const regenerated = regenerateHp(hp, hpUpdatedAt, now);
    const skipped = skippedDays(lastActiveDay, now);
    if (skipped <= 0) {
        return { hp: regenerated.hp, hpUpdatedAt: regenerated.hpUpdatedAt, decayedDays: 0 };
    }
    const decayed = Math.max(0, regenerated.hp - skipped * HP_IDLE_DECAY_PER_DAY);
    return { hp: decayed, hpUpdatedAt: now, decayedDays: skipped };
}

// ---------------------------------------------------------------------------
// Levels
// ---------------------------------------------------------------------------

/**
 * "Con đường Gieo Sáng" (owner 18/12/2026): nine levels, and each level number
 * is paired with one title (`level.title.<n>`, shown as "Cấp 3 · Người Tập Sự").
 * One system only: the number and the title always move together. The floors
 * keep the old square curve's shape (fast early, slow later); level 9 has no
 * ceiling and a level is never taken back (XP never goes down).
 */
export const LEVEL_FLOORS = [0, 100, 400, 1225, 2500, 4900, 9025, 15625, 25600] as const;
export const MAX_LEVEL = LEVEL_FLOORS.length;

export function levelForXp(totalXp: number): number {
    let level = 1;
    for (let i = 1; i < LEVEL_FLOORS.length; i++) if (totalXp >= LEVEL_FLOORS[i]) level = i + 1;
    return level;
}

/** XP required to reach a given level (inverse of `levelForXp`); Infinity past the last level. */
export function xpForLevel(level: number): number {
    if (level <= 1) return 0;
    return level > MAX_LEVEL ? Number.POSITIVE_INFINITY : LEVEL_FLOORS[level - 1];
}

/** The i18n key of a level's title ("Hạt Giống" … "Người Gieo Ánh Sáng"). */
export const levelTitleKey = (level: number) => `level.title.${Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)))}` as TranslationKey;

/** Progress toward the next level, for a progress bar. */
export function levelProgress(totalXp: number): {
    level: number;
    xpIntoLevel: number;
    xpForNextLevel: number;
    progress: number;
} {
    const level = levelForXp(totalXp);
    const floor = xpForLevel(level);
    const into = Math.max(0, totalXp - floor);
    // The last level has no next one: the bar stays full.
    if (level >= MAX_LEVEL) return { level, xpIntoLevel: into, xpForNextLevel: floor, progress: 1 };
    const next = xpForLevel(level + 1);
    const span = Math.max(1, next - floor);
    return {
        level,
        xpIntoLevel: into,
        xpForNextLevel: next,
        progress: Math.min(1, into / span),
    };
}

// ---------------------------------------------------------------------------
// Thinking games
// ---------------------------------------------------------------------------

/**
 * Arcade categories that count as "games that develop thinking".
 *
 * These are the categories where the game is a puzzle or a strategy problem
 * rather than reflexes: puzzle, match-3, memory, quiz and
 * 2048. A game from one of these shelves is what the THINKING_GAME_PLAYED
 * event is for; everything else in the arcade still tracks, it just does not
 * pay XP for opening.
 */
export const THINKING_CATEGORIES = new Set([
    'puzzle',
    'match3',
    'memory',
    'mahjong',
    'cards',
    'quiz',
    '2048',
]);

export function isThinkingGame(category: string): boolean {
    return THINKING_CATEGORIES.has(category);
}

// ---------------------------------------------------------------------------
// Family participation
// ---------------------------------------------------------------------------

/** One participation point per game per UTC day ... */
export const PARTICIPATION_POINTS_PER_GAME_DAY = 1;
/** ... and at most this many participation points per player per UTC day. */
export const PARTICIPATION_DAILY_CAP = 10;

/** UTC day key (`YYYY-MM-DD`) used for every daily cap and streak. */
export function utcDayKey(date: Date = new Date()): string {
    return date.toISOString().slice(0, 10);
}

/** A `@db.Date` column compares by day; midnight UTC keeps it deterministic. */
export function utcDayValue(date: Date = new Date()): Date {
    return new Date(`${utcDayKey(date)}T00:00:00.000Z`);
}

// ---------------------------------------------------------------------------
// Phase 1 rule book (display only; the SQL in app_private.ingest_events and
// recordEvent() above are what award). Spec 02 §0.3.
// ---------------------------------------------------------------------------

export interface RuleBookRow {
    type: string;
    xp: number;
    dailyCap: number | null;
    /** Rows without a daily cap still have a limit per game: say it, or the table reads as unlimited. */
    perGame?: 'day' | 'once';
}

export const RULE_BOOK: readonly RuleBookRow[] = [
    { type: 'ROUND_FINISHED', xp: 2, dailyCap: 20 },
    { type: 'NEW_GAME_TRIED', xp: 5, dailyCap: 5 },
    { type: 'PERSONAL_BEST', xp: 5, dailyCap: 5 },
    { type: 'DAILY_CHALLENGE_DONE', xp: 20, dailyCap: 1 },
    { type: 'STREAK_MILESTONE', xp: 30, dailyCap: null },
    { type: 'GAME_STARTED', xp: 5, dailyCap: null, perGame: 'day' },
    { type: 'GAME_COMPLETED', xp: 30, dailyCap: null, perGame: 'once' },
    { type: 'REVIEW_CREATED', xp: 10, dailyCap: null, perGame: 'once' },
];
