'use server';

import { fetchGamesList } from "@/src/services/igdbServices/getGames";
import HomePage from "@/src/app/home";
import { checkIsAuthenticated } from "@/src/lib/auth/checkIsAuthenticated";

type GameLists = [Game[], Game[], Game[], Game[]];

/**
 * The homepage renders live catalog data from IGDB and reads the visitor's
 * session, so it can never be prerendered meaningfully. Declaring it dynamic
 * keeps Next from baking a build-time snapshot (which, without IGDB credentials
 * configured in the build environment, is the "catalog unavailable" error state)
 * into the static output.
 */
export const dynamic = 'force-dynamic';

/**
 * Loads the four homepage sections from IGDB.
 *
 * The homepage must stay renderable even when IGDB cannot be reached (missing or
 * invalid credentials, upstream outage). In that case the sections fall back to
 * empty lists instead of throwing and taking the whole route down to error.tsx.
 */
async function loadGameLists(): Promise<{ lists: GameLists; failed: boolean }> {
  try {
    const [popularYear, popular, upcoming, recent] = await fetchGamesList(
      ['popular2024', 'popular', 'upcoming', 'recent'],
      48
    );

    return {
      lists: [popularYear ?? [], popular ?? [], upcoming ?? [], recent ?? []],
      failed: false,
    };
  } catch (error) {
    console.error(
      '[home] Unable to load games from IGDB:',
      error instanceof Error ? error.message : error
    );

    return { lists: [[], [], [], []], failed: true };
  }
}

export default async function Home() {
  const { lists, failed } = await loadGameLists();
  const [gamesPopularYear, gamesPopular, gamesUpcoming, gamesRecent] = lists;

  // Auth must never block the page: if the session provider is misconfigured
  // we degrade to the signed-out view instead of crashing.
  let isAuthenticated = false;
  try {
    isAuthenticated = await checkIsAuthenticated();
  } catch (error) {
    console.error(
      '[home] Unable to resolve session:',
      error instanceof Error ? error.message : error
    );
  }

  return <HomePage
    gamesPopularYear={gamesPopularYear}
    gamesPopular={gamesPopular}
    gamesUpcoming={gamesUpcoming}
    gamesRecent={gamesRecent}
    isAuthenticated={isAuthenticated}
    gamesUnavailable={failed}
  />;
}
