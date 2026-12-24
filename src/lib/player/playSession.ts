/**
 * Pure building blocks of the play screen (A3), kept free of React and the DOM
 * so they can be tested in node:
 *  - PlayClock: counts play time only while the page is visible and focused;
 *  - parseSdkMessage: the postMessage bridge a game uses to report rounds;
 *  - estimateXp: the XP line of the result card (A4) before the server answers;
 *  - savePromptDue: when the "save your progress" sheet (A8) may show.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md §0.3, A3, A4, A8.
 */

import { MAX_PLAY_TIME_CHUNK_MS } from './limits';
import { CONTINUOUS_RESET_MS } from './age';
import { NOTE_ID_RE } from '@/src/lib/learn/standard';
import { goodProgress, goodState } from '@/src/lib/saves/rules';
import { readStats, type ResultStat } from './result-stats';

// ─── Play time ───────────────────────────────────────────────────────────────

/** How often the screen samples visibility + focus. */
export const PLAY_SAMPLE_MS = 5_000;
/** A PLAY_TIME event is written once this much time is pending (and on leave). */
export const PLAY_FLUSH_MS = MAX_PLAY_TIME_CHUNK_MS;
/** Chunks shorter than this are dropped on leave: a glance is not play. */
export const PLAY_MIN_CHUNK_MS = 1_000;
/** "Round over?" button for games without the SDK: after this much play. */
export const MANUAL_ROUND_AFTER_MS = 3 * 60_000;

export class PlayClock {
    private last: number | null = null;
    private pending = 0;
    private sinceRound = 0;
    private counted = 0;
    private streak = 0;
    private lastActiveAt: number | null = null;

    /**
     * Record one sample. Time between two samples counts only when the page was
     * active at this sample; a gap longer than two sample periods (device
     * asleep, throttled timer) counts as two periods at most.
     * Returns true when a PLAY_TIME chunk is due.
     */
    sample(now: number, active: boolean): boolean {
        if (active) {
            // D3: a long pause ends a continuous stretch (guest break reminder).
            if (this.lastActiveAt !== null && now - this.lastActiveAt > CONTINUOUS_RESET_MS) this.streak = 0;
            this.lastActiveAt = now;
        }
        if (this.last !== null && active) {
            const delta = Math.max(0, Math.min(now - this.last, PLAY_SAMPLE_MS * 2));
            this.pending += delta;
            this.sinceRound += delta;
            this.counted += delta;
            this.streak += delta;
        }
        this.last = now;
        return this.pending >= PLAY_FLUSH_MS;
    }

    /** Stop counting until the next sample (page hidden, unmounted). */
    pause(): void {
        this.last = null;
    }

    /** Take up to one chunk of pending play time (0 when too little). */
    take(minChunk = 0): number {
        const chunk = Math.min(this.pending, PLAY_FLUSH_MS);
        if (chunk < minChunk || chunk === 0) return 0;
        this.pending -= chunk;
        return Math.round(chunk);
    }

    /** Play time since the last finished round (drives the manual button). */
    get msSinceRound(): number {
        return this.sinceRound;
    }

    roundFinished(): void {
        this.sinceRound = 0;
    }

    /** All play time counted since this clock started (taken or not); D3 limits. */
    get totalMs(): number {
        return this.counted;
    }

    /** Play time in the current continuous stretch (D3 guest break). */
    get continuousMs(): number {
        return this.streak;
    }

    /** Start a new stretch (the player took the break or skipped it). */
    resetContinuous(): void {
        this.streak = 0;
    }
}

// ─── SDK bridge ──────────────────────────────────────────────────────────────

export type SdkMessage =
    | { type: 'round_start' }
    /** `stats`: up to three numbers for the result card only (docs/nghiep-vu/138); absent when the game sends none. */
    | { type: 'round_end'; score: number | null; stats?: ResultStat[] }
    /** "Chip của bạn trong game": an own game asks what Chip wears. Answered only when mayAskChip() says so. */
    | { type: 'chip' }
    /** S11 · A co-op room was joined (Xe ủi tuyết): which network path it took, to measure P2P vs Supabase. */
    | { type: 'coop'; via: CoopVia; players: number }
    /** P0 · SDK 3: loading progress, ready to play, and the class name of an uncaught error. */
    | { type: 'loading'; pct: number }
    | { type: 'ready' }
    | { type: 'error'; kind: string }
    /** A note for the study notebook: its id only, kept when Game9K has approved it for that game (src/lib/learn). */
    | { type: 'learn'; id: string }
    /** Global game saves (docs/nghiep-vu/100): `state` is the game's own JSON text, never read here. `old`: what it kept by itself before. */
    | { type: 'load'; old: { state: string; progress: number | null; savedAt: string } | null }
    | { type: 'save'; state: string; progress: number | null; restart: boolean }
    | { type: 'restore' }
    /** A new round starts while an unfinished one stays in the save. */
    | { type: 'round_kept' };

/** An error kind as g9k.js sends it: a class name, nothing else. */
export const ERROR_KIND_RE = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;
/** Error reports one page view records: a broken game must not flood the outbox. */
export const MAX_ERROR_REPORTS = 3;

export const COOP_VIAS = ['p2p-host', 'p2p', 'supabase', 'local'] as const;
export type CoopVia = (typeof COOP_VIAS)[number];

const MAX_SCORE = 1e12;

/** Origin a game's iframe posts from, or null when its URL cannot be parsed. `base` resolves Game9K's own games (/g/…). */
export function gameOrigin(url: string, base?: string): string | null {
    try {
        return new URL(url, base).origin;
    } catch {
        return null;
    }
}

/**
 * Accept `{type:'g9k:round_start'}` and `{type:'g9k:round_end', score?}` from
 * the game's own origin only. Anything else (another origin, another shape,
 * a non-integer or absurd score) is ignored: a score that is not a safe whole
 * number still ends the round, without a score.
 */
export function parseSdkMessage(data: unknown, origin: string, allowedOrigins: readonly string[]): SdkMessage | null {
    if (!allowedOrigins.includes(origin)) return null;
    if (!data || typeof data !== 'object') return null;
    const type = (data as { type?: unknown }).type;
    if (type === 'g9k:round_start') return { type: 'round_start' };
    if (type === 'g9k:round_end') {
        const raw = (data as { score?: unknown }).score;
        const score =
            typeof raw === 'number' && Number.isSafeInteger(raw) && Math.abs(raw) <= MAX_SCORE ? raw : null;
        const stats = readStats((data as { stats?: unknown }).stats);
        return stats.length ? { type: 'round_end', score, stats } : { type: 'round_end', score };
    }
    if (type === 'g9k:chip') return { type: 'chip' };
    if (type === 'g9k:ready') return { type: 'ready' };
    if (type === 'g9k:loading') {
        const pct = (data as { pct?: unknown }).pct;
        return typeof pct === 'number' && Number.isFinite(pct) ? { type: 'loading', pct: Math.max(0, Math.min(100, Math.round(pct))) } : null;
    }
    if (type === 'g9k:error') {
        // Only a class name goes on: anything longer could carry a message or player data.
        const kind = (data as { kind?: unknown }).kind;
        return { type: 'error', kind: typeof kind === 'string' && ERROR_KIND_RE.test(kind) ? kind : 'Error' };
    }
    if (type === 'g9k:learn') {
        const id = (data as { id?: unknown }).id;
        return typeof id === 'string' && NOTE_ID_RE.test(id) ? { type: 'learn', id } : null;
    }
    if (type === 'g9k:save') {
        const { state, progress, restart } = data as { state?: unknown; progress?: unknown; restart?: unknown };
        return goodState(state) ? { type: 'save', state, progress: goodProgress(progress), restart: restart === true } : null;
    }
    if (type === 'g9k:load') {
        const old = (data as { old?: { state?: unknown; progress?: unknown; at?: unknown } | null }).old;
        if (!old || typeof old !== 'object' || !goodState(old.state)) return { type: 'load', old: null };
        // Without a time it counts as very old: anything saved since then is newer.
        const at = typeof old.at === 'number' && old.at > 0 ? Math.min(old.at, Date.now()) : 0;
        return { type: 'load', old: { state: old.state, progress: goodProgress(old.progress), savedAt: new Date(at).toISOString() } };
    }
    if (type === 'g9k:restore') return { type: 'restore' };
    if (type === 'g9k:round_kept') return { type: 'round_kept' };
    if (type === 'g9k:coop') {
        const via = (data as { via?: unknown }).via;
        const players = (data as { players?: unknown }).players;
        if (typeof via !== 'string' || !(COOP_VIAS as readonly string[]).includes(via)) return null;
        const n = typeof players === 'number' && Number.isInteger(players) && players >= 1 && players <= 4 ? players : 1;
        return { type: 'coop', via: via as CoopVia, players: n };
    }
    return null;
}

/**
 * Who gets an answer to G9K.chip(): one of Game9K's own games, in a frame that keeps this origin,
 * served from /g/. A partner's game, and a page of ours an outside game points at, get none.
 */
export function mayAskChip(frame: { own: boolean; opaque: boolean; gameUrl: string; eventOrigin: string; pageOrigin: string }): boolean {
    if (!frame.own || frame.opaque || frame.eventOrigin !== frame.pageOrigin) return false;
    try {
        const url = new URL(frame.gameUrl, frame.pageOrigin);
        return url.origin === frame.pageOrigin && url.pathname.startsWith('/g/');
    } catch {
        return false;
    }
}

// ─── XP estimate for the result card ─────────────────────────────────────────

export const XP_RULES = {
    ROUND_FINISHED: { xp: 2, dailyCap: 20 },
    NEW_GAME_TRIED: { xp: 5, dailyCap: 5 },
    PERSONAL_BEST: { xp: 5, dailyCap: 5 },
} as const;

export interface XpEstimateInput {
    /** Rounds finished today on this device, this one included. */
    roundsToday: number;
    /** First time this game was ever played by this player. */
    newGame: boolean;
    /** New games tried today, this one included. */
    newGamesToday: number;
    /** Beat a personal best that existed before this round. */
    beatPreviousBest: boolean;
    /** Personal bests beaten today, this one included. */
    bestsToday: number;
}

/** Same rules as app_private.ingest_events; the server's figure wins on sync. */
export function estimateXp(input: XpEstimateInput): number {
    let xp = 0;
    if (input.roundsToday <= XP_RULES.ROUND_FINISHED.dailyCap) xp += XP_RULES.ROUND_FINISHED.xp;
    if (input.newGame && input.newGamesToday <= XP_RULES.NEW_GAME_TRIED.dailyCap) xp += XP_RULES.NEW_GAME_TRIED.xp;
    if (input.beatPreviousBest && input.bestsToday <= XP_RULES.PERSONAL_BEST.dailyCap) xp += XP_RULES.PERSONAL_BEST.xp;
    return xp;
}

// ─── Save prompt (A8) ────────────────────────────────────────────────────────

export const SAVE_PROMPT_MIN_ROUNDS = 3;
export const SAVE_PROMPT_GAP_MS = 24 * 60 * 60_000;
export const SAVE_PROMPT_LONG_GAP_MS = 7 * 24 * 60 * 60_000;
export const SAVE_PROMPT_DISMISSALS_FOR_LONG_GAP = 3;

export interface SavePromptState {
    shownAt: number | null;
    dismissals: number;
}

export function savePromptDue(
    input: { isGuest: boolean; totalRounds: number; beatPreviousBest: boolean; now: number },
    state: SavePromptState
): boolean {
    if (!input.isGuest) return false;
    if (input.totalRounds < SAVE_PROMPT_MIN_ROUNDS && !input.beatPreviousBest) return false;
    if (state.shownAt === null) return true;
    const gap = state.dismissals >= SAVE_PROMPT_DISMISSALS_FOR_LONG_GAP ? SAVE_PROMPT_LONG_GAP_MS : SAVE_PROMPT_GAP_MS;
    return input.now - state.shownAt >= gap;
}

/**
 * B6 · Ask for a review after the third finished round of the same game, once
 * per game, and never on the same result card as the save prompt (A8). A
 * player who missed it at round 3 is asked at their next round instead.
 */
export const REVIEW_PROMPT_ROUNDS = 3;
export const REVIEW_PROMPT_MEMORY = 300;

export function reviewPromptDue(input: { gameRounds: number; alreadyAsked: boolean; savePromptShowing: boolean }): boolean {
    return input.gameRounds >= REVIEW_PROMPT_ROUNDS && !input.alreadyAsked && !input.savePromptShowing;
}

/** Remember a game as asked; the list keeps only the most recent games. */
export function rememberAsked(asked: readonly string[], gameSlug: string): string[] {
    return [gameSlug, ...asked.filter((s) => s !== gameSlug)].slice(0, REVIEW_PROMPT_MEMORY);
}
