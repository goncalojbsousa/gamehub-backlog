/**
 * Player reads and writes that need no request context: usable from API
 * routes, server components and the legacy XP awarding (award.ts) alike,
 * without pulling in the auth configuration.
 */

import { randomUUID } from 'node:crypto';
import { prisma } from '@/src/lib/prisma';
import { liveStreak } from './streak';
import { levelForXp } from '@/src/lib/gamification/rules';
import { vnDay } from './ids';
import { SEASONAL_EVENTS } from '@/src/lib/events/seasonal';
import { ORBIT_LAB_WINDOW } from '@/src/lib/astro/orbit-lab-window';
import type { ProgressSnapshot } from './types';
import { SEASON_START, doneCount } from '@/src/lib/love-season/campaign';
import { chaptersOfPlayer } from '@/src/lib/love-season/server';
import { JAM_CHRISTMAS_2026, JAM_TET_2027, type JamRules } from '@/src/lib/jams/rules';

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
        currentStreak: liveStreak(progress?.currentStreak, progress?.lastActiveDay, today),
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
/** "Bạn thân của Chip": different Vietnam days with at least one chip_care event (index name, day). */
export async function chipCareDaysOf(playerId: string): Promise<number> {
    try {
        const rows = await prisma.trackEvent.findMany({ where: { playerId, name: 'chip_care' }, distinct: ['day'], select: { day: true }, take: 400 });
        return rows.length;
    } catch {
        return 0;
    }
}

/** Different games of a jam this player finished once in its play window; undefined before it starts. */
async function jamGamesOf(playerId: string, jam: JamRules, today: string): Promise<number | undefined> {
    if (today < jam.playStartsOn) return undefined;
    const rows = await prisma.$queryRaw<Array<{ n: number }>>`SELECT app_private.jam_market_games(${playerId}::uuid, ${jam.slug}) AS n`.catch(() => []);
    return Number(rows[0]?.n ?? 0);
}

export async function badgeStats(playerId: string): Promise<NonNullable<ProgressSnapshot['stats']>> {
    // C5: a seasonal badge is counted (and listed) once its event has started.
    const today = vnDay();
    const started = SEASONAL_EVENTS.filter((e) => today >= e.start);
    const labStarted = today >= ORBIT_LAB_WINDOW.start;
    const [gamesPlayed, personalBests, qualifiedReferrals, seasonal, astroMoments, threeBodySteps, chipCareDays, jamTet2027Games, jamChristmas2026Games, challengeDays] = await Promise.all([
        prisma.playerGameStat.count({ where: { playerId } }),
        prisma.xpLedgerEntry.count({ where: { playerId, eventType: 'PERSONAL_BEST' } }),
        prisma.referral.count({ where: { status: 'QUALIFIED', shareLink: { creatorPlayerId: playerId } } }),
        Promise.all(
            started.map((e) =>
                prisma.playerDay.count({
                    where: {
                        playerId,
                        day: { gte: new Date(`${e.start}T00:00:00Z`), lte: new Date(`${e.end}T00:00:00Z`) },
                        challengeDoneAt: { not: null },
                    },
                })
            )
        ),
        // A2 · "Tôi đã ở đó": moments the player was at (0 before the migration is applied).
        prisma.astroPresence.count({ where: { playerId } }).catch(() => 0),
        // Phòng thí nghiệm quỹ đạo: listed from 03/01/2027 (0 before the migration is applied).
        labStarted ? prisma.orbitLabStep.count({ where: { playerId } }).catch(() => 0) : Promise.resolve(undefined),
        // Nuôi Chip (doc 45): different days with a chip_care event; no new table.
        chipCareDaysOf(playerId),
        // Docs 70, 73 · the jams' player badges: listed from each jam's first play day (0 before the migration is applied).
        jamGamesOf(playerId, JAM_TET_2027, today),
        jamGamesOf(playerId, JAM_CHRISTMAS_2026, today),
        // "Chip nhờ" (doc 75): days with the daily challenge done, ever.
        prisma.playerDay.count({ where: { playerId, challengeDoneAt: { not: null } } }),
    ]);
    // "Mùa Giáng Sinh": chapters done, once the event has started (0 before the migration is applied).
    const signals = today >= SEASON_START ? { loveSeasonChapters: doneCount(await chaptersOfPlayer(playerId).catch(() => [])) } : {};
    const days = Object.fromEntries(started.map((e, i) => [`${e.badge}Days`, seasonal[i]]));
    return {
        gamesPlayed,
        personalBests,
        qualifiedReferrals,
        astroMoments,
        chipCareDays,
        challengeDays,
        ...(threeBodySteps === undefined ? {} : { threeBodySteps }),
        ...(jamTet2027Games === undefined ? {} : { jamTet2027Games }),
        ...(jamChristmas2026Games === undefined ? {} : { jamChristmas2026Games }),
        ...days,
        ...signals,
    };
}
