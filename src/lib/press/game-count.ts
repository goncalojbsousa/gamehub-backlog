/**
 * The one number of games Game9K publishes (owner, 20/12/2026): "hơn 1.970 game",
 * "over 1,970 games". It is the count of games that open on Game9K
 * (`openPlayComboGames`: the catalogue minus removed games; 1.975 on 20/12/2026, matching
 * Supabase GameCuration 667 SHELF + 1.308 TRIAL), rounded down to ten and written with "over".
 * Server and tools only: the catalogue is far too big for the browser.
 */
import { openPlayComboGames } from '@/src/data/playcombo-games';
import { ownGames, RETIRED_OWN_GAMES } from '@/src/data/own-games';

/** Exact count, for docs/press/README.md. */
export const libraryCount = (): number => openPlayComboGames.length;

/** The published figure: the count rounded down to ten (1.975 → 1.970), shown as "over …". */
export const libraryFloor = (): number => Math.floor(libraryCount() / 10) * 10;

/** Own games still on the shelf (the retired ones only open from old links). */
export const ownOnShelf = (): number => ownGames.filter((g) => !RETIRED_OWN_GAMES.has(g.id)).length;
