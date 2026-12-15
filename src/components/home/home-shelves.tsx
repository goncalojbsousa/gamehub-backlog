"use client";

/**
 * A1 · Need-based home shelves: "Chơi tiếp" from this device, then the
 * server's shelves re-ordered by this device's taste, then the category chips.
 * The first paint uses the server order; local data re-orders after mount, so
 * server and client HTML always agree.
 */

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLanguage } from "@/src/context/languageContext";
import { useOptionalPlayer } from "@/src/context/playerContext";
import type { TranslationKey } from "@/src/constants/translations";
import {
  PLAYCOMBO_CATEGORIES,
  categoryLabel,
  type PlayComboGame,
} from "@/src/data/playcombo";
import { playComboGames } from "@/src/data/playcombo-games";
import {
  CATEGORY_SKILLS,
  SHELF_SIZE,
  type HomeShelves as HomeShelvesData,
  type ShelfGame,
} from "@/src/lib/shelves/home";
import {
  orderShelf,
  skillWeights,
  type SkillWeights,
} from "@/src/lib/shelves/taste";
import { vnDay } from "@/src/lib/player/ids";
import { GameRail } from "./game-rail";

const CONTINUE_SIZE = 12;
const byId = new Map(playComboGames.map((g) => [g.id, g]));

function resolve(list: ShelfGame[]): PlayComboGame[] {
  return list
    .map((g) => byId.get(g.slug))
    .filter((g): g is PlayComboGame => Boolean(g));
}

export function HomeShelves({
  data,
  daily,
}: {
  data: HomeShelvesData;
  daily?: ReactNode;
}) {
  const { t, locale } = useLanguage();
  const player = useOptionalPlayer();
  const identity = player?.identity ?? null;
  const [recent, setRecent] = useState<string[]>([]);
  const [weights, setWeights] = useState<SkillWeights | null>(null);

  useEffect(() => {
    if (!identity || identity.ephemeral) return;
    let cancelled = false;
    (async () => {
      const { readAllGameStats, readRecent } =
        await import("@/src/lib/player/record");
      const [ids, stats] = await Promise.all([
        readRecent(identity.playerId),
        readAllGameStats(identity.playerId),
      ]);
      if (cancelled) return;
      const skillsOf = new Map<string, string[]>();
      for (const shelf of data.shelves)
        for (const g of shelf.games) skillsOf.set(g.slug, g.skills);
      const played = stats.map((s) => {
        const fallback = CATEGORY_SKILLS[
          byId.get(s.gameSlug)?.category ?? "puzzle"
        ] ?? ["LOGIC", null];
        const skills =
          skillsOf.get(s.gameSlug) ??
          fallback.filter((x): x is string => Boolean(x));
        return { skills, rounds: Math.max(1, s.rounds) };
      });
      setRecent(ids);
      setWeights(skillWeights(played));
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [identity, data]);

  const seed = `${identity?.playerId ?? "anon"}:${vnDay()}`;
  const shelves = useMemo(
    () =>
      data.shelves.map((shelf) => ({
        id: shelf.id,
        games: resolve(
          weights
            ? orderShelf(
                shelf.games,
                weights,
                SHELF_SIZE,
                `${seed}:${shelf.id}`,
              )
            : shelf.games.slice(0, SHELF_SIZE),
        ),
      })),
    [data, weights, seed],
  );
  const continueGames = useMemo(
    () =>
      recent
        .map((id) => byId.get(id))
        .filter((g): g is PlayComboGame => Boolean(g))
        .slice(0, CONTINUE_SIZE),
    [recent],
  );

  const track = (shelf: string) => (game: PlayComboGame, position: number) =>
    void player?.record({
      kind: "track",
      name: "shelf_click",
      props: { shelf, gameSlug: game.id, position },
    });

  const box =
    "rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6";
  return (
    <>
      {/* Spec A1 order: Chơi tiếp, then today's challenge, then the need shelves. */}
      {continueGames.length > 0 ? (
        <div className={`${box} mb-6 sm:mb-8`}>
          <GameRail
            id="continue"
            title={t("home.shelf.continue")}
            games={continueGames}
            onOpen={track("continue")}
          />
        </div>
      ) : null}
      {daily ? <div className="mb-6 sm:mb-8">{daily}</div> : null}
      <div className={box}>
        {shelves.map((shelf) => (
          <GameRail
            key={shelf.id}
            id={shelf.id}
            title={t(`home.shelf.${shelf.id}` as TranslationKey)}
            subtitle={t(`home.shelf.${shelf.id}Sub` as TranslationKey)}
            games={shelf.games}
            onOpen={track(shelf.id)}
          />
        ))}
        <nav
          aria-labelledby="home-categories"
          className="mt-2 border-t border-border_detail pt-5"
        >
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="home-categories"
              className="text-base font-semibold text-color_text"
            >
              {t("home.categories")}
            </h2>
            <Link
              href="/play"
              className="text-sm font-medium text-color_accent hover:underline"
            >
              {t("home.allGames")}
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {PLAYCOMBO_CATEGORIES.filter((c) => c.id !== "cards").map((c) => (
              <li key={c.id}>
                <Link
                  href={`/games?category=${c.id}`}
                  className="inline-flex items-center rounded-full border border-border_detail px-3 py-1.5 text-sm text-color_text hover:bg-color_hover"
                >
                  {categoryLabel(c.id, t, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
