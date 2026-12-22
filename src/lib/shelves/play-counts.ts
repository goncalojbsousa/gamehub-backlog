/**
 * Rounds really finished on Game9K, per game, for the line on a card (doc 79). Only games past the
 * mark are in the answer: a small number says nothing good about a new game. One read an hour for the
 * whole site; every card shares the answer of /api/quality.
 */
import { cachedRead } from '@/src/lib/cachedRead';
import { prisma } from '@/src/lib/prisma';
import { PLAYS_SHOWN_FROM } from '@/src/lib/catalog/plays';

export const PLAY_COUNTS_SQL = `SELECT "gameSlug", sum("rounds")::float8 AS "rounds" FROM "PlayerGameStat" GROUP BY "gameSlug" HAVING sum("rounds") >= $1`;

export const playCounts = cachedRead(
    'playCounts',
    async (): Promise<Record<string, number>> => {
        const rows = await prisma.$queryRawUnsafe<{ gameSlug: string; rounds: number }[]>(PLAY_COUNTS_SQL, PLAYS_SHOWN_FROM);
        return Object.fromEntries(rows.map((r) => [r.gameSlug, r.rounds]));
    },
    () => ({}),
    ['play-counts-v1'],
    { revalidate: 3600 }
);
