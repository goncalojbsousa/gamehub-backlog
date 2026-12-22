/**
 * The one number of games Game9K publishes (owner, 20/12/2026): "hơn 1.970 game",
 * "over 1,970 games". It is the count of games that open on Game9K
 * (`openPlayComboGames`: the catalogue minus removed games; 1.975 on 20/12/2026, matching
 * Supabase GameCuration 667 SHELF + 1.308 TRIAL), written with "over". The figure stays 1.970 as the
 * catalogue grows (owner, 22/12/2026).
 * Server and tools only: the catalogue is far too big for the browser.
 */
import { openPlayComboGames } from '@/src/data/playcombo-games';
import { ownGames, RETIRED_OWN_GAMES } from '@/src/data/own-games';

/** Exact count, for docs/press/README.md. */
export const libraryCount = (): number => openPlayComboGames.length;

/**
 * The published figure, fixed by the owner: "hơn 1.970" stays even when the catalogue grows
 * past 1.980 (owner, 22/12/2026). Only the owner changes it; the test fails if the catalogue
 * falls below it, so the claim "over …" stays true.
 */
export const PUBLISHED_GAMES = 1970;

/** The figure every page and press text shows as "over …". */
export const libraryFloor = (): number => PUBLISHED_GAMES;

/** Own games still on the shelf (the retired ones only open from old links). */
export const ownOnShelf = (): number => ownGames.filter((g) => !RETIRED_OWN_GAMES.has(g.id)).length;
