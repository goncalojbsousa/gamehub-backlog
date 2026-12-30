/**
 * The top of the home page: one game a day on the billboard, the tiles around it and the row of ten.
 * Since 30/12/2026 (owner, docs/nghiep-vu/158-trang-chu-khong-gamepix.md, step 1) all three take only
 * Game9K's own games and the games of studios that signed with Game9K, never a publisher's embed.
 * The two-player row (`together`) holds only our own games too; the rows below it (`rows`) still take the
 * whole selection (best first).
 */
import { PROMOTED_AGE, minAge } from '@/src/data/age-ratings';
import { playComboGames } from '@/src/data/playcombo-games';
import { isAdWalledGame, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import { isStudioSlug } from '@/src/lib/catalog/shared';
import { HOME_EXCLUDED, onHome } from './home-excluded';
import { SHELF_MIN, type HomeShelves } from './shared';

export { HOME_EXCLUDED, onHome };

export interface Lobby {
    pick: PlayComboGame | null;
    /** The billboard for a player known to be under 18, when `pick` is a frame they never get (minor-blocked.ts): one of our own games. */
    kidPick: PlayComboGame | null;
    /** Small tiles around the billboard, so the first screen is full of games (as Poki and CrazyGames do). */
    featured: PlayComboGame[];
    /** Ten more games for the day. Not a ranking: our own games have no publisher's votes to rank by. */
    top: PlayComboGame[];
    /** Our own games for two on one device. */
    together: PlayComboGame[];
    /** One rail per category the need-based shelves hardly reach. */
    rows: Array<{ category: PlayComboCategoryId; games: PlayComboGame[] }>;
}

const TOP = 10;
/** Enough to close the home's first grid on the widest screen; phones show six (featured-mosaic.tsx). */
const FEATURED = 15;
/** The row of ten goes past this only when there are too few categories to fill it. Three: most of our own games are puzzles, and three categories hold one game each. */
const MAX_PER_CATEGORY = 3;

/**
 * Two people on one device, as the makers describe their games: a parent and a child, or two friends.
 * For /family, search and the game plan; the home page's row uses OWN_TOGETHER_IDS.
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
 * only once it does. Chip Khám Phá Cơ Thể comes late: on a phone the two have to turn the phone on its side.
 * They are the home page's whole two-player row since 30/12/2026 (docs/nghiep-vu/158-trang-chu-khong-gamepix.md).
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

const isOwn = (g: PlayComboGame) => g.url.startsWith('/g/');

/**
 * A studio that signed with Game9K: a game from `CatalogGame` (`st-…`, src/lib/catalog/studio.ts) with its studio
 * attached. An admin can only approve one that came with the studio's signed rights declaration (declaration.ts).
 * A picture is asked for too: the billboard is nothing without one.
 */
export const isSignedStudioGame = (g: PlayComboGame): boolean => isStudioSlug(g.id) && Boolean(g.studio) && Boolean(g.image) && !blockedForMinors(g.url);

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Every game once, `step` places apart (neighbours in the list are of the same kind and week), starting at the `start`-th of that order. */
function turned(games: readonly PlayComboGame[], start: number, step: number): PlayComboGame[] {
    while (games.length && gcd(step, games.length) > 1) step++;
    return games.map((_, i) => games[((start + i) * step) % games.length]);
}

/** A game for a card: no description (cards do not show it, and it would ride along in the page's data). */
export const trim = (g: PlayComboGame): PlayComboGame => ({ ...g, description: '' });

const dayNumber = (day: string) => Math.floor(Date.parse(`${day}T00:00:00.000Z`) / 86_400_000);
/** Our own games for everyone that are on the shelf. */
const ownForAll = (hidden: ReadonlySet<string>, ratings: Record<string, string>) =>
    playComboGames.filter((g) => isOwn(g) && !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id) && minAge(g, ratings[g.id]) === 0);

/**
 * The net under the billboard (PR #540): should the day's pick ever be a frame that under-18s never get,
 * one of our own games, which track nobody, stands in for them. Null while the pick is fine for everyone.
 */
export function kidStandIn(pick: PlayComboGame | null, day: string, hidden: ReadonlySet<string> = new Set(), ratings: Record<string, string> = {}): PlayComboGame | null {
    if (!pick || !blockedForMinors(pick.url)) return null;
    return turned(ownForAll(hidden, ratings), dayNumber(day), 37)[0] ?? null;
}

/** `studio`: playable games from the database; only those of signed studios are used, so the whole playable list may be passed. */
export function buildLobby(day: string, hidden: ReadonlySet<string> = new Set(), ratings: Record<string, string> = {}, studio: readonly PlayComboGame[] = []): Lobby {
    const age = (g: PlayComboGame) => minAge(g, ratings[g.id]);
    const n = dayNumber(day);

    // These areas are the first thing a child sees: games for everyone only.
    const pool = [...ownForAll(hidden, ratings), ...studio.filter((g) => isSignedStudioGame(g) && !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id) && age(g) === 0)];
    const pick = turned(pool, n, 37)[0] ?? null;

    // The three areas share no game on the same day. A few per category first, for variety; then whatever comes next, so the row is full.
    const perCategory = new Map<string, number>();
    const spread: PlayComboGame[] = [];
    const more: PlayComboGame[] = [];
    for (const g of turned(pool, n * TOP, 23)) {
        if (g === pick) continue;
        const count = perCategory.get(g.category) ?? 0;
        perCategory.set(g.category, count + 1);
        (count < MAX_PER_CATEGORY ? spread : more).push(g);
    }
    const top = [...spread, ...more].slice(0, TOP);

    const taken = new Set([pick, ...top]);
    const featured = turned(pool.filter((g) => !taken.has(g)), n * FEATURED, 7).slice(0, FEATURED);

    const kidPick = kidStandIn(pick, day, hidden, ratings);
    const shown = playComboGames.filter((g) => !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id) && age(g) <= parseInt(PROMOTED_AGE, 10));
    // HTMLGames shows its own ad-blocker wall: its games go after the others (stable sort keeps the rest in order).
    const inRow = (category: PlayComboCategoryId) => shown.filter((g) => g.category === category).sort((a, b) => Number(isAdWalledGame(a)) - Number(isAdWalledGame(b)));
    const rows = ROWS.map((category) => ({ category, games: inRow(category).slice(0, ROW_SIZE).map(trim) })).filter((r) => r.games.length >= SHELF_MIN);
    const together = OWN_TOGETHER_IDS.map((id) => shown.find((g) => g.id === id)).filter((g): g is PlayComboGame => Boolean(g));
    return { pick: pick && trim(pick), kidPick: kidPick && trim(kidPick), featured: featured.map(trim), top: top.map(trim), together: together.length >= SHELF_MIN ? together.map(trim) : [], rows };
}

// isNewGame lives in ./shared: it runs in the browser, and this module
// imports the whole catalogue.
export { isNewGame } from './shared';
