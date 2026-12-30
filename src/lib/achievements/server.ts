/** The account's achievements, read back from its ACHIEVE_EVENT track events (no table of their own). */
import { prisma } from '@/src/lib/prisma';
import { mergeBooks, noteKey } from '@/src/lib/learn/notes';
import { ACHIEVE_EVENT, type AchievementBook } from './book';

export async function playerAchievements(playerId: string): Promise<AchievementBook> {
    // Two devices may send the same one: the first time counts.
    const rows = await prisma.$queryRaw<{ game: string | null; id: string | null; at: Date }[]>`
        SELECT "props"->>'gameSlug' AS game, "props"->>'achievement' AS id, min("occurredAt") AS at
          FROM "TrackEvent"
         WHERE "playerId" = ${playerId}::uuid AND "name" = ${ACHIEVE_EVENT}
         GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 2000`;
    return mergeBooks(Object.fromEntries(rows.map((r) => [noteKey(r.game ?? '', r.id ?? ''), r.at.toISOString()])));
}
