import { prisma } from '@/src/lib/prisma';
import { levelProgress } from '@/src/lib/gamification/rules';
import { badgeStats, ensurePrimaryPlayer, progressSnapshot } from '@/src/lib/player/store';

/**
 * The `/api/gamification/me` payload as a plain function.
 *
 * Shared by the API route and the `/gamification` page (SSR). Since Phase 1
 * the numbers come from the account's primary player (PlayerProgress, the
 * same source as GET /api/player/me): XP, level, streak and the badge inputs.
 * HP is gone (spec 02 §0.3, B4). Dates are ISO strings so both callers return
 * the same JSON shape.
 */
export async function buildMePayload(userId: string) {
    const playerId = await ensurePrimaryPlayer(userId);
    const [snapshot, stats, ledger] = await Promise.all([
        progressSnapshot(playerId),
        badgeStats(playerId),
        prisma.xpLedgerEntry.findMany({
            where: { OR: [{ playerId }, { userId, playerId: null }] },
            orderBy: { createdAt: 'desc' },
            take: 20,
            select: {
                id: true,
                eventType: true,
                xp: true,
                source: true,
                gameId: true,
                playComboId: true,
                createdAt: true,
            },
        }),
    ]);

    return {
        ...snapshot,
        stats,
        ...levelProgress(snapshot.totalXp),
        ledger: ledger.map((entry) => ({
            ...entry,
            createdAt: entry.createdAt.toISOString(),
        })),
    };
}
