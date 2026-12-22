/**
 * "Người chơi cũ quay lại" (docs/nghiep-vu/71-ke-co-ban-moi.md §4): for each
 * update of a studio's games, how many of the people who had played before it
 * went live opened the game again in the 14 days from that day.
 *
 * Counted by whole Vietnam days (PlayerGameDay). The day the update went live is
 * day 1 of the 14; whoever played for the first time on that day is not an
 * earlier player. An account counts once, whatever number of devices it has.
 * Left out: build #1 (approved with the game) and a build a rollback put back,
 * whose liveAt is the rollback's, not an update's.
 *
 * Indexes: idx_player_game_day_game_day (gameSlug, day). No migration needed.
 */
import { prisma } from '@/src/lib/prisma';
import { INSIGHTS_K, RETURN_BUILDS, RETURN_DAYS, toReturns, type BuildReturn, type BuildReturnRow } from './insights-math';

/** $1 studio ids (text[]), $2 today's Vietnam day (YYYY-MM-DD), $3 the anonymity threshold. */
export const BUILD_RETURN_SQL = `
WITH b AS (
    SELECT c."slug", c."title", b."number", b."version", b."liveAt",
           (b."liveAt" AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS live_day
    FROM "CatalogGame" c
    JOIN "GameBuild" b ON b."submissionId" = c."submissionId"
    WHERE c."studioId" = ANY($1::text[]::uuid[]) AND c."active"
      AND b."number" > 1 AND b."status" IN ('LIVE', 'RETIRED', 'ROLLED_BACK') AND b."liveAt" IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM "GameBuild" r
                       WHERE r."submissionId" = b."submissionId" AND r."status" = 'ROLLED_BACK'
                         AND r."number" > b."number" AND r."liveAt" < b."liveAt")
    ORDER BY b."liveAt" DESC
    LIMIT ${RETURN_BUILDS}
)
SELECT b."slug", b."title", b."number"::int AS number, b."version",
       to_char(b.live_day, 'YYYY-MM-DD') AS "liveDay",
       to_char(b.live_day + ${RETURN_DAYS - 1}, 'YYYY-MM-DD') AS "lastDay",
       b.live_day + ${RETURN_DAYS - 1} >= $2::date AS counting,
       CASE WHEN x.before >= $3::int THEN x.before END AS before,
       CASE WHEN x.before >= $3::int THEN x.back END AS back
FROM b
CROSS JOIN LATERAL (
    SELECT count(*) FILTER (WHERE p.was)::int AS before,
           count(*) FILTER (WHERE p.was AND p.again)::int AS back
    FROM (SELECT bool_or(d."day" < b.live_day) AS was, bool_or(d."day" >= b.live_day) AS again
          FROM "PlayerGameDay" d
          JOIN "Player" pl ON pl."id" = d."playerId"
          WHERE d."gameSlug" = b."slug" AND d."day" < b.live_day + ${RETURN_DAYS}
          GROUP BY coalesce(pl."userId", pl."id")) p
) x
ORDER BY b."liveAt" DESC
`;

/** The studio's newest updates, newest first. Empty when it cannot be read: the rest of the page stays. */
export async function buildReturns(studioIds: string[], today: string): Promise<BuildReturn[]> {
    if (!studioIds.length) return [];
    try {
        return toReturns(await prisma.$queryRawUnsafe<BuildReturnRow[]>(BUILD_RETURN_SQL, studioIds, today, INSIGHTS_K));
    } catch (error) {
        console.warn('[studio/insights] returns unavailable', error instanceof Error ? error.message : error);
        return [];
    }
}
