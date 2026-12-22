/**
 * E2 · The arcade catalogue = the built-in JSON games + studio games from the
 * database (CatalogGame, slug "st-xxxxxxxx"). Server only. Studio games are
 * read once per 5 minutes (tag CATALOG_TAG, revalidated on approval); a
 * database hiccup just means no studio games, never a broken arcade.
 */
import { cachedRead } from '@/src/lib/cachedRead';
import { prisma } from '@/src/lib/prisma';
import { isAdWalledGame, type PlayComboGame } from '@/src/data/playcombo';
import { getAnyPlayComboGame, getPlayComboGame, playComboGames } from '@/src/data/playcombo-games';
import { withoutHidden } from '@/src/lib/shelves/hidden';
import { CATALOG_TAG, isStudioSlug } from './shared';

export { CATALOG_TAG, isStudioSlug };

export interface StudioGame extends PlayComboGame {
    studioId: string | null;
    trialEndsAt: string;
    active: boolean;
    credit: GameCredit;
}

/** Who made a studio game and, for open-source ones, the licence and source the licence asks to show. */
export interface GameCredit {
    studio: string | null;
    licence: string | null;
    sourceUrl: string | null;
}

/** Every studio game, taken-down ones too (history, recap and pins still need their titles). */
const studioCatalog = cachedRead(
    'studioCatalog',
    async (): Promise<StudioGame[]> => {
        const rows = await prisma.catalogGame.findMany({ orderBy: { createdAt: 'desc' }, include: { studio: { select: { name: true, status: true } } } });
        return rows.map((r) => ({
            id: r.slug,
            title: r.title,
            url: r.url,
            image: r.image,
            description: r.description,
            category: r.category as PlayComboGame['category'],
            studioId: r.studioId,
            trialEndsAt: r.trialEndsAt.toISOString(),
            // G6: a suspended studio's games leave the shelf with it, and come back when an admin restores it.
            active: r.active && (r.studio === null || r.studio.status === 'ACTIVE'),
            ...(r.studio ? { studio: r.studio.name } : {}),
            credit: { studio: r.studio?.name ?? null, licence: r.licence, sourceUrl: r.sourceUrl },
        }));
    },
    () => [],
    ['studio-games-v5'],
    { revalidate: 300, tags: [CATALOG_TAG] }
);

/** Studio games that are live in the arcade. */
export async function studioGames(): Promise<StudioGame[]> {
    return (await studioCatalog()).filter((g) => g.active);
}

/** A playable game by slug from either side. */
export async function findGame(id: string): Promise<PlayComboGame | undefined> {
    if (!isStudioSlug(id)) return getPlayComboGame(id);
    return (await studioGames()).find((g) => g.id === id);
}

/** Maker and licence of a studio game, null for a built-in one. */
export async function gameCredit(id: string): Promise<GameCredit | null> {
    if (!isStudioSlug(id)) return null;
    return (await studioGames()).find((g) => g.id === id)?.credit ?? null;
}

/** Like findGame, but built-in games taken out of the catalogue still resolve (history, pins). */
export async function findAnyGame(id: string): Promise<PlayComboGame | undefined> {
    if (!isStudioSlug(id)) return getAnyPlayComboGame(id);
    return (await studioCatalog()).find((g) => g.id === id);
}

export interface GameLookup {
    /** A playable game (same as findGame). */
    get(id: string): PlayComboGame | undefined;
    /** Also games taken out of the catalogue (same as findAnyGame). */
    getAny(id: string): PlayComboGame | undefined;
}

/**
 * Loads the studio side once, for code that resolves many slugs in a loop
 * or inside sync callbacks (titles in reports, boards and calendars).
 */
export async function gameLookup(): Promise<GameLookup> {
    const studio = new Map((await studioCatalog()).map((g) => [g.id, g]));
    return {
        get: (id) => (isStudioSlug(id) ? (studio.get(id)?.active ? studio.get(id) : undefined) : getPlayComboGame(id)),
        getAny: (id) => (isStudioSlug(id) ? studio.get(id) : getAnyPlayComboGame(id)),
    };
}

/** Studio games whose title or description holds the query (accent-insensitive); they are few, so a scan is fine. */
export async function searchStudioGames(query: string): Promise<StudioGame[]> {
    const fold = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd');
    const needle = fold(query.slice(0, 80).trim());
    if (!needle) return [];
    return (await studioGames()).filter((g) => fold(g.title).includes(needle) || fold(g.description).includes(needle));
}

/** Every playable game, studio games first (they are few and new); games hidden by an admin are left out. */
export async function playableGames(): Promise<PlayComboGame[]> {
    // HTMLGames shows its own ad-blocker wall: its games stay playable but list
    // after all the others (/play rows, /api/arcade). The sort is stable.
    return (await withoutHidden([...(await studioGames()), ...playComboGames])).sort((a, b) => Number(isAdWalledGame(a)) - Number(isAdWalledGame(b)));
}
