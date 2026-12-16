/**
 * B1 · Pinned records: up to 3 games whose best score shows on the public
 * profile and the friends board. Accounts only (a guest has no profile).
 */

import { prisma } from '@/src/lib/prisma';
import { findGame, gameLookup } from '@/src/lib/catalog/studio';
import { levelForXp } from '@/src/lib/gamification/rules';

export const MAX_PINS = 3;

export interface PinnedRecord {
    gameSlug: string;
    title: string;
    score: number;
}

export class PinError extends Error {
    constructor(
        public code: 'pin.limit' | 'pin.no_record',
        public status: number
    ) {
        super(code);
    }
}

async function accountPlayers(userId: string): Promise<string[]> {
    const rows = await prisma.player.findMany({ where: { userId }, select: { id: true } });
    return rows.map((r) => r.id);
}

/** Pinned games of these players, one per game (best score wins), oldest pin first. */
export async function listPins(ids: string[]): Promise<PinnedRecord[]> {
    if (ids.length === 0) return [];
    const rows = await prisma.playerGameStat.findMany({
        where: { playerId: { in: ids }, pinned: true, bestScore: { not: null } },
        select: { gameSlug: true, bestScore: true, updatedAt: true },
        orderBy: { updatedAt: 'asc' },
    });
    const curation = await prisma.gameCuration.findMany({
        where: { gameSlug: { in: [...new Set(rows.map((r) => r.gameSlug))] } },
        select: { gameSlug: true, scoreOrder: true },
    });
    const asc = new Set(curation.filter((c) => c.scoreOrder === 'ASC').map((c) => c.gameSlug));
    const best = new Map<string, number>();
    for (const r of rows) {
        const score = Number(r.bestScore);
        const prev = best.get(r.gameSlug);
        if (prev === undefined || (asc.has(r.gameSlug) ? score < prev : score > prev)) best.set(r.gameSlug, score);
    }
    const games = await gameLookup();
    return [...best.entries()]
        // Unknown slugs keep their pin; games taken out of the catalogue drop it.
        .filter(([gameSlug]) => !games.getAny(gameSlug) || games.get(gameSlug))
        .slice(0, MAX_PINS).map(([gameSlug, score]) => ({
        gameSlug,
        title: games.getAny(gameSlug)?.title ?? gameSlug,
        score,
    }));
}

/**
 * Pin or unpin a game for an account. Pinning needs a synced best score on
 * the account's primary player and a free slot (3 at most, counted across
 * every player of the account). The Player row is locked so two devices
 * cannot both take the last slot.
 */
export async function setPin(userId: string, primaryId: string, gameSlug: string, pinned: boolean): Promise<PinnedRecord[]> {
    const ids = await accountPlayers(userId);
    const playable = pinned ? Boolean(await findGame(gameSlug)) : true;
    await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM "Player" WHERE "id" = ${primaryId}::uuid FOR UPDATE`;
        if (!pinned) {
            await tx.playerGameStat.updateMany({ where: { playerId: { in: ids }, gameSlug }, data: { pinned: false } });
            return;
        }
        if (!playable) throw new PinError('pin.no_record', 422);
        const stat = await tx.playerGameStat.findUnique({
            where: { playerId_gameSlug: { playerId: primaryId, gameSlug } },
            select: { bestScore: true, pinned: true },
        });
        if (!stat || stat.bestScore === null) throw new PinError('pin.no_record', 422);
        if (stat.pinned) return;
        const others = await tx.playerGameStat.findMany({
            where: { playerId: { in: ids }, pinned: true, gameSlug: { not: gameSlug } },
            select: { gameSlug: true },
            distinct: ['gameSlug'],
        });
        if (others.length >= MAX_PINS) throw new PinError('pin.limit', 409);
        await tx.playerGameStat.update({
            where: { playerId_gameSlug: { playerId: primaryId, gameSlug } },
            data: { pinned: true, updatedAt: new Date() },
        });
    });
    return listPins(ids);
}

export interface ProfileHighlights {
    level: number;
    longestStreak: number;
    gamesPlayed: number;
    pins: PinnedRecord[];
    /** C1: avatar frame, earned once an invited friend came back on another day. Decoration only. */
    guideFrame: boolean;
}

/** B1 public facts: level, longest streak, games played, pinned records. No time, no skill scores. */
export async function profileHighlights(userId: string): Promise<ProfileHighlights> {
    const ids = await accountPlayers(userId);
    if (ids.length === 0) return { level: 1, longestStreak: 0, gamesPlayed: 0, pins: [], guideFrame: false };
    const [progress, games, pins, rewarded] = await Promise.all([
        prisma.playerProgress.findMany({ where: { playerId: { in: ids } }, select: { totalXp: true, longestStreak: true } }),
        prisma.playerGameStat.findMany({ where: { playerId: { in: ids } }, select: { gameSlug: true }, distinct: ['gameSlug'] }),
        listPins(ids),
        prisma.referral.findFirst({
            where: { status: 'QUALIFIED', rewardGrantedAt: { not: null }, shareLink: { creatorPlayerId: { in: ids } } },
            select: { id: true },
        }),
    ]);
    const xp = progress.reduce((sum, p) => sum + p.totalXp, 0);
    return {
        level: levelForXp(xp),
        longestStreak: Math.max(0, ...progress.map((p) => p.longestStreak)),
        gamesPlayed: games.length,
        pins,
        guideFrame: rewarded !== null,
    };
}
