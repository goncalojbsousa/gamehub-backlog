import { unstable_cache } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { CURATION_TAG } from './tags';

/**
 * A2 · Slugs an admin took off the shelf (GameCuration HIDDEN / REMOVED).
 * Cached 10 minutes like the shelves; a database hiccup hides nothing.
 */
export const hiddenSlugs = unstable_cache(
    async (): Promise<string[]> => {
        try {
            const rows = await prisma.gameCuration.findMany({
                where: { shelf: { in: ['HIDDEN', 'REMOVED'] } },
                select: { gameSlug: true },
            });
            return rows.map((r) => r.gameSlug);
        } catch (error) {
            console.error('[hiddenSlugs] curation lookup failed', error);
            return [];
        }
    },
    ['hidden-slugs-v1'],
    { revalidate: 600, tags: [CURATION_TAG] }
);
