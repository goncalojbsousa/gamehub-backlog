import HomePage from "@/src/app/home";
import IgdbShelves from "@/src/components/home/igdb-shelves";

/**
 * The homepage is deliberately NOT one big awaits-IGDB render.
 *
 * The route returns the shell (hero + the 444-game instant-play shelf, all of
 * which is static) and hands the IGDB shelves over as a streamed node. The
 * `Suspense` boundary is inside `home.tsx`, where the placeholder lives next to
 * the layout it stands in for.
 *
 * This is safe to prerender now: nothing in the shell depends on the session or
 * on IGDB, so a build-time snapshot is the real page rather than the "catalog
 * unavailable" error state that the old `force-dynamic` export was guarding
 * against. The dynamic data streams in per request.
 */
export default function Home() {
  return <HomePage igdbShelves={<IgdbShelves />} />;
}
