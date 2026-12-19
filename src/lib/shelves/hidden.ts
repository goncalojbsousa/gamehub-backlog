import { cachedRead } from '@/src/lib/cachedRead';
import { prisma } from '@/src/lib/prisma';
import { CURATION_TAG } from './tags';
import { linkDownSlugs } from '@/src/lib/link-health/down';

/**
 * A2 · Slugs an admin took off the shelf (GameCuration HIDDEN / REMOVED), and
 * games the nightly link check took down (GameLinkHealth.demotedAt, doc 33).
 * Cached 10 minutes like the shelves; a database hiccup keeps the last list.
 */
export const hiddenSlugs = cachedRead(
    'hiddenSlugs',
    async (): Promise<string[]> => {
        const [rows, down] = await Promise.all([
            prisma.gameCuration.findMany({
                where: { shelf: { in: ['HIDDEN', 'REMOVED'] } },
                select: { gameSlug: true },
            }),
            linkDownSlugs(),
        ]);
        return [...new Set([...rows.map((r) => r.gameSlug), ...down])];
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
