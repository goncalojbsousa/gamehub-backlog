'use client'

import { Navbar } from "@/src/components/navbar/navbar";
import { getCoverImageUrl } from "@/src/utils/utils";
import { Footer } from "@/src/components/footer";
import GameSection from "@/src/components/game-section";
import IntroductionSection from "../components/introduction-section";
import { useLanguage } from "@/src/context/languageContext";
import Link from "next/link";
import { PlayComboCard, PlayComboSourceBadge } from "@/src/components/play/playcombo-card";
import { PLAYCOMBO_CATEGORIES, categoryLabel } from "@/src/data/playcombo";
import { playComboGames, playComboCount } from "@/src/data/playcombo-games";

/** Cards per category teaser on the homepage, and how many categories to show. */
const TEASER_PER_CATEGORY = 6;
const TEASER_CATEGORIES = 3;

interface HomePageProps {
  gamesPopularYear: Game[];
  gamesPopular: Game[];
  gamesUpcoming: Game[];
  gamesRecent: Game[];
  /**
   * Still supplied by the server route, but the hero is no longer gated on it:
   * every visitor, signed in or not, gets the brand mark and the value
   * proposition. Kept in the props so the page contract does not change.
   */
  isAuthenticated: boolean;
  gamesUnavailable?: boolean;
}

export default function HomePage({
  gamesPopularYear,
  gamesPopular,
  gamesUpcoming,
  gamesRecent,
  gamesUnavailable = false
}: HomePageProps) {
  const { t, locale } = useLanguage();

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
    <main className="transition-colors duration-200 pt-24 relative min-h-screen bg-background" style={mainStyle}>
      <Navbar />

      {/* Hero Section with Dynamic Background */}
      <div className="relative overflow-hidden">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-5">
        </div>

        {/* The brand mark belongs to everybody, signed in or not: this block
            used to be gated on `!isAuthenticated`, which is why a logged-in
            visitor never saw the two-tone wordmark on the homepage at all. */}
        <div className="relative z-10">
          <IntroductionSection />
        </div>
      </div>

      {/* Content Sections with Enhanced Spacing */}
      <div className="relative z-10">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          {gamesUnavailable && (
            <div
              role="status"
              className="mb-8 rounded-xl border border-border_detail bg-color_sec px-5 py-4 text-color_text"
            >
              <p className="font-semibold">{t('home.unavailableTitle')}</p>
              <p className="text-sm text-color_text_sec mt-1">
                {t('home.unavailableText')}
              </p>
            </div>
          )}

          {/* ── Second game source, first on the page ──────────────────────
              PlayCombo games are instant-play embeds: no account, no status, no
              review. They come before the IGDB shelves because a visitor with no
              account can start one of these immediately, and the badge states the
              provenance so the two catalogues never look like one. */}
          <section className="mb-16 animate-on-load animate-slide-in-up" aria-labelledby="play-title">
            <div className="bg-color_sec border border-border_detail rounded-xl p-6 shadow-lg">
              <div className="flex flex-wrap items-baseline justify-between gap-3 mb-2">
                <h2 id="play-title" className="text-2xl lg:text-3xl font-bold text-color_text">
                  {t('play.title')}
                </h2>
                <PlayComboSourceBadge />
              </div>
              <p className="text-color_text_sec mb-6 max-w-3xl">
                {t('play.subtitle', { count: playComboCount })}
              </p>

              {PLAYCOMBO_CATEGORIES.slice(0, TEASER_CATEGORIES).map((category) => {
                const games = playComboGames
                  .filter((game) => game.category === category.id)
                  .slice(0, TEASER_PER_CATEGORY);
                if (!games.length) return null;
                return (
                  <div key={category.id} className="mb-6 last:mb-0">
                    <h3 className="mb-3 text-base font-semibold text-color_text">
                      {categoryLabel(category.id, t, locale)}
                    </h3>
                    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                      {games.map((game) => (
                        <li key={game.id}>
                          <PlayComboCard game={game} />
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              <Link
                href="/play"
                className="mt-2 inline-block rounded-lg bg-color_accent px-5 py-3 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
              >
                {t('play.browseAll', { count: playComboCount })}
              </Link>
            </div>
          </section>

          {/* Popular Games Section */}
          <div className="mb-16 animate-on-load animate-slide-in-up">
            <GameSection
              title={t('home.trending')}
              games={gamesPopular}
              coverImageUrl={getCoverImageUrl(`https://${gamesPopular[0]?.screenshots?.[0]?.url ?? ''}`)}
              isLoading={!gamesUnavailable && gamesPopular.length === 0}
            />
          </div>

          {/* Best-of-the-year shelf (heading comes from home.bestOf2024) */}
          <div className="mb-16 animate-on-load animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
            <GameSection
              title={t('home.bestOf2024')}
              games={gamesPopularYear}
              coverImageUrl={getCoverImageUrl(`https://${gamesPopularYear[0]?.screenshots?.[0]?.url ?? ''}`)}
              isLoading={!gamesUnavailable && gamesPopularYear.length === 0}
            />
          </div>

          {/* Recent Games Section */}
          <div className="mb-16 animate-on-load animate-slide-in-up" style={{ animationDelay: '0.4s' }}>
            <GameSection
              title={t('home.recentlyReleased')}
              games={gamesRecent}
              coverImageUrl={getCoverImageUrl(`https://${gamesRecent[0]?.screenshots?.[0]?.url || ''}`)}
              isLoading={!gamesUnavailable && gamesRecent.length === 0}
            />
          </div>

          {/* Upcoming Games Section */}
          <div className="mb-16 animate-on-load animate-slide-in-up" style={{ animationDelay: '0.6s' }}>
            <GameSection
              title={t('home.comingSoon')}
              games={gamesUpcoming}
              coverImageUrl={getCoverImageUrl(`https://${gamesUpcoming[0]?.screenshots?.[0]?.url ?? ''}`)}
              isLoading={!gamesUnavailable && gamesUpcoming.length === 0}
            />
          </div>
        </div>
      </div>

      <div className="mt-16">
        <Footer />
      </div>
    </main>
  );
}