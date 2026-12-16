import { PROMOTED_AGE } from "@/src/data/age-ratings";
import { Suspense } from "react";
import HomePage from "@/src/app/home";
import IgdbShelf from "@/src/components/home/igdb-shelf";
import { GameSectionSkeleton } from "@/src/components/skeleton";
import { homeShelves } from "@/src/lib/shelves/server";

/**
 * Prebuilt and served from the cache, rebuilt in the background every 10
 * minutes (the lifetime of the shelf cache): nobody waits for the database or
 * for IGDB. Everything personal - session, "Chơi tiếp", the daily card - loads
 * in the browser afterwards.
 */
export const revalidate = 600;

export default async function Home() {
  // Without a known age (D3) the home leaves out 18+ games.
  const shelves = await homeShelves(PROMOTED_AGE);
  return (
    <HomePage
      igdbShelves={
        <Suspense fallback={<GameSectionSkeleton cardCount={6} />}>
          <IgdbShelf type="upcoming" titleKey="home.awaited" />
        </Suspense>
      }
      shelves={shelves}
    />
  );
}
