'use client'

import Link from "next/link";
import { useRef } from "react";
import { useLanguage } from "@/src/context/languageContext";
import { PlayComboCard, PlayComboSourceBadge } from "@/src/components/play/playcombo-card";
import { PLAYCOMBO_CATEGORIES, categoryLabel } from "@/src/data/playcombo";
import { playComboGames, playComboCount } from "@/src/data/playcombo-games";
import type { PlayComboGame } from "@/src/data/playcombo";

/**
 * How many category rows the homepage carries. Each row now holds its whole
 * category in one scrollable rail (the ‹/› pair scrolls it), so the cut here is
 * about how many rows the page can afford, not about how many games a visitor
 * can reach without leaving it.
 *
 * The homepage is now the game-first lobby: every category gets a shelf so the
 * page is a real Poki-style browse surface rather than a teaser that pushes
 * most of the catalogue behind one link.
 */
const TEASER_CATEGORIES = PLAYCOMBO_CATEGORIES.length;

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
        {PLAYCOMBO_CATEGORIES.slice(0, TEASER_CATEGORIES).map((category) => (
          <CategoryRail
            key={category.id}
            label={categoryLabel(category.id, t, locale)}
            games={playComboGames.filter((game) => game.category === category.id)}
          />
        ))}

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


/**
 * One category shelf on the homepage: a horizontal rail of the category's
 * *entire* list, with a ‹/› pair in the header.
 *
 * The previous version sliced the category to six cards and left the rest on
 * /play, so a category of 76 games showed six with no way to see the others
 * without leaving the page. The reference portal (`giochi-playcombo`) keeps the
 * whole category in one scrollable row and scrolls it with two buttons, one
 * step ≈ the visible width; that is what this reproduces.
 *
 * The rail scrolls natively (touch, trackpad, keyboard) and the buttons are
 * the pointer affordance. They never `disabled` themselves: a shelf whose
 * images have not loaded yet still has a scrollable width, and a disabled
 * button would look broken on first paint. The browser simply stops at the end.
 */
function CategoryRail({ label, games }: { label: string; games: PlayComboGame[]; }) {
  const { t } = useLanguage();
  const railRef = useRef<HTMLUListElement>(null);

  if (!games.length) return null;

  const scrollBy = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const step = Math.max(200, rail.clientWidth * 0.8);
    // 'smooth' respects prefers-reduced-motion in the browsers that support the
    // option; the fallback is an instant jump rather than a broken scroll.
    rail.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="mb-6 last:mb-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-color_text">
          {label}
          <span className="ml-2 text-sm font-normal text-color_text_sec">{games.length}</span>
        </h3>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label={t('play.scrollPrev')}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border_detail bg-color_sec text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
          >
            <span aria-hidden="true" className="text-lg leading-none">‹</span>
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label={t('play.scrollNext')}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border_detail bg-color_sec text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
          >
            <span aria-hidden="true" className="text-lg leading-none">›</span>
          </button>
        </div>
      </div>
      <ul
        ref={railRef}
        className="flex snap-x gap-4 overflow-x-auto pb-2 scrollbar-hide"
      >
        {games.map((game) => (
          <li key={game.id} className="w-36 shrink-0 snap-start sm:w-40">
            <PlayComboCard game={game} />
          </li>
        ))}
      </ul>
    </div>
  );
}
