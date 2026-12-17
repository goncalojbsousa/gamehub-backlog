/**
 * S2 · 9K universe (design v5, N9/N10): pure rules shared by the server and the pages.
 * No server imports: the map component uses the projection and colours.
 * Rules: docs/nghiep-vu/15-vu-tru-9k.md.
 */
import { PLANET_THEMES, groupPlanetTheme, type PlanetTheme } from '@/src/lib/planet/themes';

export const UNIVERSE_SORTS = ['near', 'new', 'level', 'hearts'] as const;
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
/** The cube the coordinates live in (FriendGroup_pos_check). */
export const EDGE = 99;
/** Rings drawn on the map; the first one is the centre kept for Game9K. */
export const RINGS = [9, 33, 66, 99] as const;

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

/** The planet a group shows: its chosen theme if known, else the one picked from its id. */
export function planetTheme(groupId: string, themeId: string | null): PlanetTheme {
    return (themeId && PLANET_THEMES.find((t) => t.id === themeId)) || groupPlanetTheme(groupId);
}

/** Squared distance, enough to sort by. */
export function distance2(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): number {
    return (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
}

/**
 * Top-down map: X across, Y up, in an SVG viewBox of -100..100. Z (toward the viewer
 * when positive) becomes the dot's size and how solid it looks.
 */
export function project(p: { x: number; y: number; z: number }): { cx: number; cy: number; r: number; opacity: number } {
    const depth = (Math.max(-EDGE, Math.min(EDGE, p.z)) + EDGE) / (2 * EDGE); // 0 far … 1 near
    return { cx: p.x, cy: -p.y, r: Math.round((2.4 + depth * 2.8) * 10) / 10, opacity: Math.round((0.5 + depth * 0.5) * 100) / 100 };
}

const ELEMENT_COLOURS: Record<string, string> = {
    kim: '#facc15', // Kim: vàng
    thuy: '#3b82f6', // Thủy: lam
    hoa: '#ef4444', // Hỏa: đỏ
    tho: '#f59e0b', // Thổ: cam đất
    moc: '#22c55e', // Mộc: lục
    meadow: '#86efac',
    spring: '#f9a8d4',
    summer: '#38bdf8',
    autumn: '#fb923c',
    winter: '#e0f2fe',
};
const ZODIAC_COLOURS = ['#a78bfa', '#c084fc', '#818cf8', '#2dd4bf', '#fbbf24', '#f472b6'];

/** The dot colour of a planet on the map (no picture: 60 pictures are too heavy on a phone). */
export function planetColour(theme: PlanetTheme): string {
    if (ELEMENT_COLOURS[theme.id]) return ELEMENT_COLOURS[theme.id];
    const i = PLANET_THEMES.indexOf(theme);
    return ZODIAC_COLOURS[(i < 0 ? 0 : i) % ZODIAC_COLOURS.length];
}

/** API error code for a refused heart, from the trigger's message (or a duplicate key). */
export function heartError(message: string): { code: string; status: number } | null {
    if (message.includes('planet_heart.limit')) return { code: 'universe.heart_limit', status: 409 };
    if (message.includes('planet_heart.own')) return { code: 'universe.heart_own', status: 403 };
    if (message.includes('planet_heart.hidden')) return { code: 'universe.not_found', status: 404 };
    if (message.includes('PlanetHeart_pkey') || /unique constraint/i.test(message)) return { code: 'universe.heart_twice', status: 409 };
    return null;
}

/** One planet as the pages see it: no member names, emails or ids. */
export interface PublicPlanet {
    id: string;
    name: string;
    theme: string;
    level: number;
    x: number;
    y: number;
    z: number;
    /** null when the group is under 5 people. */
    members: number | null;
    /** Hearts this week. */
    hearts: number;
    /** One of my own groups (shown with a ring; no heart button). */
    mine: boolean;
    /** I gave it a heart this week. */
    hearted: boolean;
}

export interface WeekPlanet {
    rank: number;
    hearts: number;
    planet: Pick<PublicPlanet, 'id' | 'name' | 'theme' | 'level' | 'x' | 'y' | 'z'>;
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
}
