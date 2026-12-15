import HomePage from "@/src/app/home";
import IgdbShelves from "@/src/components/home/igdb-shelves";
import { homeShelves } from "@/src/lib/shelves/server";

/**
 * The homepage shell renders from the A1 shelves (one cached database read,
 * falling back to the bundled catalogue) and streams the IGDB shelf in
 * behind its own Suspense boundary in `home.tsx`. The page is regenerated
 * every 10 minutes, the same lifetime as the shelf cache.
 */
export const revalidate = 600;

export default async function Home() {
  // Without a known age (D3) the home leaves out 18+ games.
  const shelves = await homeShelves("16+");
  return <HomePage igdbShelves={<IgdbShelves />} shelves={shelves} />;
}
