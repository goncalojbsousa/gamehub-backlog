import { PROMOTED_AGE } from "@/src/data/age-ratings";
import { Suspense } from "react";
import HomePage from "@/src/app/home";
import IgdbShelf from "@/src/components/home/igdb-shelf";
import { GameSectionSkeleton } from "@/src/components/skeleton";
import { homeShelves } from "@/src/lib/shelves/server";
import { ageRatings, hiddenSlugs } from "@/src/lib/shelves/hidden";
import { buildLobby } from "@/src/lib/shelves/lobby";
import { vnDay } from "@/src/lib/player/ids";
import { PLAYCOMBO_CATEGORIES } from "@/src/data/playcombo";
import { playableGames } from "@/src/lib/catalog/studio";
import { SHELF_MIN } from "@/src/lib/shelves/shared";
import { SEASONAL_EVENTS } from "@/src/lib/events/seasonal";
import { expertVerifiedSlugs } from "@/src/lib/expert/verified";
import { verifiedRow } from "@/src/lib/shelves/verified";

/**
 * Prebuilt and served from the cache, rebuilt in the background every 10
 * minutes (the lifetime of the shelf cache): nobody waits for the database or
 * for IGDB. Everything personal - session, "Chơi tiếp", the daily card - loads
 * in the browser afterwards.
 */
export const revalidate = 600;

export default async function Home() {
  // Without a known age (D3) the home leaves out 18+ games.
  const [shelves, hidden, ratings, games, verified] = await Promise.all([
    homeShelves(PROMOTED_AGE),
    hiddenSlugs(),
    ageRatings(),
    playableGames(),
    // S5 · S4's cached read; a failure answers [] (no row, no marks).
    expertVerifiedSlugs().catch(() => [] as string[]),
  ]);
  const today = vnDay();
  const lobby = buildLobby(today, new Set(hidden), ratings);
  // A door that opens on a near-empty page is worse than no door.
  // Each season's festive row, resolved here so only playable games reach the page.
  const byId = new Map(games.map((g) => [g.id, g]));
  const seasonPicks = Object.fromEntries(
    SEASONAL_EVENTS.map((e) => [e.slug, e.picks.map((id) => byId.get(id)).filter((g) => g !== undefined)]),
  );
  // S5 · N1: verified games still on the shelf, newest verification first; none → no row.
  const verifiedGames = verifiedRow(verified, games, ratings);
  const categories = PLAYCOMBO_CATEGORIES.map((c) => c.id).filter((id) => games.filter((g) => g.category === id).length >= SHELF_MIN);
  return (
    <HomePage
      igdbShelves={
        <Suspense fallback={<GameSectionSkeleton cardCount={6} />}>
          <IgdbShelf type="upcoming" titleKey="home.awaited" />
        </Suspense>
      }
      shelves={shelves}
      lobby={lobby}
      categories={categories}
      seasonPicks={seasonPicks}
      today={today}
      verifiedSlugs={verified}
      verifiedGames={verifiedGames}
    />
  );
}
