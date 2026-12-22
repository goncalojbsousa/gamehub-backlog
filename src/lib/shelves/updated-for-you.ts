/**
 * Kệ "Có bản mới cho bạn" (docs/nghiep-vu/71-ke-co-ban-moi.md), server side.
 *
 * One query finds the games this player really played that have a new version
 * since their last play, live in the last 30 days, with a change note that
 * passed QA or a devlog published since (§2, conditions 1–3). Studio games read
 * their live GameBuild; own games of Game9K pass `updatedOn` / `updateNote` from
 * src/data/own-games.ts as arrays. Condition 4 (on the shelf, not hidden, right
 * for the player's age, allowed on the home page) uses the catalogue here.
 *
 * Indexes: PlayerGameStat by its key (playerId, gameSlug), CatalogGame by slug,
 * the live build by "GameBuild_one_live" (submissionId WHERE status = 'LIVE'),
 * devlogs by idx_game_devlog_game. No migration needed.
 */
import { prisma } from '@/src/lib/prisma';
import { ownGames, RETIRED_OWN_GAMES } from '@/src/data/own-games';
import { isRemovedGame } from '@/src/data/playcombo';
import { minAge, PROMOTED_AGE } from '@/src/data/age-ratings';
import { gameLookup, type GameLookup } from '@/src/lib/catalog/studio';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { HOME_EXCLUDED } from '@/src/lib/shelves/lobby';
import { safeAge } from '@/src/lib/player/age';
import { FIRST_BUILD_NOTE } from '@/src/lib/studio/builds';
import {
    cardNote,
    REAL_PLAY_MS,
    REAL_PLAY_ROUNDS,
    sortCards,
    UPDATED_CACHE_MS,
    UPDATED_WINDOW_DAYS,
    type UpdatedCard,
} from './updated-for-you-rules';

/**
 * $1 player ids (uuid[] as text[]), $2 now (ISO), $3 own game ids, $4 their
 * `updatedOn` (ISO), $5 the first build's stored note. Rows: slug, liveAt, note
 * (null for an own game: its note is in own-games.ts), newest first.
 *
 * A build put back by a rollback gets a fresh liveAt but is not new: a live
 * build with a newer ROLLED_BACK build of the same game is left out.
 */
export const UPDATED_SQL = `
WITH stat AS (
    SELECT "gameSlug" AS slug,
           sum("rounds")::int AS rounds,
           sum("playMs")::bigint AS play_ms,
           bool_or("favorite") AS favorite,
           max("lastPlayedAt") AS last_played
    FROM "PlayerGameStat"
    WHERE "playerId" = ANY($1::text[]::uuid[])
    GROUP BY "gameSlug"
), played AS (
    SELECT * FROM stat
    WHERE rounds >= ${REAL_PLAY_ROUNDS} OR play_ms >= ${REAL_PLAY_MS} OR favorite
), studio AS (
    SELECT p.slug,
           b."liveAt" AS live_at,
           CASE WHEN b."number" > 1 AND b."changeNote" <> $5 THEN b."changeNote" END AS build_note,
           (SELECT d."body" FROM "GameDevlog" d
             WHERE d."gameSlug" = c."slug" AND d."status" = 'PUBLISHED' AND d."studioId" = c."studioId"
               AND d."publishedAt" > p.last_played
             ORDER BY d."publishedAt" DESC LIMIT 1) AS devlog_note
    FROM played p
    JOIN "CatalogGame" c ON c."slug" = p.slug AND c."active"
    JOIN "GameBuild" b ON b."submissionId" = c."submissionId" AND b."status" = 'LIVE'
    WHERE b."liveAt" > p.last_played
      AND b."liveAt" <= $2::timestamptz
      AND b."liveAt" > $2::timestamptz - interval '${UPDATED_WINDOW_DAYS} days'
      AND NOT EXISTS (SELECT 1 FROM "GameBuild" r
                       WHERE r."submissionId" = b."submissionId" AND r."status" = 'ROLLED_BACK' AND r."number" > b."number")
)
SELECT slug, live_at AS "liveAt", coalesce(build_note, devlog_note) AS note
FROM studio
WHERE build_note IS NOT NULL OR devlog_note IS NOT NULL
UNION ALL
SELECT p.slug, o.at::timestamptz AS "liveAt", NULL AS note
FROM played p
JOIN unnest($3::text[], $4::text[]) AS o(slug, at) ON o.slug = p.slug
WHERE o.at::timestamptz > p.last_played
  AND o.at::timestamptz <= $2::timestamptz
  AND o.at::timestamptz > $2::timestamptz - interval '${UPDATED_WINDOW_DAYS} days'
ORDER BY "liveAt" DESC
LIMIT 40
`;

export interface UpdatedRow {
    slug: string;
    liveAt: Date | string;
    note: string | null;
}

/** Own games with a new version: id, ISO time, notes. */
export function ownUpdates(list = ownGames): { id: string; at: string; vi: string; en: string }[] {
    return list.flatMap((g) => {
        if (!g.updatedOn || !g.updateNote) return [];
        const at = new Date(g.updatedOn);
        if (Number.isNaN(at.getTime())) return [];
        return [{ id: g.id, at: at.toISOString(), vi: g.updateNote.vi, en: g.updateNote.en }];
    });
}

/** The params of UPDATED_SQL, in order. */
export function updatedParams(playerIds: string[], now: Date, own = ownUpdates()): unknown[] {
    return [playerIds, now.toISOString(), own.map((o) => o.id), own.map((o) => o.at), FIRST_BUILD_NOTE];
}

/** The highest age rating this player's shelf may show: their age when known, else what the home page shows everyone. */
export function shelfAge(birthYear: number | null | undefined): number {
    return birthYear == null ? Number.parseInt(PROMOTED_AGE, 10) : safeAge(birthYear);
}

/** What condition 4 asks of the catalogue. */
export interface ShelfCatalogue {
    games: Pick<GameLookup, 'get'>;
    hidden: string[];
    ratings: Record<string, string>;
}

async function catalogue(): Promise<ShelfCatalogue> {
    const [games, hidden, ratings] = await Promise.all([gameLookup(), hiddenSlugs(), ageRatings()]);
    return { games, hidden, ratings };
}

/** Condition 4 and the cards, from the query's rows. */
export function toCards(rows: UpdatedRow[], allowedAge: number, { games, hidden, ratings }: ShelfCatalogue, own = ownUpdates()): UpdatedCard[] {
    const hiddenSet = new Set(hidden);
    const ownById = new Map(own.map((o) => [o.id, o]));
    const cards: UpdatedCard[] = [];
    for (const r of rows) {
        const game = games.get(r.slug);
        if (!game || hiddenSet.has(game.id) || HOME_EXCLUDED.has(game.id) || RETIRED_OWN_GAMES.has(game.id) || isRemovedGame(game)) continue;
        if (minAge(game, ratings[game.id]) > allowedAge) continue;
        const o = ownById.get(r.slug);
        const note = o ? o.vi : r.note;
        if (!note) continue;
        cards.push({
            id: game.id,
            title: game.title,
            image: game.image,
            url: game.url,
            category: String(game.category),
            ...(game.studio ? { studio: game.studio } : {}),
            liveAt: new Date(r.liveAt).toISOString(),
            note: cardNote(note),
            ...(o ? { noteEn: cardNote(o.en) } : {}),
        });
    }
    return sortCards(cards);
}

// 60 s per player (§5). One server instance's memory: a little stale is fine.
const CACHE_MAX = 5_000;
const cache = new Map<string, { at: number; cards: UpdatedCard[] }>();

/** The shelf of one player (an account: all of its players). */
export async function updatedForYou(playerIds: string[], birthYear: number | null, now: Date = new Date()): Promise<UpdatedCard[]> {
    const key = `${[...playerIds].sort().join(',')}:${birthYear ?? ''}`;
    const hit = cache.get(key);
    if (hit && now.getTime() - hit.at < UPDATED_CACHE_MS) return hit.cards;
    const own = ownUpdates();
    const rows = await prisma.$queryRawUnsafe<UpdatedRow[]>(UPDATED_SQL, ...updatedParams(playerIds, now, own));
    const cards = rows.length ? toCards(rows, shelfAge(birthYear), await catalogue(), own) : [];
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
    cache.set(key, { at: now.getTime(), cards });
    return cards;
}
