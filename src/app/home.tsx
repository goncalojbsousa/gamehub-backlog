'use client'

import { Suspense } from "react";
import { Navbar } from "@/src/components/navbar/navbar";
import { Footer } from "@/src/components/footer";
import IntroductionSection from "@/src/components/introduction-section";
import PlaycomboTeaser from "@/src/components/home/playcombo-teaser";
import { GameSectionSkeleton } from "@/src/components/skeleton";

interface HomePageProps {
  /**
   * The four IGDB shelves arrive as a server-rendered stream, not as props.
   *
   * They are the slowest thing on the page - four authenticated IGDB queries -
   * and the least urgent, because the visitor can already play something from
   * the arcade shelf above them. Keeping them out of the props is what lets this
   * shell render (and the browser paint) before IGDB has answered.
   */
  igdbShelves: React.ReactNode;
}

/**
 * Homepage shell: everything that needs no network.
 *
 * Order is a performance statement, not just a layout choice:
 *
 *   hero (static) -> arcade shelf (static 444-game module) -> IGDB shelves (streamed)
 *
 * The first two blocks are fully renderable on the server the moment the route
 * runs, so the visitor gets a branded, clickable page instead of a skeleton. The
 * IGDB block streams in behind its own `Suspense` boundary; while it is pending,
 * only that block shows a placeholder, and the rest of the page stays
 * interactive. That is what removes both the "waiting" feeling at the top and
 * the jank of a late full-page re-render.
 */
export default function HomePage({ igdbShelves }: HomePageProps) {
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
    <main className="transition-colors duration-200 pt-36 sm:pt-32 lg:pt-24 relative min-h-screen bg-background" style={mainStyle}>
      <Navbar />

      {/* Hero Section with Dynamic Background */}
      <div className="relative overflow-hidden">
        <div className="relative z-10">
          <IntroductionSection />
        </div>
      </div>

      {/* Content Sections with Enhanced Spacing */}
      <div className="relative z-10">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          {/* ── Second game source, first on the page, and always available ──
              PlayCombo games are instant-play embeds: no account, no status, no
              review, and no network call - the catalogue is a static module in
              the bundle. They come before the IGDB shelves because a visitor with
              no account can start one of these immediately, and the badge states
              the provenance so the two catalogues never look like one. */}
          <PlaycomboTeaser />

          {/* ── Slower source, streamed ─────────────────────────────────────
              Four IGDB queries behind one boundary: the placeholder covers only
              these shelves, so the arcade above stays painted and clickable while
              the API is still answering. */}
          <Suspense fallback={<IgdbShelvesFallback />}>
            {igdbShelves}
          </Suspense>
        </div>
      </div>

      <div className="mt-16">
        <Footer />
      </div>
    </main>
  );
}

/**
 * Placeholder for the streamed IGDB block.
 *
 * Deliberately a skeleton and not an error state: it is shown only while the
 * shelves are in flight, and it is sized like the real thing so the page does
 * not jump when they arrive.
 */
function IgdbShelvesFallback() {
  return (
    <>
      <GameSectionSkeleton cardCount={6} />
      <GameSectionSkeleton cardCount={6} />
      <GameSectionSkeleton cardCount={6} />
      <GameSectionSkeleton cardCount={6} />
    </>
  );
}
