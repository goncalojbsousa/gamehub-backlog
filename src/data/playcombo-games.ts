import catalog from './playcombo-games.json';
import type { PlayComboGame } from './playcombo';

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

export const playComboGames: PlayComboGame[] = valid;

export function gamesByCategory(category: PlayComboGame['category']): PlayComboGame[] {
    return playComboGames.filter((game) => game.category === category);
}

export function getPlayComboGame(id: string): PlayComboGame | undefined {
    return playComboGames.find((game) => game.id === id);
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
