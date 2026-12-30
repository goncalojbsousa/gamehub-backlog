/**
 * A1 · Home shelf types and constants shared by the server (`home.ts`) and the
 * client (`home-shelves.tsx`, `taste.ts`). No catalogue import here: the
 * catalogue (1,970+ games) stays on the server.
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
    /** A game whose frame shows its own ad-blocker wall (HTMLGames): always after the others. */
    demoted?: boolean;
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

/** Puts demoted games after the others; 0 between two games of the same kind. */
export const demotedLast = (a: { demoted?: boolean }, b: { demoted?: boolean }) => Number(Boolean(a.demoted)) - Number(Boolean(b.demoted));

export const NEW_DAYS = 30;
/** On the "Mới lên kệ" rail a tile says "Mới" for this long. */
export const RAIL_NEW_DAYS = 14;
/** The selection opened on this day with 194 games at once: those are the catalogue, not arrivals. */
export const SELECTION_OPENED = '2026-12-16';

/**
 * True when the game joined the selection after it opened, less than 30 days
 * before `today` (YYYY-MM-DD): its tile says "Mới". A mark on most tiles would
 * mean nothing, so the opening batch never wears it.
 */
export function isNewGame(game: Pick<PlayComboGame, 'added'>, today: string, days: number = NEW_DAYS): boolean {
    if (!game.added || game.added <= SELECTION_OPENED) return false;
    const age = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${game.added}T00:00:00Z`)) / 86_400_000;
    return age >= 0 && age < days;
}

/** Doc 80 · Light games first, everything else after them; both keep their order and nothing is dropped. */
export function lightFirst<T extends Pick<PlayComboGame, 'fit'>>(games: readonly T[]): T[] {
    return [...games.filter((g) => g.fit), ...games.filter((g) => !g.fit)];
}

/** How many cards lead a rail: a phone's first swipe, a laptop's first row. */
export const RAIL_LEAD = 6;

/**
 * Owner 18/12/2026: "Giải trí 5 phút", "Rèn trí nhớ và logic" and "Chơi cùng
 * bạn" all opened with the same own games (they score highest everywhere), so
 * the home looked like a bug. A game now leads at most one rail: walking the
 * rails top to bottom, games already in an earlier rail's lead move to the end
 * of this one (order otherwise kept). `fixed` rails (the ten of the day) keep
 * their order but still count as seen.
 */
export function spreadLeads<T extends { id: string }>(rails: T[][], fixed: boolean[] = [], lead = RAIL_LEAD): T[][] {
    const seen = new Set<string>();
    return rails.map((games, i) => {
        const out = fixed[i] ? games : [...games.filter((g) => !seen.has(g.id)), ...games.filter((g) => seen.has(g.id))];
        for (const g of out.slice(0, lead)) seen.add(g.id);
        return out;
    });
}
