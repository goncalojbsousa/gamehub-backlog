/** Doc 115 · what the game page says about who made a game. Server only; read with the other shelf data. */
import { Prisma } from '@prisma/client';
import { cachedRead } from '@/src/lib/cachedRead';
import { prisma } from '@/src/lib/prisma';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { parseMadeBy, sameMadeBy, type MadeByParts, type MadeByView } from './rules';

/** The few games with a declaration, by slug; null when the database did not answer. */
const declared = cachedRead(
    'made-by',
    async (): Promise<Record<string, { madeBy: MadeByParts; confirmed: boolean }> | null> => {
        const rows = await prisma.gameCuration.findMany({ where: { madeBy: { not: Prisma.DbNull } }, select: { gameSlug: true, madeBy: true, madeByConfirmedAt: true } });
        return Object.fromEntries(
            rows.flatMap((r) => {
                const madeBy = parseMadeBy(r.madeBy);
                return madeBy ? [[r.gameSlug, { madeBy, confirmed: r.madeByConfirmedAt !== null }]] : [];
            }),
        );
    },
    () => null,
    ['made-by-v1'],
    { revalidate: 600, tags: [CURATION_TAG], timeoutMs: 2500 },
);

/** Null when it is not known (no database): the page then says nothing, not "Chưa khai báo". */
export async function madeByOf(slug: string): Promise<MadeByView | null> {
    const all = await declared();
    if (!all) return null;
    const row = all[slug];
    if (!row) return { state: 'undeclared' };
    return row.confirmed ? { state: 'confirmed', madeBy: row.madeBy } : { state: 'pending' };
}

/** JSON column value: SQL null for "nothing declared". */
export const madeByColumn = (m: MadeByParts | null) => m ?? Prisma.DbNull;

/**
 * The declaration follows the build players get. The same answers keep their confirmation; other
 * answers, or none, wait for an admin again.
 */
export async function carryMadeBy(tx: Prisma.TransactionClient, gameSlug: string, value: unknown): Promise<void> {
    const next = parseMadeBy(value);
    const row = await tx.gameCuration.findUnique({ where: { gameSlug }, select: { madeBy: true } });
    if (!row || sameMadeBy(parseMadeBy(row.madeBy), next)) return;
    await tx.gameCuration.update({ where: { gameSlug }, data: { madeBy: madeByColumn(next), madeByConfirmedAt: null }, select: { gameSlug: true } });
}
