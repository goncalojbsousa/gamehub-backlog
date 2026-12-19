/**
 * Games off the shelves for a dead link (docs/nghiep-vu/33-kiem-link-game.md).
 * Only Prisma here: the shelf reads import it, and must not pull in the catalogue.
 */
import { prisma } from '@/src/lib/prisma';

/** True for "relation/function does not exist" (42P01, 42883) and Prisma's P2021/P2022: the migration is not applied yet. */
export function isMissingSchema(error: unknown): boolean {
    const e = error as { code?: string; meta?: { code?: string }; message?: string } | null;
    if (!e) return false;
    if (e.code === 'P2021' || e.code === 'P2022') return true;
    if (e.meta?.code === '42P01' || e.meta?.code === '42883') return true;
    return /relation "[^"]*GameLink[^"]*" does not exist|function app_private\.game_link_\w+\([^)]*\) does not exist/i.test(e.message ?? '');
}

/**
 * Slugs taken off the shelves for a dead link. Read inside the cached shelf
 * reads; other errors are let out so the cache keeps its last good value.
 */
export async function linkDownSlugs(): Promise<string[]> {
    try {
        const rows = await prisma.gameLinkHealth.findMany({ where: { demotedAt: { not: null } }, select: { gameSlug: true } });
        return rows.map((r) => r.gameSlug);
    } catch (error) {
        if (isMissingSchema(error)) return [];
        throw error;
    }
}
