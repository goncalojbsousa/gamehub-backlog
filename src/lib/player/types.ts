import type { AgeInfo } from './age';
/**
 * Shapes shared by the device store, the outbox and the /api/player routes.
 * Spec: docs/nghiep-vu/01-kien-truc-du-lieu.md §3–4.
 */

export type PlayEventType = 'GAME_LOAD' | 'ROUND_START' | 'ROUND_END' | 'PLAY_TIME';

export interface PlayEventBody {
    kind: 'play';
    type: PlayEventType;
    gameSlug: string;
    score?: number;
    durationMs?: number;
}

export interface TrackEventBody {
    kind: 'track';
    name: string;
    props?: Record<string, string | number | boolean | null>;
}

export type EventBody = PlayEventBody | TrackEventBody;

/** One row of the IndexedDB outbox, and one element of a sync batch. */
export interface OutboxEvent {
    clientEventId: string;
    /** Player that recorded the event on this device (kept after a merge). */
    originPlayerId: string;
    /** Player the event is sent as; re-keyed to the account after sign-in. */
    playerId: string;
    occurredAt: string; // ISO timestamp, device clock
    body: EventBody;
    attempts: number;
    nextAttemptAt: number; // epoch ms
    lastError?: string;
}

export interface GuestIdentity {
    key: 'guest';
    playerId: string;
    secret: string;
    createdAt: string;
    /** Set once POST /api/player/register succeeded. */
    registeredAt: string | null;
}

export interface AccountIdentity {
    key: 'account';
    playerId: string;
    userId: string;
    linkedAt: string;
}

export type ActiveIdentity =
    | { kind: 'guest'; playerId: string; secret: string; registered: boolean; ephemeral: false }
    | { kind: 'account'; playerId: string; userId: string; ephemeral: false }
    /** IndexedDB unavailable: kept in memory only, never registered on the server. */
    | { kind: 'ephemeral'; playerId: string; ephemeral: true };

export interface LocalGameStat {
    playerId: string;
    gameSlug: string;
    rounds: number;
    playMs: number;
    bestScore: number | null;
    bestScoreAt: string | null;
    firstPlayedAt: string;
    lastPlayedAt: string;
}

export interface LocalDay {
    playerId: string;
    day: string; // YYYY-MM-DD, Vietnam
    rounds: number;
    playMs: number;
    /** Per-game play time today, for the 60-minute rule (D3). */
    gameMs: Record<string, number>;
    /** Games played for the first time today (NEW_GAME_TRIED cap). */
    newGames?: number;
    /** Personal bests beaten today (PERSONAL_BEST cap). */
    bests?: number;
}

export type ScoreOrder = 'DESC' | 'ASC';

/** Server snapshot returned by GET /api/player/me (and by sync). */
export interface ProgressSnapshot {
    playerId: string;
    status: 'GUEST' | 'LINKED';
    totalXp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    lastActiveDay: string | null;
    today: { day: string; rounds: number; playMs: number; challengeDone: boolean };
    /** Badge inputs (B4); sent by GET /api/player/me. */
    stats?: { gamesPlayed: number; personalBests: number; qualifiedReferrals: number; christmas2026Days?: number; tet2027Days?: number; astroMoments?: number; threeBodySteps?: number; loveSeasonChapters?: number; chipCareDays?: number; challengeDays?: number; jamTet2027Games?: number; jamChristmas2026Games?: number };
    /** D3: birth year, minor flag and today's time on every device; sent by GET /api/player/me. */
    age?: AgeInfo;
    /** Point items swapped for effort points (docs/nghiep-vu/163); sent by GET /api/player/me. */
    redeemed?: string[];
}
