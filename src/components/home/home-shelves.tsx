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
  categoryLabel,
  isRemovedGame,
  type PlayComboCategoryId,
  type PlayComboGame,
} from "@/src/data/playcombo";
import { fetchArcadeGames } from "@/src/lib/arcadeClient";
import {
  CATEGORY_SKILLS,
  SHELF_MIN,
  SHELF_SIZE,
  type HomeShelves as HomeShelvesData,
  type ShelfGame,
} from "@/src/lib/shelves/shared";
import {
  orderShelf,
  skillWeights,
  type SkillWeights,
} from "@/src/lib/shelves/taste";
import { vnDay } from "@/src/lib/player/ids";
import type { Lobby } from "@/src/lib/shelves/lobby";
import { GameRail } from "./game-rail";

const CONTINUE_SIZE = 12;

function resolve(byId: Map<string, PlayComboGame>, list: ShelfGame[]): PlayComboGame[] {
  return list
    .map((g) => byId.get(g.slug))
    .filter((g): g is PlayComboGame => Boolean(g));
}

export function HomeShelves({
  data,
  lobby,
  categories,
  daily,
}: {
  data: HomeShelvesData;
  lobby: Lobby;
  categories: PlayComboCategoryId[];
  daily?: ReactNode;
}) {
  const { t } = useLanguage();
  const player = useOptionalPlayer();
  const identity = player?.identity ?? null;
  const [recent, setRecent] = useState<string[]>([]);
  const [weights, setWeights] = useState<SkillWeights | null>(null);
  // Card data comes with the shelves; games played here but not on a shelf
  // (Chơi tiếp) are fetched from /api/arcade.
  const [extra, setExtra] = useState<Map<string, PlayComboGame>>(new Map());
  const byId = useMemo(() => {
    const map = new Map(data.games.map((g) => [g.id, g]));
    for (const [id, g] of extra) if (!map.has(id)) map.set(id, g);
    return map;
  }, [data.games, extra]);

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
      const catalog = new Map(data.games.map((g) => [g.id, g]));
      const skillsOf = new Map<string, string[]>();
      for (const shelf of data.shelves)
        for (const g of shelf.games) skillsOf.set(g.slug, g.skills);
      const played = stats.map((s) => {
        const fallback = CATEGORY_SKILLS[
          catalog.get(s.gameSlug)?.category ?? "puzzle"
        ] ?? ["LOGIC", null];
        const skills =
          skillsOf.get(s.gameSlug) ??
          fallback.filter((x): x is string => Boolean(x));
        return { skills, rounds: Math.max(1, s.rounds) };
      });
      setRecent(ids);
      const known = new Set(data.games.map((g) => g.id));
      const missing = [...new Set([...ids, ...stats.map((s) => s.gameSlug)])].filter((id) => !known.has(id));
      if (missing.length) {
        const found = await fetchArcadeGames(missing);
        if (!cancelled) setExtra(new Map([...found].filter(([, g]) => !isRemovedGame(g))));
      }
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
        games: resolve(byId,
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
    [data, weights, seed, byId],
  );
  const continueGames = useMemo(
    () =>
      recent
        .map((id) => byId.get(id))
        .filter((g): g is PlayComboGame => Boolean(g))
        .slice(0, CONTINUE_SIZE),
    [recent, byId],
  );

  // "Because you played…": same category as the latest game, best first, nothing already played here.
  const last = continueGames[0];
  const because = useMemo(() => {
    if (!last) return [];
    const seen = new Set(recent);
    const pool = new Map([...lobby.rows.flatMap((r) => r.games), ...data.games].map((g) => [g.id, g]));
    return [...pool.values()].filter((g) => g.category === last.category && !seen.has(g.id)).slice(0, CONTINUE_SIZE);
  }, [data.games, lobby.rows, last, recent]);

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
        <GameRail
          id="top10"
          title={t("home.top10")}
          subtitle={t("home.top10Sub")}
          games={lobby.top}
          onOpen={track("top10")}
          ranked
        />
        <GameRail
          id="together"
          title={t("home.together")}
          subtitle={t("home.togetherSub")}
          games={lobby.together}
          onOpen={track("together")}
        />
        {last && because.length >= SHELF_MIN ? (
          <GameRail
            id="because"
            title={t("home.because", { game: last.title })}
            games={because}
            onOpen={track("because")}
          />
        ) : null}
        {shelves.map((shelf) => (
          <GameRail
            key={shelf.id}
            id={shelf.id}
            title={t(`home.shelf.${shelf.id}` as TranslationKey)}
            subtitle={t(`home.shelf.${shelf.id}Sub` as TranslationKey)}
            href={`/games?shelf=${shelf.id}`}
            games={shelf.games}
            onOpen={track(shelf.id)}
          />
        ))}
        {lobby.rows.map((row) => (
          <GameRail
            key={row.category}
            id={row.category}
            title={categoryLabel(row.category, t)}
            href={`/games?category=${row.category}`}
            games={row.games}
            onOpen={track(row.category)}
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
            {categories.map((id) => (
              <li key={id}>
                <Link
                  href={`/games?category=${id}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-4 text-sm text-color_text hover:bg-color_hover"
                >
                  {categoryLabel(id, t)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
