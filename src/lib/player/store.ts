/**
 * Player reads and writes that need no request context: usable from API
 * routes, server components and the legacy XP awarding (award.ts) alike,
 * without pulling in the auth configuration.
 */

import { randomUUID } from 'node:crypto';
import { prisma } from '@/src/lib/prisma';
import { levelForXp } from '@/src/lib/gamification/rules';
import { vnDay } from './ids';
import { CHRISTMAS_2026 } from '@/src/lib/events/christmas2026';
import type { ProgressSnapshot } from './types';

export async function primaryPlayerOf(userId: string): Promise<string | null> {
    const row = await prisma.player.findFirst({ where: { userId, status: 'LINKED' }, select: { id: true } });
    return row?.id ?? null;
}

/**
 * The account's primary player, created when the account has none yet (an
 * award before any device linked). A device that links later is merged into
 * it by app_private.link_player, so nothing is lost either way.
 */
export async function ensurePrimaryPlayer(userId: string): Promise<string> {
    const existing = await primaryPlayerOf(userId);
    if (existing) return existing;
    try {
        const row = await prisma.player.create({
            data: { id: randomUUID(), status: 'LINKED', userId, linkedAt: new Date() },
            select: { id: true },
        });
        return row.id;
    } catch (error) {
        // Lost a race on Player_one_linked_per_user: read the winner.
        const winner = await primaryPlayerOf(userId);
        if (winner) return winner;
        throw error;
    }
}

function dateOnly(value: Date | null | undefined): string | null {
    return value ? value.toISOString().slice(0, 10) : null;
}

export async function progressSnapshot(playerId: string): Promise<ProgressSnapshot> {
    const today = vnDay();
    const [player, progress, day] = await Promise.all([
        prisma.player.findUnique({ where: { id: playerId }, select: { status: true } }),
        prisma.playerProgress.findUnique({ where: { playerId } }),
        prisma.playerDay.findUnique({ where: { playerId_day: { playerId, day: new Date(`${today}T00:00:00Z`) } } }),
    ]);
    const totalXp = progress?.totalXp ?? 0;
    const lastActiveDay = dateOnly(progress?.lastActiveDay);
    return {
        playerId,
        status: player?.status === 'LINKED' ? 'LINKED' : 'GUEST',
        totalXp,
        level: levelForXp(totalXp),
        currentStreak: progress?.currentStreak ?? 0,
        longestStreak: progress?.longestStreak ?? 0,
        lastActiveDay,
        today: {
            day: today,
            rounds: day?.rounds ?? 0,
            playMs: Number(day?.playMs ?? 0),
            challengeDone: Boolean(day?.challengeDoneAt),
        },
    };
}

/** Badge inputs for GET /api/player/me (B4). Three cheap indexed counts. */
export async function badgeStats(playerId: string): Promise<NonNullable<ProgressSnapshot['stats']>> {
    const seasonal = vnDay() >= CHRISTMAS_2026.start;
    const [gamesPlayed, personalBests, qualifiedReferrals, christmas2026Days] = await Promise.all([
        prisma.playerGameStat.count({ where: { playerId } }),
        prisma.xpLedgerEntry.count({ where: { playerId, eventType: 'PERSONAL_BEST' } }),
        prisma.referral.count({ where: { status: 'QUALIFIED', shareLink: { creatorPlayerId: playerId } } }),
        seasonal
            ? prisma.playerDay.count({
                  where: {
                      playerId,
                      day: { gte: new Date(`${CHRISTMAS_2026.start}T00:00:00Z`), lte: new Date(`${CHRISTMAS_2026.end}T00:00:00Z`) },
                      challengeDoneAt: { not: null },
                  },
              })
            : Promise.resolve(undefined),
    ]);
    return { gamesPlayed, personalBests, qualifiedReferrals, ...(christmas2026Days === undefined ? {} : { christmas2026Days }) };
}
