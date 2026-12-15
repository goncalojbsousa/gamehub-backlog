import { fetchGamesList } from "@/src/services/igdbServices/getGames";
import GameSection from "@/src/components/game-section";
import IgdbUnavailable from "./igdb-unavailable";

/**
 * Loads the one IGDB shelf left on the homepage (A1: "Game đáng chờ", last on
 * the page), and keeps the page renderable when IGDB cannot be reached: the
 * section falls back to an empty list instead of throwing into error.tsx.
 */
async function loadUpcoming(): Promise<{ games: Game[]; failed: boolean }> {
  try {
    const [upcoming] = await fetchGamesList(['upcoming'], 24);
    return { games: upcoming ?? [], failed: false };
  } catch (error) {
    console.error('[home] Unable to load games from IGDB:', error instanceof Error ? error.message : error);
    return { games: [], failed: true };
  }
}

/**
 * The IGDB shelf, as its own async component streamed behind the Suspense
 * boundary in home.tsx, so the arcade shelves above never wait on IGDB.
 */
export default async function IgdbShelves() {
  const { games, failed } = await loadUpcoming();

  return (
    <>
      {failed && (
        <div role="status" className="mb-8 rounded-xl border border-border_detail bg-color_sec px-4 py-3 text-color_text sm:px-5 sm:py-4">
          <p className="text-sm">
            <IgdbUnavailable />
          </p>
        </div>
      )}
      <div className="mb-10 sm:mb-16">
        <GameSection
          titleKey="home.awaited"
          games={games}
          coverImageUrl={games[0]?.screenshots?.[0]?.url ?? ''}
          isLoading={!failed && games.length === 0}
        />
      </div>
    </>
  );
}
