/**
 * Khoảnh khắc Game9K (docs/nghiep-vu/48-khoanh-khac-nhom.md): types, ready-made lines and the
 * scene checks shared by the server and the browser. Client-safe: no catalogue, no Prisma.
 */

export const MOMENT_KINDS = ['SCORE', 'CHEER', 'SCENE'] as const;
export type MomentKind = (typeof MOMENT_KINDS)[number];

/** Five ready-made lines; nobody types anything (no free text, no line that puts someone down). */
export const MOMENT_NOTES = ['BEAT', 'TOGETHER', 'FUN', 'PROUD', 'RELAX'] as const;
export type MomentNote = (typeof MOMENT_NOTES)[number];

/** Chip's poses: the SVGs in public/brand/chip-fox/chip-<pose>.svg. */
export const CHIP_POSES = ['cheer', 'wave', 'point', 'think'] as const;
export type ChipPose = (typeof CHIP_POSES)[number];
export const chipPoseSrc = (pose: ChipPose) => `/brand/chip-fox/chip-${pose}.svg`;

export const MOMENT_TTL_MS = 24 * 3_600_000;
export const MOMENTS_PER_DAY = 10;
export const REPORT_REASONS = ['SPAM', 'MEAN', 'NOT_ME', 'OTHER'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

// ─── Scenes: a game's moment drawn again from data, never a picture ─────────────

/** Ghép số 2048: the 16 tiles, row by row; 0 is an empty cell. */
export interface Scene2048 {
    g: number[];
}
/** Cờ caro: a `c` columns × `r` rows board as one string of '.', 'x' (the player), 'o', row by row; `w` the winning cells. */
export interface SceneGomoku {
    c: number;
    r: number;
    b: string;
    w?: number[];
}
export type MomentScene = Scene2048 | SceneGomoku;

/** Games whose moments can carry a scene, with the check for their scene. */
const SCENE_CHECKS: Record<string, (s: unknown) => MomentScene | null> = {
    'g9k-2048': (s) => {
        const g = (s as { g?: unknown })?.g;
        if (!Array.isArray(g) || g.length !== 16) return null;
        const ok = g.every((v) => Number.isInteger(v) && v >= 0 && v <= 131072 && (v === 0 || (v & (v - 1)) === 0) && v !== 1);
        return ok ? { g: g as number[] } : null;
    },
    'g9k-co-caro': (s) => {
        const { c, r, b, w } = (s ?? {}) as { c?: unknown; r?: unknown; b?: unknown; w?: unknown };
        const side = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 5 && v <= 19;
        if (!side(c) || !side(r)) return null;
        if (typeof b !== 'string' || b.length !== c * r || !/^[.xo]+$/.test(b)) return null;
        if (w !== undefined && (!Array.isArray(w) || w.length > 9 || !w.every((i) => Number.isInteger(i) && i >= 0 && i < c * r))) return null;
        return w === undefined ? { c, r, b } : { c, r, b, w: w as number[] };
    },
};

export const sceneGames = (): string[] => Object.keys(SCENE_CHECKS);
export const hasScene = (gameSlug: string): boolean => gameSlug in SCENE_CHECKS;

/** A clean copy of a scene the game may send, or null when the shape is wrong for that game. */
export function cleanScene(gameSlug: string, scene: unknown): MomentScene | null {
    const check = SCENE_CHECKS[gameSlug];
    if (!check || !scene || typeof scene !== 'object') return null;
    const out = check(scene);
    return out && JSON.stringify(out).length <= 2048 ? out : null;
}

// ─── What the API returns ───────────────────────────────────────────────────────

export interface MomentGame {
    id: string;
    title: string;
    image: string;
}

/** A moment waiting in a group: only its header, never the score or the scene. */
export interface MomentHeader {
    id: string;
    groupId: string;
    nickname: string;
    kind: MomentKind;
    game: MomentGame;
    createdAt: string;
}

/** The moment itself, given once to each member. No account name, email or player id. */
export interface MomentBody {
    id: string;
    groupId: string;
    group: string;
    nickname: string;
    kind: MomentKind;
    game: MomentGame;
    score: number | null;
    isRecord: boolean;
    chipPose: ChipPose | null;
    scene: MomentScene | null;
    note: MomentNote;
    createdAt: string;
    expiresAt: string;
    /** Higher scores are better unless the game says fewer is better. */
    lowerIsBetter: boolean;
}

export interface SentMoment {
    id: string;
    groupId: string;
    group: string;
    kind: MomentKind;
    game: MomentGame;
    createdAt: string;
    expiresAt: string;
    /** "3 người đã xem": a count, never who. */
    viewers: number;
    withdrawn: boolean;
}

export interface GroupMoments {
    inbox: MomentHeader[];
    sent: SentMoment[];
    momentsOff: boolean;
    mutes: { playerId: string; nickname: string }[];
    /** Owner or deputy: may take down any moment in the group. */
    editor: boolean;
}

export interface ComposerGroup {
    id: string;
    name: string;
    kind: 'FRIENDS' | 'FAMILY';
    members: number;
    /** My nickname in this group: what members see on the card. */
    nickname: string;
    /** My moments still live in this group (the 4th takes back the oldest). */
    live: number;
    /** Under 18: only family groups, until the lawyer answers (Q2). */
    canSend: boolean;
}

export interface Composer {
    game: MomentGame;
    /** Signed in but no birth year yet: the age sheet comes first. */
    needsBirthYear: boolean;
    minor: boolean;
    groups: ComposerGroup[];
    /** The last score the server saw this player reach in this game (2 hours), if any. */
    score: { value: number; isRecord: boolean } | null;
    scene: boolean;
    sentToday: number;
    blocked: boolean;
}

export interface MomentReportRow {
    id: string;
    reason: ReportReason;
    status: 'PENDING' | 'RESOLVED' | 'DISMISSED';
    createdAt: string;
    group: string;
    snapshot: Record<string, unknown>;
    /** How many reports this sender has had in 30 days, and until when they are blocked. */
    reportedCount: number;
    blockedUntil: string | null;
    reportedPlayerId: string;
}

export type MomentErrorCode =
    | 'moment.sign_in'
    | 'moment.birth_year'
    | 'moment.family_only'
    | 'moment.no_group'
    | 'moment.no_game'
    | 'moment.no_score'
    | 'moment.bad_scene'
    | 'moment.blocked'
    | 'moment.slow_down'
    | 'moment.again'
    | 'moment.seen'
    | 'moment.expired'
    | 'moment.missing'
    | 'moment.forbidden'
    | 'moment.invalid';
