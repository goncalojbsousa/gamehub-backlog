/**
 * The top of the home page: one game a day on the billboard, and the ten best
 * of the selection. Both come from `src/data/selection.json` (best first, on
 * the publisher's real votes and engagement), so they cost no database read.
 */
import { PROMOTED_AGE, minAge } from '@/src/data/age-ratings';
import { playComboGames } from '@/src/data/playcombo-games';
import { isAdWalledGame, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import { HOME_EXCLUDED, onHome } from './home-excluded';
import { SHELF_MIN, type HomeShelves } from './shared';

export { HOME_EXCLUDED, onHome };

export interface Lobby {
    pick: PlayComboGame | null;
    /** The billboard for a player known to be under 18, when `pick` is a frame they never get (minor-blocked.ts): one of our own games. */
    kidPick: PlayComboGame | null;
    /** Small tiles around the billboard, so the first screen is full of games (as Poki and CrazyGames do). */
    featured: PlayComboGame[];
    top: PlayComboGame[];
    /** Games for two on one device. */
    together: PlayComboGame[];
    /** One rail per category the need-based shelves hardly reach. */
    rows: Array<{ category: PlayComboCategoryId; games: PlayComboGame[] }>;
}

const TOP = 10;
/** Enough to close the home's first grid on the widest screen; phones show six (featured-mosaic.tsx). */
const FEATURED = 15;
const MAX_PER_CATEGORY = 2;
/** The billboard turns through this many of the best games before one comes back. */
const BILLBOARD_POOL = 60;

/**
 * Two people on one device, as the makers describe their games: a parent and a child, or two friends.
 * Checkers Legend and Chess Master 3D: their makers only speak of an AI opponent; the owner keeps them here (23/12/2026).
 */
export const TOGETHER_IDS = [
    'ludo-legend', 'checkers-legend', 'snakes-and-ladders', 'master-checkers', 'chess-master-3d',
    'block-vs-block-ii', 'archery-king', 'racing-ball-3d', 'head-soccer-2023', 'j6t3h3sw8', '81lzoewoz', '12-minibattles-two-players',
];

/** The two above that the owner keeps: /family shows them early, inside the two rows a laptop has room for. */
export const OWNER_TOGETHER_IDS = ['checkers-legend', 'chess-master-3d'];

/**
 * Game9K's own games with a real mode for two on one device (docs 97 and 98), best for a family first.
 * tests/player/two-players.test.ts checks that each one has the mode in its code: add a game here
 * only once it does. Chip Khám Phá Cơ Thể is last, because small phones hide its two-player button.
 */
export const OWN_TOGETHER_IDS = [
    'g9k-o-an-quan', 'g9k-co-caro', 'g9k-co-vua-3d', 'g9k-tinh-nham',
    'g9k-fair-slice', 'g9k-animal-guess', 'g9k-time-train', 'g9k-dau-phao-tuyet',
    'g9k-immune-team', 'g9k-organ-tank', 'g9k-cell-patrol',
    'g9k-music-hall', 'g9k-winter-bells', 'g9k-earth-pin', 'g9k-chip-runner',
    'g9k-orbit-launch',
];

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
    // Our own games track nobody: one of them stands in for a child whose billboard would be a blocked frame.
    const own = playComboGames.filter((g) => g.url.startsWith('/g/') && !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id) && age(g) === 0);
    const kidPick = pick && blockedForMinors(pick.url) && own.length ? own[(dayNumber * 37) % own.length] : null;
    // The tiles turn with the day too, and never repeat the billboard or the top ten.
    const taken = new Set([pick?.id, ...top.map((g) => g.id)]);
    const rest = pool.filter((g) => !taken.has(g.id));
    const featured: PlayComboGame[] = [];
    for (let i = 0, at = dayNumber * 11; i < Math.min(FEATURED, rest.length); i++, at += 7) {
        // Seven may divide the pool's size and come round early: then the next free game.
        while (featured.includes(rest[at % rest.length])) at++;
        featured.push(rest[at % rest.length]);
    }
    const shown = playComboGames.filter((g) => !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id) && age(g) <= parseInt(PROMOTED_AGE, 10));
    // HTMLGames shows its own ad-blocker wall: its games go after the others (stable sort keeps the rest in order).
    const inRow = (category: PlayComboCategoryId) => shown.filter((g) => g.category === category).sort((a, b) => Number(isAdWalledGame(a)) - Number(isAdWalledGame(b)));
    const rows = ROWS.map((category) => ({ category, games: inRow(category).slice(0, ROW_SIZE).map(trim) })).filter((r) => r.games.length >= SHELF_MIN);
    const together = TOGETHER_IDS.map((id) => shown.find((g) => g.id === id)).filter((g): g is PlayComboGame => Boolean(g));
    return { pick: pick && trim(pick), kidPick: kidPick && trim(kidPick), featured: featured.map(trim), top: top.map(trim), together: together.length >= SHELF_MIN ? together.map(trim) : [], rows };
}

// isNewGame lives in ./shared: it runs in the browser, and this module
// imports the whole catalogue.
export { isNewGame } from './shared';
