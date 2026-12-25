/** The account's study notebook, read back from its LEARN_EVENT track events (no table of its own). */
import { prisma } from '@/src/lib/prisma';
import { REVIEW_EVENT, mergeReviews, type ReviewBook } from './review';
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

/** Where each note stands in the review schedule: the latest look counts. */
export async function playerReviews(playerId: string): Promise<ReviewBook> {
    const rows = await prisma.$queryRaw<{ game: string | null; note: string | null; step: string | null; at: Date }[]>`
        SELECT DISTINCT ON (1, 2) "props"->>'gameSlug' AS game, "props"->>'note' AS note, "props"->>'step' AS step, "occurredAt" AS at
          FROM "TrackEvent"
         WHERE "playerId" = ${playerId}::uuid AND "name" = ${REVIEW_EVENT}
         ORDER BY 1, 2, "occurredAt" DESC LIMIT 2000`;
    return mergeReviews(Object.fromEntries(rows.map((r) => [noteKey(r.game ?? '', r.note ?? ''), { step: Number(r.step), at: r.at.toISOString() }])));
}
