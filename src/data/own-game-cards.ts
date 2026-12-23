import { ownGames } from './own-games';
import type { OwnGameCard } from './own-game-rules';

/**
 * Server only: what a client component needs to draw a link to these own games, in the order of `ids`
 * (unknown ids are left out). The page passes them as props, so the browser gets the few games it shows
 * and not the list of all of them.
 */
export function ownGameCards(ids: ReadonlyArray<string | undefined>): OwnGameCard[] {
    return ids.flatMap((id) => ownGames.filter((g) => g.id === id).map(({ id, title, image }) => ({ id, title, image })));
}
