/**
 * S2 · 9K universe (design v5, N9/N10): pure rules shared by the server and the pages.
 * J4 (H6): the map is now "which stage each ship is on" along the 10-stage road of the
 * journey (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 11). No coordinates, no themes.
 * No server imports. Rules: docs/nghiep-vu/15-vu-tru-9k.md and 23.
 */
import { STAGES, STAGE_COUNT, type StageId } from '@/src/lib/journey/stages';

export const UNIVERSE_SORTS = ['stage', 'new', 'hearts'] as const;
export type UniverseSort = (typeof UNIVERSE_SORTS)[number];

/** Planets per load: light on a phone; "Xem thêm" loads the next page. */
export const PAGE_SIZE = 60;
export const HEARTS_PER_WEEK = 3;
/** Groups smaller than this show "dưới 5" instead of a count. */
export const MEMBERS_SHOWN_FROM = 5;
/** "Game nhóm này hay chơi": games at least this many members played in the last days. */
export const GROUP_GAME_MIN_PLAYERS = 2;
export const GROUP_GAME_DAYS = 28;
export const REPORT_REASONS = ['NAME', 'SCAM', 'ADULT', 'OTHER'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export function parseSort(value: string | null | undefined): UniverseSort | null {
    return (UNIVERSE_SORTS as readonly string[]).includes(value ?? '') ? (value as UniverseSort) : null;
}

export function parsePage(value: string | null | undefined): number {
    const n = Number.parseInt(value ?? '1', 10);
    return Number.isFinite(n) && n >= 1 && n <= 1000 ? n : 1;
}

/** Monday of the week holding `now`, Vietnam time, as YYYY-MM-DD (the "weekStart" column). */
export function weekOf(now: Date = new Date()): string {
    const vn = new Date(now.getTime() + 7 * 3_600_000);
    const dow = (vn.getUTCDay() + 6) % 7; // Monday = 0
    return new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() - dow)).toISOString().slice(0, 10);
}

/** The Monday `weeks` weeks after (or before, when negative) a Monday. */
export function addWeeks(week: string, weeks: number): string {
    return new Date(Date.parse(`${week}T00:00:00Z`) + weeks * 7 * 86_400_000).toISOString().slice(0, 10);
}

/** What the page may show of a group's size: null below 5, so a tiny group cannot be guessed. */
export function shownMembers(n: number): number | null {
    return n >= MEMBERS_SHOWN_FROM ? n : null;
}

/** The stop a ship is at: the stage after its last stamp; 11 = all ten done. */
export function shipStop(done: number): number {
    return Math.min(STAGE_COUNT + 1, Math.max(1, Math.floor(done) + 1));
}

export type StopId = StageId | 'finished';

/** One stop on the road: how many ships are on it. Totals only, never names. */
export interface StageStop {
    /** 1..10 for the stages, 11 for ships that finished the season. */
    n: number;
    id: StopId;
    groups: number;
    players: number;
    total: number;
    /** Content is out (a ship on an unreleased stage waits: "Tàu đang được chế tạo"). */
    released: boolean;
    expected: string | null;
}

/** The 11 stops from the totals of `stageTotals()` (index n − 1). */
export function stageStops(totals: { groups: readonly number[]; players: readonly number[] }): StageStop[] {
    const stops: StageStop[] = STAGES.map((s) => ({ n: s.n, id: s.id, groups: 0, players: 0, total: 0, released: s.released, expected: s.expected }));
    stops.push({ n: STAGE_COUNT + 1, id: 'finished', groups: 0, players: 0, total: 0, released: true, expected: null });
    for (const stop of stops) {
        stop.groups = Math.max(0, Number(totals.groups[stop.n - 1] ?? 0));
        stop.players = Math.max(0, Number(totals.players[stop.n - 1] ?? 0));
        stop.total = stop.groups + stop.players;
    }
    return stops;
}

/** Colour of a stop on the road: plain CSS, no pictures (light on a phone). */
export const STOP_COLOUR: Record<StopId, string> = {
    earth: '#3b82f6',
    moon: '#cbd5e1',
    mars: '#dc2626',
    venus: '#facc15',
    mercury: '#a8a29e',
    jupiter: '#d97706',
    saturn: '#eab308',
    uranus: '#67e8f9',
    neptune: '#2563eb',
    sun: '#f59e0b',
    finished: '#a78bfa',
};

/** Universe totals as the public route sends them. */
export interface UniverseStops {
    stops: StageStop[];
    /** Every ship on the road. */
    ships: number;
}

/** API error code for a refused heart, from the trigger's message (or a duplicate key). */
export function heartError(message: string): { code: string; status: number } | null {
    if (message.includes('planet_heart.limit')) return { code: 'universe.heart_limit', status: 409 };
    if (message.includes('planet_heart.own')) return { code: 'universe.heart_own', status: 403 };
    if (message.includes('planet_heart.hidden')) return { code: 'universe.not_found', status: 404 };
    if (message.includes('PlanetHeart_pkey') || /unique constraint/i.test(message)) return { code: 'universe.heart_twice', status: 409 };
    return null;
}

/** One friend group (ship) as the pages see it: no member names, emails or ids. */
export interface PublicPlanet {
    id: string;
    name: string;
    /** Stages completed (stamps), 0..10. */
    done: number;
    /** The stop it is at, 1..11 (`shipStop`). */
    stage: number;
    /** null when the group is under 5 people. */
    members: number | null;
    /** Hearts this week. */
    hearts: number;
    /** One of my own groups (shown with a ring; no heart button). */
    mine: boolean;
    /** I gave it a heart this week. */
    hearted: boolean;
    /** A5: a right line guess or a member who was there: a gold frame on the map (optional for older answers). */
    astro?: boolean;
}

export interface WeekPlanet {
    rank: number;
    hearts: number;
    planet: Pick<PublicPlanet, 'id' | 'name' | 'done' | 'stage'>;
}

export interface UniversePage {
    sort: UniverseSort;
    page: number;
    pageSize: number;
    total: number;
    planets: PublicPlanet[];
    heartsLeft: number;
    /** Hành tinh tuần of this week (picked from last week's hearts). */
    week: WeekPlanet[];
}

export interface GroupGame {
    slug: string;
    title: string;
    image: string;
}

export interface PlanetVisit {
    planet: PublicPlanet;
    games: GroupGame[];
    heartsLeft: number;
    reported: boolean;
    /** The group's one-line greeting, set in the planet settings (S1, N11). */
    greeting: string | null;
    /** Festival decorations on its Earth today (the same for every group). */
    festival: 'noel' | 'tet' | 'trungthu' | null;
}
