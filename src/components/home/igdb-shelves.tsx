import { fetchGamesList } from "@/src/services/igdbServices/getGames";
import GameSection from "@/src/components/game-section";
import IgdbUnavailable from "./igdb-unavailable";

type GameLists = [Game[], Game[], Game[], Game[]];

/**
 * Loads the four IGDB shelves, and keeps the homepage renderable when IGDB
 * cannot be reached (missing or invalid credentials, upstream outage): the
 * sections fall back to empty lists instead of throwing the route into error.tsx.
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

/**
 * The IGDB shelves, as their own async component.
 *
 * This is deliberately separate from the homepage shell: `fetchGamesList` does
 * four authenticated IGDB queries, and while it is the slowest thing on the page
 * it is also the least urgent - a visitor can already be playing an arcade game
 * by then. Rendering it inside `<Suspense>` means the shell (hero + arcade) is
 * flushed first and these four grids stream in when the data arrives, instead of
 * the whole document waiting behind an API round trip.
 *
 * The `Suspense` boundary lives in `home.tsx`; this file owns only the fetching
 * and the four sections, so the fallback can be a plain static skeleton with no
 * dependency on this code path.
 */
export default async function IgdbShelves() {
  const { lists, failed } = await loadGameLists();
  const [gamesPopularYear, gamesPopular, gamesUpcoming, gamesRecent] = lists;

  return (
    <>
      {failed && (
        <div
          role="status"
          className="mb-8 rounded-xl border border-border_detail bg-color_sec px-4 py-3 text-color_text sm:px-5 sm:py-4"
        >
          {/* Fetched games are the thing that failed; the message is rendered by
              the client component that owns the translations. */}
          <p className="text-sm">
            <IgdbUnavailable />
          </p>
        </div>
      )}

      {/* "Sắp ra mắt" (home.comingSoon) is the first IGDB shelf by product decision: it sits
          directly below the arcade block ("Kho game chơi ngay"), so it is the
          first IGDB row a visitor sees. Streaming is unchanged - the Suspense
          boundary in home.tsx still wraps all four shelves. */}
      <div className="mb-10 sm:mb-16">
        <GameSection
          titleKey="home.comingSoon"
          games={gamesUpcoming}
          coverImageUrl={gamesUpcoming[0]?.screenshots?.[0]?.url ?? ''}
          isLoading={!failed && gamesUpcoming.length === 0}
        />
      </div>

      {/* Popular Games Section */}
      <div className="mb-10 sm:mb-16">
        <GameSection
          titleKey="home.trending"
          games={gamesPopular}
          coverImageUrl={gamesPopular[0]?.screenshots?.[0]?.url ?? ''}
          isLoading={!failed && gamesPopular.length === 0}
        />
      </div>

      {/* Best-of-the-year shelf (heading comes from home.bestOf2024) */}
      <div className="mb-10 sm:mb-16">
        <GameSection
          titleKey="home.bestOf2024"
          games={gamesPopularYear}
          coverImageUrl={gamesPopularYear[0]?.screenshots?.[0]?.url ?? ''}
          isLoading={!failed && gamesPopularYear.length === 0}
        />
      </div>

      {/* Recent Games Section */}
      <div className="mb-10 sm:mb-16">
        <GameSection
          titleKey="home.recentlyReleased"
          games={gamesRecent}
          coverImageUrl={gamesRecent[0]?.screenshots?.[0]?.url || ''}
          isLoading={!failed && gamesRecent.length === 0}
        />
      </div>

    </>
  );
}
