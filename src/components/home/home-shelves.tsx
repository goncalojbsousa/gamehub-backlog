"use client";

/**
 * A1 · Need-based home shelves: "Chơi tiếp" from this device, then the
 * server's shelves re-ordered by this device's taste. The categories are at the
 * top of the page (CategoryStrip).
 * K-1 (CLS): the first paint already holds the final order for a device with
 * no play yet: the discovery picks are seeded from the server's day, so server
 * and client HTML agree and nothing moves after mount. Only a device with real
 * play history is re-ordered, and GameRail keeps a rail that has been on screen
 * as it is (no card jumps a cell while the player scrolls).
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
  lightFirst,
  spreadLeads,
  type HomeShelves as HomeShelvesData,
  type ShelfGame,
} from "@/src/lib/shelves/shared";
import {
  orderShelf,
  skillWeights,
  type SkillWeights,
} from "@/src/lib/shelves/taste";
import { useLightDevice } from "@/src/lib/device/use-light-device";
import { vnDay } from "@/src/lib/player/ids";
import type { Lobby } from "@/src/lib/shelves/lobby";
import { HOME_EXCLUDED } from "@/src/lib/shelves/home-excluded";
import { GameRail } from "./game-rail";
import dynamic from "next/dynamic";

// Doc 71 · "Có bản mới cho bạn": per player, from the server, so it loads after
// the page and adds nothing to the first bundle; it renders nothing until it has games.
const UpdatedForYou = dynamic(() => import("./updated-for-you").then((m) => m.UpdatedForYou), { ssr: false });

// Doc 79 · "Top 10 nhà mình": members of a group only, loaded after the page like the shelf above.
const GroupTop = dynamic(() => import("./group-top").then((m) => m.GroupTop), { ssr: false });

const CONTINUE_SIZE = 12;
/** Every game's taste is 0.5: the server's order with the day's discovery picks. */
const NO_TASTE: SkillWeights = new Map();

function resolve(byId: Map<string, PlayComboGame>, list: ShelfGame[]): PlayComboGame[] {
  return list
    .map((g) => byId.get(g.slug))
    .filter((g): g is PlayComboGame => Boolean(g));
}

export function HomeShelves({
  data,
  lobby,
  daily,
  education,
}: {
  data: HomeShelvesData;
  lobby: Lobby;
  daily?: ReactNode;
  /** "Game giáo dục", right under the top 10 (owner, 23/12/2026). */
  education?: ReactNode;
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
      // No play yet: the first paint's order stands (K-1).
      const learned = skillWeights(played);
      if (learned.size > 0) setWeights(learned);
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [identity, data]);

  // Seeded from data only (never the clock or the device) until taste is known,
  // so the server HTML and the first client render are the same order.
  const firstSeed = `anon:${data.generatedAt.slice(0, 10)}`;
  const seed = weights ? `${identity?.playerId ?? "anon"}:${vnDay()}` : firstSeed;
  // Doc 80: on a light device each rail opens on its light games (the ten of the day keep the server's order).
  const light = useLightDevice();
  const shelves = useMemo(
    () =>
      data.shelves.map((shelf) => {
        // "Mới lên kệ" stays newest first: taste and the day's picks would bury what just arrived.
        const ordered = shelf.id === "fresh" ? shelf.games.slice(0, SHELF_SIZE) : orderShelf(shelf.games, weights ?? NO_TASTE, SHELF_SIZE, `${seed}:${shelf.id}`);
        // The light games the cut at SHELF_SIZE left out join in; no other game leaves for them.
        const cut = light ? shelf.games.filter((g) => byId.get(g.slug)?.fit && !ordered.includes(g)) : [];
        return { id: shelf.id, games: resolve(byId, [...ordered, ...cut]) };
      }),
    [data, weights, seed, byId, light],
  );
  const continueGames = useMemo(
    () =>
      recent
        .map((id) => byId.get(id))
        // Rule A2: the player finds a dice game again in /play (recently played), not on the home page.
        .filter((g): g is PlayComboGame => g !== undefined && !HOME_EXCLUDED.has(g.id))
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
    const lead = (games: PlayComboGame[]) => (light ? lightFirst(games) : games);
    const rails = spreadLeads(
      [lobby.top, lead(lobby.together), showBecause ? lead(because) : [], ...shelves.map((s) => lead(s.games)), ...lobby.rows.map((r) => lead(r.games))],
      [true],
    );
    const [, together, becauseRail, ...rest] = rails;
    return {
      together,
      because: becauseRail,
      shelves: shelves.map((s, i) => ({ ...s, games: rest[i] })),
      rows: lobby.rows.map((r, i) => ({ ...r, games: rest[shelves.length + i] })),
    };
  }, [lobby, shelves, because, showBecause, light]);

  // The Vietnam day the shelves were built: the same on the server and in the browser.
  const today = vnDay(new Date(data.generatedAt));

  const track = (shelf: string) => (game: PlayComboGame, position: number) =>
    void player?.record({
      kind: "track",
      name: "shelf_click",
      props: { shelf, gameSlug: game.id, position },
    });

  // Phones: no panel around the rails (its border and padding cost 32px of every
  // row, owner 18/12/2026); the rails run to the screen edge like Poki/CrazyGames.
  const box =
    "sm:rounded-xl sm:border sm:border-border_detail sm:bg-color_sec sm:p-4 sm:shadow-lg";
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
      {/* Doc 71: right under "Chơi tiếp"; nothing at all for a player without a new version. */}
      {identity && !identity.ephemeral ? <UpdatedForYou className={`${box} mb-5 sm:mb-8`} /> : null}
      {identity?.kind === "account" ? <GroupTop className={`${box} mb-5 sm:mb-8`} /> : null}
      {daily ? <div className="mb-5 sm:mb-8">{daily}</div> : null}
      <div className={box}>
        {/* Ten games for the day, not a ranking, so no numbers (doc 158). The id and the tracked shelf name
            stay "top10", so clicks before and after 30/12/2026 can be compared.
            One scrolling row on laptops, as before: the two-row grid leaves out the tenth game on some screens. */}
        <GameRail
          bleed
          id="top10"
          title={t("home.top10")}
          subtitle={t("home.top10Sub")}
          games={lobby.top}
          onOpen={track("top10")}
        />
        {education}
        <GameRail
            bleed
            gridOnLaptop
          id="together"
          title={t("home.together")}
          subtitle={t("home.togetherSub")}
          games={spread.together}
          byDevice={light}
          onOpen={track("together")}
        />
        {last && showBecause ? (
          <GameRail
            bleed
            gridOnLaptop
            id="because"
            title={t("home.because", { game: last.title })}
            games={spread.because}
          byDevice={light}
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
            newOn={shelf.id === "fresh" ? today : undefined}
          byDevice={light}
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
          byDevice={light}
            onOpen={track(row.category)}
          />
        ))}
      </div>
    </>
  );
}
