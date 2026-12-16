import { cachedRead } from '@/src/lib/cachedRead';
import { prisma } from '@/src/lib/prisma';
import { CURATION_TAG } from './tags';

/**
 * A2 · Slugs an admin took off the shelf (GameCuration HIDDEN / REMOVED).
 * Cached 10 minutes like the shelves; a database hiccup keeps the last list.
 */
export const hiddenSlugs = cachedRead(
    'hiddenSlugs',
    async (): Promise<string[]> => {
        const rows = await prisma.gameCuration.findMany({
            where: { shelf: { in: ['HIDDEN', 'REMOVED'] } },
            select: { gameSlug: true },
        });
        return rows.map((r) => r.gameSlug);
    },
    () => [],
    ['hidden-slugs-v2'],
    { revalidate: 600, tags: [CURATION_TAG] }
);

/** Drops the hidden games from a list about to be shown. */
export async function withoutHidden<T extends { id: string }>(games: T[]): Promise<T[]> {
    const hidden = new Set(await hiddenSlugs());
    return hidden.size ? games.filter((g) => !hidden.has(g.id)) : games;
}

/** Admin age ratings above "ALL", by slug; the floor in data/age-ratings.ts applies on top. */
export const ageRatings = cachedRead(
    'ageRatings',
    async (): Promise<Record<string, string>> => {
        const rows = await prisma.gameCuration.findMany({ where: { ageRating: { not: 'ALL' } }, select: { gameSlug: true, ageRating: true } });
        return Object.fromEntries(rows.map((r) => [r.gameSlug, r.ageRating]));
    },
    (): Record<string, string> => ({}),
    ['age-ratings-v1'],
    { revalidate: 600, tags: [CURATION_TAG] }
);
