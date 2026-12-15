/**
 * E2 · The arcade catalogue = the built-in JSON games + studio games from the
 * database (CatalogGame, slug "st-xxxxxxxx"). Server only. Studio games are
 * read once per 5 minutes (tag CATALOG_TAG, revalidated on approval); a
 * database hiccup just means no studio games, never a broken arcade.
 */
import { unstable_cache } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import type { PlayComboGame } from '@/src/data/playcombo';
import { getAnyPlayComboGame, getPlayComboGame, playComboGames } from '@/src/data/playcombo-games';
import { CATALOG_TAG, isStudioSlug } from './shared';

export { CATALOG_TAG, isStudioSlug };

export interface StudioGame extends PlayComboGame {
    studioId: string | null;
    trialEndsAt: string;
}

export const studioGames = unstable_cache(
    async (): Promise<StudioGame[]> => {
        try {
            const rows = await prisma.catalogGame.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } });
            return rows.map((r) => ({
                id: r.slug,
                title: r.title,
                url: r.url,
                image: r.image,
                description: r.description,
                category: r.category as PlayComboGame['category'],
                studioId: r.studioId,
                trialEndsAt: r.trialEndsAt.toISOString(),
            }));
        } catch (error) {
            console.error('[catalog] studio games unavailable', error);
            return [];
        }
    },
    ['studio-games-v1'],
    { revalidate: 300, tags: [CATALOG_TAG] }
);

/** A playable game by slug from either side. */
export async function findGame(id: string): Promise<PlayComboGame | undefined> {
    if (!isStudioSlug(id)) return getPlayComboGame(id);
    return (await studioGames()).find((g) => g.id === id);
}

/** Like findGame, but built-in games taken out of the catalogue still resolve (history, pins). */
export async function findAnyGame(id: string): Promise<PlayComboGame | undefined> {
    if (!isStudioSlug(id)) return getAnyPlayComboGame(id);
    return (await studioGames()).find((g) => g.id === id);
}

/** Every playable game, studio games first (they are few and new). */
export async function playableGames(): Promise<PlayComboGame[]> {
    return [...(await studioGames()), ...playComboGames];
}
