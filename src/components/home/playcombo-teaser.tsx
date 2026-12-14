'use client'

import Link from "next/link";
import { useLanguage } from "@/src/context/languageContext";
import { PlayComboCard, PlayComboSourceBadge } from "@/src/components/play/playcombo-card";
import { PLAYCOMBO_CATEGORIES, categoryLabel } from "@/src/data/playcombo";
import { playComboGames, playComboCount } from "@/src/data/playcombo-games";

/** Cards per category teaser on the homepage, and how many categories to show. */
const TEASER_PER_CATEGORY = 6;
const TEASER_CATEGORIES = 3;

/**
 * The instant-play shelf on the homepage.
 *
 * Extracted from `home.tsx` for a reason that is about time, not tidiness: this
 * block needs no network at all - the 444 games are a static JSON module that
 * ships with the page - so it must not sit inside a component that awaits IGDB
 * or the session. On the server it now renders in the same tick as the hero,
 * which is what removes the "waiting" feeling at the top of the page.
 *
 * It is also the reason the hero no longer falls back to the skeleton: this
 * component is the first meaningful paint, and it is always available.
 */
export default function PlaycomboTeaser() {
  const { t, locale } = useLanguage();

  return (
    <section className="mb-16" aria-labelledby="play-title">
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

        {/* First three categories only - the full catalogue lives on /play. The
            cards are deliberately not wrapped in `animate-on-load`: an entrance
            animation here would re-introduce the delay this block exists to
            avoid, and a translucent card is exactly the "still loading" signal
            we are trying to remove. */}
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
  );
}
