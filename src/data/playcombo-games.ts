import catalog from './playcombo-games.json';
import { ownGames } from './own-games';
import { isRemovedGame, type PlayComboGame } from './playcombo';

/**
 * The mirrored PlayCombo catalog.
 *
 * Kept as a JSON module (and re-exported through `playcombo.ts`) so the arcade
 * ships with the build instead of costing a database round trip: none of it is
 * per-user, so there is nothing to write and nothing to keep in sync at runtime.
 *
 * Refresh procedure: re-run the extraction against the source repo's `index.html`
 * (`listaGiochi`) and overwrite `playcombo-games.json`; `scripts/*` is not needed
 * here because the shape is validated below at import time.
 */
const games = catalog as PlayComboGame[];

/** Guards against a malformed refresh shipping an empty or half-broken arcade. */
const valid = games.filter(
    (game) =>
        typeof game.id === 'string' &&
        typeof game.title === 'string' &&
        game.title.length > 0 &&
        typeof game.url === 'string' &&
        /^https?:\/\//.test(game.url)
);

/**
 * The extraction that built `playcombo-games.json` gave five rows a shared id -
 * the whole "Hidden Object" family shipped as `hiddenobject`, and the two Kids
 * Happy Kitchen cards as `kidshappykit`.
 *
 * That id is not a label, it is the route (`/play/<id>`) and the key the
 * backlog and reviews are stored under, so a collision is a real defect: React
 * saw duplicate list keys, every one of the five opened the *first* game, and a
 * status saved on one appeared on all of them. Nothing in the database
 * referenced those ids, so they are repaired here, at load, which also means a
 * future re-extraction cannot reintroduce the problem.
 *
 * The first row keeps its id; later collisions get their title as a suffix, and
 * a numeric one if even that is taken.
 */
const slugify = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40);

function withUniqueIds(games: PlayComboGame[]): PlayComboGame[] {
    const taken = new Set<string>();
    return games.map((game) => {
        if (!taken.has(game.id)) {
            taken.add(game.id);
            return game;
        }
        const base = `${game.id}-${slugify(game.title)}`;
        let candidate = base;
        let suffix = 2;
        while (taken.has(candidate)) {
            candidate = `${base}-${suffix}`;
            suffix += 1;
        }
        taken.add(candidate);
        return { ...game, id: candidate };
    });
}

/** Every catalogue game, Game9K's own first, removed ones included: only for naming old history and pins. */
export const allPlayComboGames: PlayComboGame[] = withUniqueIds([...ownGames, ...valid]);

/** The playable catalogue: card and gambling games are removed. */
export const playComboGames: PlayComboGame[] = allPlayComboGames.filter((game) => !isRemovedGame(game));

export function gamesByCategory(category: PlayComboGame['category']): PlayComboGame[] {
    return playComboGames.filter((game) => game.category === category);
}

export function getPlayComboGame(id: string): PlayComboGame | undefined {
    return playComboGames.find((game) => game.id === id);
}

/** Any catalogue game, removed or not (titles in history and pins). */
export function getAnyPlayComboGame(id: string): PlayComboGame | undefined {
    return allPlayComboGames.find((game) => game.id === id);
}

/** Case- and accent-insensitive search; the catalog is English and so is search. */
export function searchPlayComboGames(query: string, limit = 60): PlayComboGame[] {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return playComboGames
        .filter(
            (game) =>
                game.title.toLowerCase().includes(needle) ||
                game.description.toLowerCase().includes(needle)
        )
        .slice(0, limit);
}

export const playComboCount = playComboGames.length;
