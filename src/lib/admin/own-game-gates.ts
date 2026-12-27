/**
 * The five gates of an own game (docs/quy-tac/05-studio-va-tuyen-chon-game.md,
 * docs/nghiep-vu/21-game-tu-lam-dot-2.md). Pure logic shared by the admin review
 * screen and its API route: no storage, no network.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';

/** Gate 1: a game passes at G ≥ 70. */
export const G_PASS_SCORE = 70;
/** Gate 5: the review runs after this many days since launch. */
export const REVIEW_DAYS = 21;
/** Gate 5: below this percentile E the game is fixed once, then removed if still below. */
export const E_FLOOR = 40;

export type GateState = 'todo' | 'pass' | 'fail' | 'wait' | 'fixOnce' | 'remove';

/**
 * Manual checklist items of gates 2–4. The ids are copy keys (own-games-review-copy.ts)
 * and the allowed values of OwnGameReview.checks (migration 20270306090000).
 */
export const MANUAL_ITEMS = {
    g2: ['g2a', 'g2b', 'g2c'],
    g3: ['g3a', 'g3b', 'g3c', 'g3d'],
    g4: ['g4a', 'g4b', 'g4c', 'g4d'],
} as const;

export type ManualGate = keyof typeof MANUAL_ITEMS;

/** Every manual item id, in order. */
export const CHECK_IDS: readonly string[] = [...MANUAL_ITEMS.g2, ...MANUAL_ITEMS.g3, ...MANUAL_ITEMS.g4];

/** Facts about a game that the code can read from the catalogue. */
export interface GameFacts {
    url?: string;
    image?: string;
    /** Primary and optional secondary skill (OWN_GAME_SKILLS). */
    skills?: readonly (string | undefined)[];
    /** English description length, if the game has one (own-games-en.ts). */
    englishLength?: number;
}

/** What the review screen holds for one game. Mirrors the OwnGameReview row. */
export interface ReviewInput {
    /** Gate 1: G score 0–100, or null when not entered yet. */
    gScore: number | null;
    /** Gate 5: launch date as YYYY-MM-DD (Vietnam time), or null. */
    launchedOn: string | null;
    /** Gate 5: percentile E 0–100, or null when not entered yet. */
    percentile: number | null;
    /** Gate 5: the game was already fixed once after the first score. */
    fixedOnce: boolean;
    /** Gates 2–4: checked manual item ids. */
    checks: string[];
}

export const EMPTY_REVIEW: ReviewInput = {
    gScore: null,
    launchedOn: null,
    percentile: null,
    fixedOnce: false,
    checks: [],
};

const YMD = /^\d{4}-\d{2}-\d{2}$/;

/** Accepts only a real calendar date written YYYY-MM-DD. */
export function isYmd(s: string): boolean {
    if (!YMD.test(s)) return false;
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Today's date in Vietnam time (UTC+7) as YYYY-MM-DD. */
export function vietnamToday(now: Date = new Date()): string {
    return new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Whole days from the launch date to today; null when there is no launch date. */
export function daysSince(launchedOn: string | null, today: string): number | null {
    if (!launchedOn) return null;
    const ms = Date.parse(`${today}T00:00:00Z`) - Date.parse(`${launchedOn}T00:00:00Z`);
    return Math.floor(ms / 86_400_000);
}

export function gate1(gScore: number | null): GateState {
    if (gScore === null) return 'todo';
    return gScore >= G_PASS_SCORE ? 'pass' : 'fail';
}

export function checklistDone(ids: readonly string[], checks: readonly string[]): number {
    return ids.filter((id) => checks.includes(id)).length;
}

/** Gates 2 and 3: pass once every manual item is checked. */
export function manualGate(gate: 'g2' | 'g3', checks: readonly string[]): GateState {
    return checklistDone(MANUAL_ITEMS[gate], checks) === MANUAL_ITEMS[gate].length ? 'pass' : 'todo';
}

/** Automatic checks of gate 4, read from the game's own data. */
export function autoChecks(facts: GameFacts): { id: 'aUrl' | 'aImage' | 'aSkills' | 'aEn'; ok: boolean }[] {
    return [
        { id: 'aUrl', ok: Boolean(facts.url) },
        { id: 'aImage', ok: Boolean(facts.image) },
        { id: 'aSkills', ok: (facts.skills ?? []).some((s) => Boolean(s)) },
        { id: 'aEn', ok: facts.englishLength !== undefined && facts.englishLength >= 40 && facts.englishLength <= 300 },
    ];
}

/** Gate 4: a failed automatic check fails the gate; otherwise the manual items decide. */
export function gate4(facts: GameFacts, checks: readonly string[]): GateState {
    if (autoChecks(facts).some((c) => !c.ok)) return 'fail';
    return checklistDone(MANUAL_ITEMS.g4, checks) === MANUAL_ITEMS.g4.length ? 'pass' : 'todo';
}

/**
 * Gate 5. Under 21 days: wait. From 21 days on, E at or above 40 passes.
 * Below 40: fix once, then score again; if still below 40 after the fix, remove.
 */
export function gate5(days: number | null, percentile: number | null, fixedOnce: boolean): GateState {
    if (days === null) return 'todo';
    if (days < REVIEW_DAYS) return 'wait';
    if (percentile === null) return 'todo';
    if (percentile >= E_FLOOR) return 'pass';
    return fixedOnce ? 'remove' : 'fixOnce';
}

/** Gates 1–5 of one game, in order. `today` is YYYY-MM-DD (Vietnam time). */
export function allGates(facts: GameFacts, input: ReviewInput, today: string): Record<'g1' | 'g2' | 'g3' | 'g4' | 'g5', GateState> {
    return {
        g1: gate1(input.gScore),
        g2: manualGate('g2', input.checks),
        g3: manualGate('g3', input.checks),
        g4: gate4(facts, input.checks),
        g5: gate5(daysSince(input.launchedOn, today), input.percentile, input.fixedOnce),
    };
}

/** How many of the five gates are passed. */
export function passedCount(states: Record<string, GateState>): number {
    return Object.values(states).filter((s) => s === 'pass').length;
}

/** Body of PUT /api/admin/own-games/review/{slug}: the whole review of one game. */
export const ownGameReviewSchema = z
    .object({
        gScore: z.number().int().min(0).max(100).nullable(),
        launchedOn: z.string().refine(isYmd, 'date').nullable(),
        percentile: z.number().int().min(0).max(100).nullable(),
        fixedOnce: z.boolean(),
        checks: z.array(z.enum(CHECK_IDS as [string, ...string[]])).max(CHECK_IDS.length),
    })
    .strict();

export type OwnGameReviewBody = z.infer<typeof ownGameReviewSchema>;
