/**
 * A1 · Home shelf types and constants shared by the server (`home.ts`) and the
 * client (`home-shelves.tsx`, `taste.ts`). No catalogue import here: the
 * catalogue (2,000+ games) stays on the server.
 */

import type { PlayComboCategoryId, PlayComboGame } from '@/src/data/playcombo';

export type HomeShelfId = 'quick' | 'brain' | 'friends' | 'fresh';
export const HOME_SHELF_IDS: HomeShelfId[] = ['quick', 'brain', 'friends', 'fresh'];
export const SHELF_SIZE = 24;
/** A shelf with fewer games than this is left out rather than shown half-empty. */
export const SHELF_MIN = 4;

/** Mirror of the curation seed, for when the database cannot be read. */
export const CATEGORY_SKILLS: Record<PlayComboCategoryId, [string, string | null]> = {
    puzzle: ['LOGIC', null],
    '2048': ['LOGIC', 'MATH'],
    memory: ['MEMORY', 'LOGIC'],
    mahjong: ['MEMORY', 'LOGIC'],
    match3: ['LOGIC', 'MEMORY'],
    cards: ['MEMORY', 'LOGIC'],
    quiz: ['LANGUAGE', 'MEMORY'],
    shooter: ['REFLEX', null],
    stickman: ['REFLEX', null],
    arcade: ['REFLEX', null],
    racing: ['REFLEX', null],
    sports: ['REFLEX', null],
    platform: ['REFLEX', 'LOGIC'],
    adventure: ['REFLEX', 'LOGIC'],
    girls: ['CREATIVITY', null],
};

export interface ShelfGame {
    slug: string;
    /** Quality score 0..100, null until the nightly job has scored the game. */
    q: number | null;
    /** Rounds in the last 7 days, scaled 0..1 against the busiest game. */
    trend: number;
    /** 1 for a game added today, falling to 0 at 30 days. */
    fresh: number;
    skills: string[];
    age: string;
    /** Catalogue order (provider order, interleaved across categories): the tie-break. */
    rank: number;
    /** E2: a game in its soft-launch trial; trial games come first for the discovery slots. */
    trial?: boolean;
}

export interface HomeShelves {
    generatedAt: string;
    source: 'db' | 'catalogue';
    shelves: Array<{ id: HomeShelfId; games: ShelfGame[] }>;
    /** Card data for every game on the shelves, so clients need not bundle the catalogue. */
    games: PlayComboGame[];
}

/** Base order before the client's taste: 0.30 Q + 0.15 trend + 0.10 freshness (taste is 0.45). */
export function baseScore(g: ShelfGame): number {
    return 0.3 * ((g.q ?? 50) / 100) + 0.15 * g.trend + 0.1 * g.fresh;
}

export const NEW_DAYS = 30;
/** The selection opened on this day with 194 games at once: those are the catalogue, not arrivals. */
export const SELECTION_OPENED = '2026-12-16';

/**
 * True when the game joined the selection after it opened, less than 30 days
 * before `today` (YYYY-MM-DD): its tile says "Mới". A mark on most tiles would
 * mean nothing, so the opening batch never wears it.
 */
export function isNewGame(game: Pick<PlayComboGame, 'added'>, today: string): boolean {
    if (!game.added || game.added <= SELECTION_OPENED) return false;
    const age = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${game.added}T00:00:00Z`)) / 86_400_000;
    return age >= 0 && age < NEW_DAYS;
}
