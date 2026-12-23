import catalog from './playcombo-games.json';
import selection from './selection.json';
import { ownGames, RETIRED_OWN_GAMES } from './own-games';
import { isRemovedGame, matchText, type PlayComboGame } from './playcombo';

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

const byId = new Map(allPlayComboGames.map((game) => [game.id, game]));

/** The owner's own 3D campus: always in, though it has no publisher numbers. */
const CAMPUS_3D = 'studio-dda3ef34-52d8-4447-b0f4-9536d464b522';

/**
 * The games Game9K puts forward: few and good rather than everything there is.
 * Every list, search, suggestion and count uses this one: our own, then best first.
 * Chosen by `tools/catalog/curate.mjs`; the rules are in docs/nghiep-vu/08-tuyen-chon-game.md.
 */
export const playComboGames: PlayComboGame[] = [...ownGames.map((game) => game.id).filter((id) => !RETIRED_OWN_GAMES.has(id)), ...(selection as string[]), CAMPUS_3D]
    .map((id) => byId.get(id))
    .filter((game): game is PlayComboGame => game !== undefined && !isRemovedGame(game));

/**
 * Position in the catalogue file, where new games are appended; Game9K's own games, newer than that
 * file, come after it in the order of their own list; a studio game (in neither) counts as newest.
 */
const ownIds = new Set(ownGames.map((game) => game.id));
const filePosition = new Map(
    [...allPlayComboGames.filter((game) => !ownIds.has(game.id)), ...allPlayComboGames.filter((game) => ownIds.has(game.id))].map((game, i) => [game.id, i]),
);
export const addedOrder = (id: string): number => filePosition.get(id) ?? allPlayComboGames.length;

const selected = new Set(playComboGames.map((game) => game.id));
export const isSelectedGame = (id: string): boolean => selected.has(id);

/**
 * Games that open from their own link: the selection, plus the older catalogue
 * that is no longer listed, so shared links, history and favourites keep working.
 */
export const openPlayComboGames: PlayComboGame[] = allPlayComboGames.filter((game) => !isRemovedGame(game));

export function gamesByCategory(category: PlayComboGame['category']): PlayComboGame[] {
    return playComboGames.filter((game) => game.category === category);
}

export function getPlayComboGame(id: string): PlayComboGame | undefined {
    const game = byId.get(id);
    return game && !isRemovedGame(game) ? game : undefined;
}

/** Any catalogue game, removed or not (titles in history and pins). */
export function getAnyPlayComboGame(id: string): PlayComboGame | undefined {
    return byId.get(id);
}

/** Case- and accent-insensitive search; the catalog is English and so is search. */
export function searchPlayComboGames(query: string, limit = 60): PlayComboGame[] {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return playComboGames
        .filter(
            (game) =>
                game.title.toLowerCase().includes(needle) ||
                matchText(game).toLowerCase().includes(needle)
        )
        .slice(0, limit);
}

export const playComboCount = playComboGames.length;
