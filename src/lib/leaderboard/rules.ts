/**
 * Bảng xếp hạng · pure rules shared by the server, the play page and tests.
 * Client-safe: no catalogue, no database, no node imports.
 *
 * Game9K's own take on a Poki/CrazyGames leaderboard:
 *  - "Nhóm của tôi" comes before "Toàn Game9K": friends and family first.
 *  - Players are placed in ten "zones" named after the stages of the Solar
 *    System journey (Trái Đất → … → Mặt Trời) by the share of players ahead.
 *  - "Vượt chính mình": last week's record against this week's.
 *  - No prize, no countdown, no "you were overtaken" message (rules 02, P6).
 */

import { STAGE_IDS, type StageId } from '@/src/lib/journey/stages';

export const PERIODS = ['day', 'week', 'all'] as const;
export type Period = (typeof PERIODS)[number];
export const SCOPES = ['group', 'global'] as const;
export type Scope = (typeof SCOPES)[number];
export type ScoreOrder = 'ASC' | 'DESC';

/** Rows of one page of a board, and the most a client may ask for. */
export const PAGE_SIZE = 10;
export const MAX_PAGE = 50;
/** Below this many players "top X%" means nothing (same as the result card). */
export const PERCENT_MIN_PLAYERS = 5;

export const isPeriod = (v: unknown): v is Period => typeof v === 'string' && (PERIODS as readonly string[]).includes(v);
export const isScope = (v: unknown): v is Scope => typeof v === 'string' && (SCOPES as readonly string[]).includes(v);

// ─── Calendar (Vietnam days, weeks start on Monday) ──────────────────────────

const DAY_MS = 86_400_000;

/** `YYYY-MM-DD` + n days. */
export function addDays(day: string, n: number): string {
    return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

/** Monday of the week that holds `day` (`YYYY-MM-DD`, a Vietnam day). */
export function mondayOf(day: string): string {
    const dow = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
    return addDays(day, -dow);
}

/** The days a board covers; null `from` = all time. */
export function periodRange(period: Period, today: string): { from: string | null; to: string | null } {
    if (period === 'day') return { from: today, to: today };
    if (period === 'week') return { from: mondayOf(today), to: today };
    return { from: null, to: null };
}

/** Last week (Monday..Sunday) and this week so far, for "vượt chính mình". */
export function selfWeeks(today: string): { last: { from: string; to: string }; this: { from: string; to: string } } {
    const monday = mondayOf(today);
    return { last: { from: addDays(monday, -7), to: addDays(monday, -1) }, this: { from: monday, to: today } };
}

// ─── Scores ──────────────────────────────────────────────────────────────────

/** Is `a` strictly better than `b`? */
export function better(order: ScoreOrder, a: number, b: number): boolean {
    return order === 'ASC' ? a < b : a > b;
}

/**
 * May a score enter a board? Not past the game's implausible-score limit
 * (GameScoreLimit, computed for one direction), and a timed game's 0 is not a
 * time. The database applies the same rule (app_private.leaderboard_scores).
 */
export function boardable(score: number, order: ScoreOrder, limit?: { order: ScoreOrder; score: number } | null): boolean {
    if (!Number.isFinite(score)) return false;
    if (order === 'ASC' && score <= 0) return false;
    if (limit && limit.order === order && better(order, score, limit.score)) return false;
    return true;
}

/**
 * Competition ranks ("1, 2, 2, 4"): ties share a rank, the next rank skips.
 * Ties keep their input order. Returns ranks in the sorted order.
 */
export function rankScores<T extends { score: number }>(rows: readonly T[], order: ScoreOrder): Array<T & { rank: number; pos: number }> {
    const sorted = rows
        .map((r, i) => ({ r, i }))
        .sort((x, y) => (order === 'ASC' ? x.r.score - y.r.score : y.r.score - x.r.score) || x.i - y.i)
        .map((x) => x.r);
    let rank = 0;
    return sorted.map((r, i) => {
        if (i === 0 || r.score !== sorted[i - 1].score) rank = i + 1;
        return { ...r, rank, pos: i + 1 };
    });
}

/** "Top X%": the share of players at or above this rank (null when too few played). */
export function topShare(rank: number, total: number): number | null {
    if (!Number.isFinite(rank) || !Number.isFinite(total) || total < PERCENT_MIN_PLAYERS || rank < 1) return null;
    return Math.max(1, Math.ceil((100 * Math.min(rank, total)) / total));
}

/** Points to make up to reach `target` (0 when already there). */
export function gapTo(order: ScoreOrder, mine: number, target: number): number {
    return Math.max(0, order === 'ASC' ? mine - target : target - mine);
}

// ─── Journey zones ───────────────────────────────────────────────────────────

/** Zones in travel order: 1 = Trái Đất … 10 = Mặt Trời. */
export const ZONES: readonly StageId[] = STAGE_IDS;

/**
 * The zone of a rank: by the share of players strictly ahead, in tenths.
 * Nobody ahead → Mặt Trời (10); 90% or more ahead → Trái Đất (1). So the
 * leader is always at the Sun, even on a board of two.
 */
export function zoneOf(rank: number, total: number): number {
    if (!(total >= 1) || !(rank >= 1)) return 1;
    const ahead = (Math.min(rank, total) - 1) / total; // 0 ≤ ahead < 1
    return Math.min(10, Math.max(1, 10 - Math.floor(ahead * 10 + 1e-9)));
}

/** Worst position still inside zone `z` (2..10): ceil((11 − z)·total/10). */
export function zoneEdge(z: number, total: number): number {
    return Math.ceil(((11 - z) * total) / 10);
}

export const zoneId = (z: number): StageId => ZONES[Math.min(10, Math.max(1, z)) - 1];

/**
 * The next zone up and what it takes: the score at that zone's edge position.
 * `edges` maps positions to scores (the server sends the nine edge rows).
 * Null at the Sun, or when the edge score is not known.
 */
export function nextZone(
    order: ScoreOrder,
    me: { rank: number; score: number },
    total: number,
    edges: ReadonlyMap<number, number>
): { zone: number; score: number; gap: number } | null {
    const z = zoneOf(me.rank, total);
    if (z >= 10) return null;
    const edge = zoneEdge(z + 1, total);
    const score = edges.get(edge);
    if (score === undefined) return null;
    const gap = gapTo(order, me.score, score);
    return gap > 0 ? { zone: z + 1, score, gap } : null;
}

/** Positions whose scores mark the zone edges (2..10), as the database picks them. */
export function edgePositions(total: number): number[] {
    const out = new Set<number>();
    for (let i = 1; i <= 9; i++) {
        const p = Math.ceil((i * total) / 10);
        if (p >= 1) out.add(p);
    }
    return [...out].sort((a, b) => a - b);
}

/**
 * Chip's cheer when a player moved up a zone since they last looked at this
 * board (the zone is remembered on the device). Never a word when it went down.
 */
export function zoneCheer(previous: number | null, now: number): number | null {
    return previous !== null && now > previous ? now : null;
}

// ─── Vượt chính mình ─────────────────────────────────────────────────────────

export type SelfLine =
    | { kind: 'beat'; delta: number }
    | { kind: 'toward'; gap: number }
    | { kind: 'equal' }
    | { kind: 'fresh' }
    | { kind: 'notYet' }
    | null;

/** Last week's best against this week's: only ever against oneself. */
export function selfLine(order: ScoreOrder, lastWeek: number | null, thisWeek: number | null): SelfLine {
    if (lastWeek === null && thisWeek === null) return null;
    if (lastWeek === null) return { kind: 'fresh' };
    if (thisWeek === null) return { kind: 'notYet' };
    if (thisWeek === lastWeek) return { kind: 'equal' };
    if (better(order, thisWeek, lastWeek)) return { kind: 'beat', delta: Math.abs(thisWeek - lastWeek) };
    return { kind: 'toward', gap: Math.abs(thisWeek - lastWeek) };
}

// ─── What the API sends ──────────────────────────────────────────────────────

export interface BoardRow {
    pos: number;
    rank: number;
    score: number;
    /** A public nickname (adults with a public profile who left "show my name" on), or a group nickname. */
    name: string | null;
    /** "Phi hành gia #ab12" when the name is hidden: just the tag. */
    tag: string | null;
    /** A public profile, only with `name` on the global board. */
    href: string | null;
    me: boolean;
}

export type NameStatus = 'shown' | 'off' | 'guest' | 'minor' | 'private' | 'family' | 'noUsername' | 'noAge';

export interface BoardData {
    game: string;
    scope: Scope;
    period: Period;
    order: ScoreOrder;
    total: number;
    rows: BoardRow[];
    hasMore: boolean;
    /** This player's row, also when far below the page. */
    me: BoardRow | null;
    /** The one just above me (the gap line). */
    above: BoardRow | null;
    /** Scores at the zone edge positions: [pos, score]. */
    edges: Array<[number, number]>;
    /** Last week's and this week's record of this player (null when not identified). */
    self: { lastWeek: number | null; thisWeek: number | null } | null;
    /** Group scope: how many groups this player is in (0 → invite to make one); null for guests. */
    groups: number | null;
    /** Signed-in players: how their name shows on the global board. */
    nameStatus: NameStatus | null;
}

/** "Top 3 today" of one game on /leaderboard. */
export interface OverviewGame {
    id: string;
    title: string;
    image: string;
    href: string;
    /** The game's address, to warm its host on hover. */
    url: string;
    order: ScoreOrder;
    total: number;
    top: BoardRow[];
}
