"use client";

/**
 * A1 · Need-based home shelves: "Chơi tiếp" from this device, then the
 * server's shelves re-ordered by this device's taste. The categories are at the
 * top of the page (CategoryStrip).
 * The first paint uses the server order; local data re-orders after mount, so
 * server and client HTML always agree.
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLanguage } from "@/src/context/languageContext";
import { useOptionalPlayer } from "@/src/context/playerContext";
import type { TranslationKey } from "@/src/constants/translations";
import {
  categoryLabel,
  isRemovedGame,
  type PlayComboGame,
} from "@/src/data/playcombo";
import { fetchArcadeGames } from "@/src/lib/arcadeClient";
import {
  CATEGORY_SKILLS,
  SHELF_MIN,
  SHELF_SIZE,
  spreadLeads,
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
  daily,
}: {
  data: HomeShelvesData;
  lobby: Lobby;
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

  // A game leads at most one rail (owner 18/12/2026: the same two games opening
  // three shelves read as a bug). Runs on the server render too, so the first
  // paint is already spread.
  const showBecause = Boolean(last) && because.length >= SHELF_MIN;
  const spread = useMemo(() => {
    const rails = spreadLeads(
      [lobby.top, lobby.together, showBecause ? because : [], ...shelves.map((s) => s.games), ...lobby.rows.map((r) => r.games)],
      [true],
    );
    const [, together, becauseRail, ...rest] = rails;
    return {
      together,
      because: becauseRail,
      shelves: shelves.map((s, i) => ({ ...s, games: rest[i] })),
      rows: lobby.rows.map((r, i) => ({ ...r, games: rest[shelves.length + i] })),
    };
  }, [lobby, shelves, because, showBecause]);

  const track = (shelf: string) => (game: PlayComboGame, position: number) =>
    void player?.record({
      kind: "track",
      name: "shelf_click",
      props: { shelf, gameSlug: game.id, position },
    });

  // Phones: no panel around the rails (its border and padding cost 32px of every
  // row, owner 18/12/2026); the rails run to the screen edge like Poki/CrazyGames.
  const box =
    "sm:rounded-xl sm:border sm:border-border_detail sm:bg-color_sec sm:p-6 sm:shadow-lg";
  return (
    <>
      {/* Spec A1 order: Chơi tiếp, then today's challenge, then the need shelves. */}
      {continueGames.length > 0 ? (
        <div className={`${box} mb-5 sm:mb-8`}>
          {/* Owner 17/12/2026: one row only, ‹/› underneath when there are more. */}
          <GameRail
            bleed
            pagerBelow
            id="continue"
            title={t("home.shelf.continue")}
            games={continueGames}
            onOpen={track("continue")}
          />
        </div>
      ) : null}
      {daily ? <div className="mb-5 sm:mb-8">{daily}</div> : null}
      <div className={box}>
        <GameRail
            bleed
            gridOnLaptop
          id="top10"
          title={t("home.top10")}
          subtitle={t("home.top10Sub")}
          games={lobby.top}
          onOpen={track("top10")}
          ranked
        />
        <GameRail
            bleed
            gridOnLaptop
          id="together"
          title={t("home.together")}
          subtitle={t("home.togetherSub")}
          games={spread.together}
          onOpen={track("together")}
        />
        {last && showBecause ? (
          <GameRail
            bleed
            gridOnLaptop
            id="because"
            title={t("home.because", { game: last.title })}
            games={spread.because}
            onOpen={track("because")}
          />
        ) : null}
        {spread.shelves.map((shelf) => (
          <GameRail
            bleed
            gridOnLaptop
            key={shelf.id}
            id={shelf.id}
            title={t(`home.shelf.${shelf.id}` as TranslationKey)}
            subtitle={t(`home.shelf.${shelf.id}Sub` as TranslationKey)}
            href={`/games?shelf=${shelf.id}`}
            games={shelf.games}
            onOpen={track(shelf.id)}
          />
        ))}
        {spread.rows.map((row) => (
          <GameRail
            bleed
            gridOnLaptop
            key={row.category}
            id={row.category}
            title={categoryLabel(row.category, t)}
            href={`/games?category=${row.category}`}
            games={row.games}
            onOpen={track(row.category)}
          />
        ))}
      </div>
    </>
  );
}
