/** The account's study notebook, read back from its LEARN_EVENT track events (no table of its own). */
import { prisma } from '@/src/lib/prisma';
import { LEARN_EVENT, mergeBooks, noteKey, type NoteBook } from './notes';

export async function playerNotes(playerId: string): Promise<NoteBook> {
    // Two devices may send the same note: the first time counts.
    const rows = await prisma.$queryRaw<{ game: string | null; note: string | null; at: Date }[]>`
        SELECT "props"->>'gameSlug' AS game, "props"->>'note' AS note, min("occurredAt") AS at
          FROM "TrackEvent"
         WHERE "playerId" = ${playerId}::uuid AND "name" = ${LEARN_EVENT}
         GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 2000`;
    return mergeBooks(Object.fromEntries(rows.map((r) => [noteKey(r.game ?? '', r.note ?? ''), r.at.toISOString()])));
}
