'use client'

import { Navbar } from "@/src/components/navbar/navbar";
import { Footer } from "@/src/components/footer";
import Link from "@/src/components/locale-link";
import { HomeShelves } from "@/src/components/home/home-shelves";
import type { HomeShelves as HomeShelvesData } from "@/src/lib/shelves/home";
import type { Lobby } from "@/src/lib/shelves/lobby";
import type { PlayComboCategoryId } from "@/src/data/playcombo";
import { useLanguage } from "@/src/context/languageContext";
import { DailySkeleton } from "@/src/components/daily/daily-skeleton";
import { FeaturedMosaic } from "@/src/components/home/featured-mosaic";
import { CategoryStrip } from "@/src/components/home/category-strip";
import { SeasonRail } from "@/src/components/season/season-rail";
import { SeasonBanner } from "@/src/components/love-season/season-banner";
import type { PlayComboGame } from "@/src/data/playcombo";
import { VerifiedProvider } from "@/src/components/home/verified";
import { EducationRail } from "@/src/components/home/education-rail";
import type { EduSubject } from "@/src/data/education";
import { VerifiedRail } from "@/src/components/home/verified-rail";
import dynamic from "next/dynamic";
import { optional } from "@/src/lib/perf/optional";
import { Suspense, type ReactNode } from "react";
// H1 · J3: the journey card and its loader load after the page, never in the first bundle.
const JourneyHomeCardLoader = dynamic(() => import("@/src/components/journey/hub/home-card-loader").then((m) => m.JourneyHomeCardLoader), { ssr: false });
// Parts that show nothing in the prebuilt page (they wait for the session or an
// API) load after it too (giảm nặng trang chủ, 19/12/2026): family gifts, the
// group strip, and the daily card, whose placeholder is in the HTML as before.
const FamilyInbox = dynamic(() => import("@/src/components/home/family-inbox").then((m) => m.FamilyInbox), { ssr: false });
const GroupStripLoader = dynamic(() => import("@/src/components/home/group-strip-loader").then((m) => m.GroupStripLoader), { ssr: false });
// "Chip nhờ" (doc 75): the challenge and the next Journey mark as Chip's cards, and the level-up check.
const HomeAsks = dynamic(() => optional(import("@/src/components/chip-ask/home-asks").then((m) => m.HomeAsks)), {
  ssr: false,
  loading: () => <DailySkeleton compact />,
});
import { seasonFeature } from "@/src/lib/events/seasonal";
import { SnowPlowLoader } from "@/src/components/home/snow-plow/loader";
import { TapFeel } from "@/src/components/home/snow-plow/tap-feel";
import { ChipShipCorner } from "@/src/components/play/chip-ship/chip-ship";

interface HomePageProps {
  /** A1 need-based shelves, built on the server (cached 10 minutes). */
  shelves: HomeShelvesData;
  /** Today's billboard game, the tiles around it and the ten of the day: own and signed studios' games only (doc 158). */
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
  /** "Game giáo dục" (owner, 23/12/2026), each game with its subject. */
  education?: Array<PlayComboGame & { subject: EduSubject }>;
  /** Docs 70, 73 · The game jam card, drawn on the server; nothing when no jam is on. */
  jamCard?: ReactNode;
  /** Four promises true of every game, drawn on the server (owner, 24/12/2026). */
  trustRow?: ReactNode;
}

/**
 * Homepage shell: everything that needs no network.
 *
 * Order is a performance statement, not just a layout choice:
 *
 *   billboard and arcade shelves (static selection), then the need shelves
 *
 * The old text hero (intro copy, six feature cards, statistics) moved to
 * /about - the homepage is a game-first lobby, so its first paint is playable
 * cards rather than an explainer.
 *
 * The page is prebuilt, so the visitor gets playable cards at once. Anything
 * that fails to load is left out rather than reported.
 */
export default function HomePage({ shelves, lobby, categories, seasonPicks, today, verifiedSlugs = [], verifiedGames = [], education = [], jamCard = null, trustRow = null }: HomePageProps) {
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
      {/* 9KShip ở góc (chủ dự án 20/12/2026): Chip phóng sao tới các ô game đang thấy. A fixed
          button that appears once the page runs; the game loads on the first touch. */}
      <ChipShipCorner />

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
        <div className="mx-auto w-full max-w-[1680px] px-4 py-4 lg:px-6 2xl:px-8">
          {/* ── Second game source, first on the page, and always available ──
              PlayCombo games are instant-play embeds: no account, no status, no
              review, and no network call - the catalogue is a static module in
              the bundle. They come early because a visitor with
              no account can start one of these immediately, and the badge states
              the provenance so the two catalogues never look like one. */}
          {/* A1 need shelves, with "Chơi tiếp" and the B3 challenge card on
              top. The card renders nothing until /api/daily answers, so the
              shelves never wait on it. */}
          <FamilyInbox />
          {/* Docs 70, 73 · One line at the top while a game jam takes games, is played, or has fresh results. */}
          {jamCard}
          {/* Poki and CrazyGames open on games, not on a banner: categories
              first, then a tight grid with today's pick in it, so the first
              screen is playable. The season is one festive row; its full
              showcase is on /events. */}
          <CategoryStrip categories={categories} />
          {lobby.pick ? <FeaturedMosaic pick={lobby.pick} kidPick={lobby.kidPick} games={lobby.featured} today={today} season={mosaicSeason} /> : null}
          {/* Chip's snow plow over the tiles above: a tiny starter; the show loads later, when idle, at most once a day. */}
          {lobby.pick ? <SnowPlowLoader /> : null}
          {/* Under the first games, still on the first screen: no game tile moves down for it. */}
          {trustRow}
          {/* A tapped game wiggles and the phone buzzes lightly; the game opens at once. */}
          <TapFeel />
          {/* S5 · N1: "Nhóm của bạn", only for a signed-in player with a group;
              loads after the page is up, below the first screen's games. */}
          {/* "Mùa Giáng Sinh" (18/12 → 10/01): one strip under the first games, the page has the rest. */}
          <GroupStripLoader />
          <JourneyHomeCardLoader />
          {/* One event block: the season's games with the season's button in its header; the plain strip only when there is no row. */}
          {/* Each <Suspense> below is a point where React may pause while it wakes
              the prebuilt page up, so a phone's main thread is not held in one
              long task (TBT). Nothing is ever suspended: the content is in the HTML. */}
          <Suspense>
            <SeasonRail picks={seasonPicks} initialDay={today} fallback={<SeasonBanner initialDay={today} className="mb-6 sm:mb-8" />} />
          </Suspense>
          {/* S5 · N1: newest expert-verified games, after the event row. */}
          <Suspense>
            <VerifiedRail games={verifiedGames} />
          </Suspense>
          <div className="mb-8 sm:mb-16">
            <Suspense>
              <HomeShelves data={shelves} lobby={lobby} daily={<HomeAsks />} education={<EducationRail bleed games={education} />} />
            </Suspense>
          </div>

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
        <Suspense>
          <Footer />
        </Suspense>
      </div>
    </main>
  );
}
