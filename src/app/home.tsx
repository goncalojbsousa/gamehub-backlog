'use client'

import { Navbar } from "@/src/components/navbar/navbar";
import { Footer } from "@/src/components/footer";
import Link from "next/link";
import { HomeShelves } from "@/src/components/home/home-shelves";
import type { HomeShelves as HomeShelvesData } from "@/src/lib/shelves/home";
import type { Lobby } from "@/src/lib/shelves/lobby";
import type { PlayComboCategoryId } from "@/src/data/playcombo";
import { useLanguage } from "@/src/context/languageContext";
import { DailyCard } from "@/src/components/daily/daily-card";
import { FamilyInbox } from "@/src/components/home/family-inbox";
import { FeaturedMosaic } from "@/src/components/home/featured-mosaic";
import { CategoryStrip } from "@/src/components/home/category-strip";
import { SeasonRail } from "@/src/components/season/season-rail";
import { CampaignBanner } from "@/src/components/four-signals/campaign-banner";
import type { PlayComboGame } from "@/src/data/playcombo";
import { VerifiedProvider } from "@/src/components/home/verified";
import { VerifiedRail } from "@/src/components/home/verified-rail";
import { GroupStripLoader } from "@/src/components/home/group-strip-loader";
import dynamic from "next/dynamic";
// H1 · J3: the journey card and its loader load after the page, never in the first bundle.
const JourneyHomeCardLoader = dynamic(() => import("@/src/components/journey/hub/home-card-loader").then((m) => m.JourneyHomeCardLoader), { ssr: false });
import { seasonFeature } from "@/src/lib/events/seasonal";

interface HomePageProps {
  /**
   * The IGDB shelf, already wrapped in its Suspense boundary. The slowest and
   * least urgent part of the page: the visitor can play something from the
   * arcade shelves above it.
   */
  igdbShelves: React.ReactNode;
  /** A1 need-based shelves, built on the server (cached 10 minutes). */
  shelves: HomeShelvesData;
  /** Today's billboard game and the ten best of the selection. */
  lobby: Lobby;
  /** Categories with enough games to open a page for. */
  categories: PlayComboCategoryId[];
  /** Each seasonal event's festive row (by event slug), already filtered to playable games. */
  seasonPicks: Record<string, PlayComboGame[]>;
  /** The Vietnam day the page was built for (marks games new to the selection). */
  today: string;
  /** S5 · Slugs with an expert verification (S4), for the corner mark on every card. */
  verifiedSlugs?: string[];
  /** S5 · "Mới ra mắt · Tiến sĩ xác nhận"; empty = no row. */
  verifiedGames?: PlayComboGame[];
}

/**
 * Homepage shell: everything that needs no network.
 *
 * Order is a performance statement, not just a layout choice:
 *
 *   billboard and arcade shelves (static selection) -> IGDB shelves (streamed)
 *
 * The old text hero (intro copy, six feature cards, statistics) moved to
 * /about - the homepage is a game-first lobby, so its first paint is playable
 * cards rather than an explainer.
 *
 * The page is prebuilt, so the visitor gets playable cards at once. Anything
 * that fails to load is left out rather than reported.
 */
export default function HomePage({ igdbShelves, shelves, lobby, categories, seasonPicks, today, verifiedSlugs = [], verifiedGames = [] }: HomePageProps) {
  const { t } = useLanguage();
  // S11 · "Game Noel nổi bật": from the server's day, so the big tile is in the prebuilt HTML.
  const season = seasonFeature(today);
  const seasonGame = season ? seasonPicks[season.event.slug]?.find((g) => g.id === season.feature.id) : undefined;
  const mosaicSeason = season && seasonGame ? { ...season, title: seasonGame.title } : null;
  const mainStyle = {
    backgroundImage: `
        linear-gradient(to bottom, var(--gradient-start), var(--background)),
        url(/login-bg.webp)
    `,
    backgroundSize: '100% 1200px',
    backgroundPosition: 'center top',
    backgroundRepeat: 'no-repeat',
    backgroundColor: 'var(--background)',
  };

  return (
    <main className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative min-h-screen bg-background" style={mainStyle}>
      <Navbar />

      {/* Content Sections with Enhanced Spacing.
          The old hero (wordmark, value proposition, six feature cards and the
          statistics panel) now lives on /about. The homepage opens directly on
          the games: a visitor who came to play should see playable cards, not
          an explainer - the same thing Poki puts above the fold. */}
      {/* The page opens on games, not a headline; the heading is still there
          for search engines and screen readers. */}
      <h1 className="sr-only">
        {t("home.title")} — {t("play.title")}
      </h1>
      <VerifiedProvider slugs={verifiedSlugs}>
      <div className="relative z-10">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          {/* ── Second game source, first on the page, and always available ──
              PlayCombo games are instant-play embeds: no account, no status, no
              review, and no network call - the catalogue is a static module in
              the bundle. They come before the IGDB shelves because a visitor with
              no account can start one of these immediately, and the badge states
              the provenance so the two catalogues never look like one. */}
          {/* A1 need shelves, with "Chơi tiếp" and the B3 challenge card on
              top. The card renders nothing until /api/daily answers, so the
              shelves never wait on it. */}
          <FamilyInbox />
          {/* Poki and CrazyGames open on games, not on a banner: categories
              first, then a tight grid with today's pick in it, so the first
              screen is playable. The season is one festive row; its full
              showcase is on /events. */}
          <CategoryStrip categories={categories} />
          {lobby.pick ? <FeaturedMosaic pick={lobby.pick} games={lobby.featured} today={today} season={mosaicSeason} /> : null}
          {/* S5 · N1: "Nhóm của bạn", only for a signed-in player with a group;
              loads after the page is up, below the first screen's games. */}
          {/* "Bốn tín hiệu" (18/12 → 17/01): one strip under the first games, the page has the rest. */}
          <CampaignBanner initialDay={today} className="mb-6 sm:mb-8" />
          <GroupStripLoader />
          <JourneyHomeCardLoader />
          <SeasonRail picks={seasonPicks} initialDay={today} />
          {/* S5 · N1: newest expert-verified games, after the event row. */}
          <VerifiedRail games={verifiedGames} />
          <div className="mb-8 sm:mb-16">
            <HomeShelves data={shelves} lobby={lobby} daily={<DailyCard compact />} />
          </div>

          {/* ── Slower source, last ─────────────────────────────────────────
              Behind its own boundary in page.tsx, and absent when IGDB has
              nothing to show. */}
          {igdbShelves}
        </div>
      </div>
      </VerifiedProvider>

      {/* Quiet pointers: why Game9K, for parents, for studios. */}
      <div className="container mx-auto px-4 lg:px-8">
        <nav aria-label="Game9K" className="flex flex-wrap justify-center gap-x-8 text-sm">
          <Link href="/about" className="inline-flex min-h-11 items-center text-color_accent hover:underline">
            {t('about.reasonsTitle')}
          </Link>
          <Link href="/parents" className="inline-flex min-h-11 items-center text-color_accent hover:underline">
            {t('footer.forParents')}
          </Link>
          <Link href="/studio" className="inline-flex min-h-11 items-center text-color_accent hover:underline">
            {t('footer.forStudios')}
          </Link>
        </nav>
      </div>

      <div className="mt-16">
        <Footer />
      </div>
    </main>
  );
}
