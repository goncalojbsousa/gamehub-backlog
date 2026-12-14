'use server';

import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { getProfileSnapshot } from '@/src/lib/gamification/award';
import { levelProgress } from '@/src/lib/gamification/rules';
import { getFamilyProfile } from '@/src/lib/gamification/family';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * GET /api/gamification/me
 *
 * The signed-in player's XP/HP snapshot: total XP, level and progress to the
 * next one, HP and the regeneration anchor, streak, whether the family view is
 * opted in, and the most recent ledger entries.
 */
export async function GET() {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    try {
        const [snapshot, familyProfile, ledger] = await Promise.all([
            getProfileSnapshot(auth.userId),
            getFamilyProfile(auth.userId),
            prisma.xpLedgerEntry.findMany({
                where: { userId: auth.userId },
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

        return NextResponse.json({
            ...snapshot,
            ...levelProgress(snapshot.totalXp),
            familyOptedIn: Boolean(familyProfile),
            ledger,
        });
    } catch (error) {
        console.error('Error reading gamification profile:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
