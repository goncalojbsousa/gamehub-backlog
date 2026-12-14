import { prisma } from '@/src/lib/prisma';
import { getProfileSnapshot } from '@/src/lib/gamification/award';
import { levelProgress } from '@/src/lib/gamification/rules';
import { getFamilyProfile } from '@/src/lib/gamification/family';

/**
 * The `/api/gamification/me` payload as a plain function.
 *
 * Shared by the API route and the `/gamification` page: the page runs it
 * during SSR so the XP/HP panel is part of the first paint instead of
 * waiting for a client fetch (and an API lambda cold start) after hydration.
 * Dates are serialised to ISO strings here so both callers return the exact
 * same JSON shape.
 */
export async function buildMePayload(userId: string) {
    const [snapshot, familyProfile, ledger] = await Promise.all([
        getProfileSnapshot(userId),
        getFamilyProfile(userId),
        prisma.xpLedgerEntry.findMany({
            where: { userId },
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
        ...levelProgress(snapshot.totalXp),
        familyOptedIn: Boolean(familyProfile),
        ledger: ledger.map((entry) => ({
            ...entry,
            createdAt: entry.createdAt.toISOString(),
        })),
    };
}
