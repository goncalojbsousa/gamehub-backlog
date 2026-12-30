import { PROMOTED_AGE } from "@/src/data/age-ratings";
import HomePage from "@/src/app/[lang]/home";
import { homeShelves, loadSpeed } from "@/src/lib/shelves/server";
import { withFit } from "@/src/lib/shelves/weight";
import { ageRatings, hiddenSlugs } from "@/src/lib/shelves/hidden";
import { buildLobby, homeOnly, onHome, trim } from "@/src/lib/shelves/lobby";
import { vnDay } from "@/src/lib/player/ids";
import { PLAYCOMBO_CATEGORIES } from "@/src/data/playcombo";
import { playableGames } from "@/src/lib/catalog/studio";
import { SHELF_MIN } from "@/src/lib/shelves/shared";
import { SEASONAL_EVENTS } from "@/src/lib/events/seasonal";
import { expertVerifiedSlugs } from "@/src/lib/expert/verified";
import { educationGames } from "@/src/lib/shelves/education";
import { verifiedRow } from "@/src/lib/shelves/verified";
import { metadataFor, seoMetadata } from "@/src/lib/seo/meta";
import { HomeJamCard } from "@/src/components/jams/home-jam-card";
import { TrustRow } from "@/src/components/home/trust-row";
import { langParam } from "@/src/lib/seo/meta";
import { jsonLdText, organizationJsonLd, websiteJsonLd } from "@/src/lib/seo/jsonld";

export const generateMetadata = metadataFor((locale) => seoMetadata('home', undefined, { locale }));

/**
 * Prebuilt and served from the cache, rebuilt in the background every 10
 * minutes (the lifetime of the shelf cache): nobody waits for the database.
 * Only games to play: the PC/console shelf ("Đang được mong chờ") was dropped
 * on 18/12/2026, like the search results on 17/12. Everything personal - session, "Chơi tiếp", the daily card - loads
 * in the browser afterwards.
 */
export const revalidate = 600;

export default async function Home({ params }: { params: Promise<{ lang?: string }> }) {
  const locale = langParam(await params);
  // Without a known age (D3) the home leaves out 18+ games.
  const [allShelves, hidden, ratings, games, verified, speed, education] = await Promise.all([
    homeShelves(PROMOTED_AGE),
    hiddenSlugs(),
    ageRatings(),
    playableGames(),
    // S5 · S4's cached read; a failure answers [] (no row, no marks).
    expertVerifiedSlugs().catch(() => [] as string[]),
    loadSpeed(),
    educationGames(),
  ]);
  // Doc 80: which games are light, for the browser to use on a light device (the page is the same for everyone).
  const fit = withFit(speed);
  // Dice games stay playable but are never offered from the home (owner, 18/12/2026).
  const offered = homeOnly(allShelves);
  const shelves = {
    ...offered,
    // The home's cards show no description: keep them out of the page's data.
    games: offered.games.map(trim).map(fit),
  };
  const today = vnDay();
  // `games` brings the studio games of the database; the lobby takes only the signed studios' ones.
  const built = buildLobby(today, new Set(hidden), ratings, games);
  const lobby = { ...built, top: built.top.map(fit), together: built.together.map(fit), rows: built.rows.map((r) => ({ ...r, games: r.games.map(fit) })) };
  // A door that opens on a near-empty page is worse than no door.
  // Each season's festive row, resolved here so only playable games reach the page.
  const byId = new Map(games.map((g) => [g.id, g]));
  const seasonPicks = Object.fromEntries(
    SEASONAL_EVENTS.map((e) => [e.slug, onHome(e.picks.map((id) => byId.get(id)).filter((g) => g !== undefined)).map(trim)]),
  );
  // S5 · N1: verified games still on the shelf, newest verification first; none → no row.
  // Cards only: descriptions stay on the server, like the lobby's games (with the shelves above, about 19 kB of page data).
  const verifiedGames = verifiedRow(verified, onHome(games), ratings).map(trim);
  const categories = PLAYCOMBO_CATEGORIES.map((c) => c.id).filter((id) => games.filter((g) => g.category === id).length >= SHELF_MIN);
  return (
    <>
    {/* Who runs the site and how to search it (schema.org Organization, WebSite). */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText([organizationJsonLd(), websiteJsonLd()]) }} />
    <HomePage
      shelves={shelves}
      lobby={lobby}
      categories={categories}
      seasonPicks={seasonPicks}
      today={today}
      jamCard={<HomeJamCard locale={locale} />}
      trustRow={<TrustRow locale={locale} />}
      verifiedSlugs={verified}
      verifiedGames={verifiedGames}
      education={onHome(education)}
    />
    </>
  );
}
