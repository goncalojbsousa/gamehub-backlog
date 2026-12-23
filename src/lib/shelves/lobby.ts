/**
 * The top of the home page: one game a day on the billboard, and the ten best
 * of the selection. Both come from `src/data/selection.json` (best first, on
 * the publisher's real votes and engagement), so they cost no database read.
 */
import { PROMOTED_AGE, minAge } from '@/src/data/age-ratings';
import { playComboGames } from '@/src/data/playcombo-games';
import { isAdWalledGame, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import { SHELF_MIN, type HomeShelves } from './shared';

export interface Lobby {
    pick: PlayComboGame | null;
    /** Small tiles around the billboard, so the first screen is full of games (as Poki and CrazyGames do). */
    featured: PlayComboGame[];
    top: PlayComboGame[];
    /** Games for two on one device. */
    together: PlayComboGame[];
    /** One rail per category the need-based shelves hardly reach. */
    rows: Array<{ category: PlayComboCategoryId; games: PlayComboGame[] }>;
}

const TOP = 10;
const FEATURED = 6;
const MAX_PER_CATEGORY = 2;
/** The billboard turns through this many of the best games before one comes back. */
const BILLBOARD_POOL = 60;

/** Two people on one device, as the makers describe their games: a parent and a child, or two friends. */
export const TOGETHER_IDS = [
    'ludo-legend', 'checkers-legend', 'snakes-and-ladders', 'master-checkers', 'chess-master-3d',
    'block-vs-block-ii', 'archery-king', 'racing-ball-3d', 'head-soccer-2023', 'j6t3h3sw8', '81lzoewoz', '12-minibattles-two-players',
];

/**
 * Pure dice games stay in the catalogue but off the home page (owner,
 * 18/12/2026): no betting in them, yet winning is mostly luck.
 */
export const HOME_EXCLUDED: ReadonlySet<string> = new Set([
    'ludo-legend', // Ludo: the die says how far a piece goes
    'ludo-maximus', // Ludo, another maker
    'snakes-and-ladders', // the die alone decides, no choice at all
    'senet', // Egyptian race game: pieces move by the number thrown
    'empire-estate-pro', // Monopoly-like: the dice choose the land you stop on
    'stick-roll-arena', // the number rolled is the size of your army
]);

/** The games of a list that the home page may offer. Every home row goes through this or HOME_EXCLUDED. */
export const onHome = <T extends { id: string }>(games: readonly T[]): T[] => games.filter((g) => !HOME_EXCLUDED.has(g.id));

/** The need shelves for the home page: `games` too, because "Vì bạn đã chơi…" picks straight from it. */
export const homeOnly = (data: HomeShelves): HomeShelves => ({
    ...data,
    games: onHome(data.games),
    shelves: data.shelves.map((s) => ({ ...s, games: s.games.filter((g) => !HOME_EXCLUDED.has(g.slug)) })),
});

const ROWS: PlayComboCategoryId[] = ['sports', 'racing', 'adventure', 'girls'];
const ROW_SIZE = 12;

/** Only games with numbers behind them can be ranked; the hand-picked classics and our own have none. */
const isRanked = (g: PlayComboGame) => g.url.startsWith('https://play.gamepix.com/');
/** A game for a card: no description (cards do not show it, and it would ride along in the page's data). */
export const trim = (g: PlayComboGame): PlayComboGame => ({ ...g, description: '' });

export function buildLobby(day: string, hidden: ReadonlySet<string> = new Set(), ratings: Record<string, string> = {}): Lobby {
    const ranked = playComboGames.filter((g) => isRanked(g) && !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id));
    const age = (g: PlayComboGame) => minAge(g, ratings[g.id]);

    const perCategory = new Map<string, number>();
    const top = ranked
        .filter((g) => age(g) <= parseInt(PROMOTED_AGE, 10))
        .filter((g) => {
            const n = perCategory.get(g.category) ?? 0;
            perCategory.set(g.category, n + 1);
            return n < MAX_PER_CATEGORY;
        })
        .slice(0, TOP);

    // The billboard is the first thing a child sees: games for everyone only.
    const pool = ranked.filter((g) => age(g) === 0).slice(0, BILLBOARD_POOL);
    const dayNumber = Math.floor(Date.parse(`${day}T00:00:00.000Z`) / 86_400_000);
    // A step that shares no factor with the pool, so neighbours in the ranking are days apart.
    const pick = pool.length ? pool[(dayNumber * 37) % pool.length] : null;
    // The tiles turn with the day too, and never repeat the billboard or the top ten.
    const taken = new Set([pick?.id, ...top.map((g) => g.id)]);
    const rest = pool.filter((g) => !taken.has(g.id));
    const featured = rest.length
        ? Array.from({ length: Math.min(FEATURED, rest.length) }, (_, i) => rest[(dayNumber * 11 + i * 7) % rest.length]).filter((g, i, all) => all.indexOf(g) === i)
        : [];
    const shown = playComboGames.filter((g) => !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id) && age(g) <= parseInt(PROMOTED_AGE, 10));
    // HTMLGames shows its own ad-blocker wall: its games go after the others (stable sort keeps the rest in order).
    const inRow = (category: PlayComboCategoryId) => shown.filter((g) => g.category === category).sort((a, b) => Number(isAdWalledGame(a)) - Number(isAdWalledGame(b)));
    const rows = ROWS.map((category) => ({ category, games: inRow(category).slice(0, ROW_SIZE).map(trim) })).filter((r) => r.games.length >= SHELF_MIN);
    const together = TOGETHER_IDS.map((id) => shown.find((g) => g.id === id)).filter((g): g is PlayComboGame => Boolean(g));
    return { pick: pick && trim(pick), featured: featured.map(trim), top: top.map(trim), together: together.length >= SHELF_MIN ? together.map(trim) : [], rows };
}

// isNewGame lives in ./shared: it runs in the browser, and this module
// imports the whole catalogue.
export { isNewGame } from './shared';
