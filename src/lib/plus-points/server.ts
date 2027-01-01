/**
 * Điểm công sức, phần có máy chủ (docs/nghiep-vu/163 mục 7). Mốc được tính lại từ số liệu thật của
 * người chơi; trần ngày và việc đổi điểm chạy trong một giao dịch có khoá theo người dùng, nên hai lần
 * bấm cùng lúc không cấp trùng mốc và không đổi quá số dư.
 */
import type { Prisma } from '@prisma/client';
import { factsFrom } from '@/src/lib/chip-items/facts';
import type { ItemFacts } from '@/src/lib/chip-items/unlock';
import { syncPlayerJourney } from '@/src/lib/journey/server';
import { prisma } from '@/src/lib/prisma';
import { badgeStats, primaryPlayerOf, progressSnapshot } from '@/src/lib/player/server';
import { vnDay } from '@/src/lib/player/ids';
import { allocateDay, balance, canRedeem, DAILY_CAP, reachedMilestones, type RedeemCheck } from './points';

export interface PointsState {
    balance: number;
    earned: number;
    spent: number;
    /** Points paid today (UTC), against the daily cap. */
    earnedToday: number;
    dailyCap: number;
    /** Milestone keys already paid. */
    awarded: string[];
    /** Item ids swapped for points. */
    redeemed: string[];
}

export type RedeemReason = Extract<RedeemCheck, { ok: false }>['reason'];
export type RedeemOutcome = { ok: true; state: PointsState } | { ok: false; reason: RedeemReason };

type Db = Pick<Prisma.TransactionClient, 'effortPointAward' | 'itemRedemption'>;

/** The ledger as it stands, with the running sums the rules need. */
interface Ledger {
    awarded: string[];
    redeemed: string[];
    earned: number;
    spent: number;
    earnedToday: number;
}

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

function startOfUtcDay(now: Date): Date {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

async function readLedger(db: Db, userId: string, now: Date): Promise<Ledger> {
    const awards = await db.effortPointAward.findMany({ where: { userId }, select: { milestoneKey: true, points: true, awardedAt: true } });
    const redemptions = await db.itemRedemption.findMany({ where: { userId }, select: { itemId: true, points: true } });
    const since = startOfUtcDay(now);
    return {
        awarded: awards.map((a) => a.milestoneKey),
        redeemed: redemptions.map((r) => r.itemId),
        earned: sum(awards.map((a) => a.points)),
        spent: sum(redemptions.map((r) => r.points)),
        earnedToday: sum(awards.filter((a) => a.awardedAt >= since).map((a) => a.points)),
    };
}

function stateOf(l: Ledger): PointsState {
    return {
        balance: balance(l.earned, l.spent),
        earned: l.earned,
        spent: l.spent,
        earnedToday: l.earnedToday,
        dailyCap: DAILY_CAP,
        awarded: [...l.awarded],
        redeemed: [...l.redeemed],
    };
}

/** Two writers for one person at once wait for each other here, so the cap and the balance hold. */
async function lockUser(tx: Prisma.TransactionClient, userId: string): Promise<void> {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))::text`;
}

/**
 * The person's numbers, read the way the rest of the app reads them (the linked account's primary player).
 * Read before the user lock, on purpose: syncPlayerJourney takes its own lock and may write, and holding a
 * transaction while waiting on a second pooled connection could exhaust the pool. Awards are still decided
 * under the user lock from the ledger as it stands then, so nothing is paid twice.
 */
async function factsOf(userId: string): Promise<ItemFacts | null> {
    const playerId = await primaryPlayerOf(userId);
    if (!playerId) return null;
    const [snapshot, stats, journey] = await Promise.all([progressSnapshot(playerId), badgeStats(playerId), syncPlayerJourney(playerId)]);
    return factsFrom(
        { totalXp: snapshot.totalXp, longestStreak: snapshot.longestStreak, stats },
        { done: journey.done, percent: journey.percent },
        {},
        vnDay(),
    );
}

/** Pay every reached milestone that the day's cap allows. Mutates the ledger; call only inside the lock. */
async function awardInLock(tx: Prisma.TransactionClient, userId: string, facts: ItemFacts, l: Ledger, now: Date): Promise<void> {
    const { award } = allocateDay(reachedMilestones(facts, new Set(l.awarded)), l.earnedToday);
    if (award.length === 0) return;
    await tx.effortPointAward.createMany({
        data: award.map((m) => ({ userId, milestoneKey: m.key, points: m.points, awardedAt: now })),
    });
    const paid = sum(award.map((m) => m.points));
    l.awarded.push(...award.map((m) => m.key));
    l.earned += paid;
    l.earnedToday += paid;
}

/** The current state, read only. Nothing is awarded here. */
export async function readPoints(userId: string, now = new Date()): Promise<PointsState> {
    return stateOf(await readLedger(prisma, userId, now));
}

/** Pay the milestones this person has reached (within the daily cap), then return the state. Safe to call often. */
export async function syncPoints(userId: string, now = new Date()): Promise<PointsState> {
    const facts = await factsOf(userId);
    return prisma.$transaction(
        async (tx) => {
            await lockUser(tx, userId);
            const l = await readLedger(tx, userId, now);
            if (facts) await awardInLock(tx, userId, facts, l, now);
            return stateOf(l);
        },
        { timeout: 15_000 },
    );
}

/**
 * Swap points for one point item, once. Milestones reached so far are paid first, so a person who
 * has the points but never opened /plus can still redeem. The check runs on the locked ledger.
 */
export async function redeemItem(userId: string, itemId: string, now = new Date()): Promise<RedeemOutcome> {
    const facts = await factsOf(userId);
    return prisma.$transaction(
        async (tx): Promise<RedeemOutcome> => {
            await lockUser(tx, userId);
            const l = await readLedger(tx, userId, now);
            if (facts) await awardInLock(tx, userId, facts, l, now);
            const check = canRedeem(itemId, new Set(l.redeemed), l.earned, l.spent);
            if (!check.ok) return { ok: false, reason: check.reason };
            await tx.itemRedemption.create({ data: { userId, itemId, points: check.price, redeemedAt: now } });
            l.redeemed.push(itemId);
            l.spent += check.price;
            return { ok: true, state: stateOf(l) };
        },
        { timeout: 15_000 },
    );
}

/**
 * The point items a player has swapped, for GET /api/player/me. Guests have none. A failed read
 * shows none and never breaks the progress read (for example, before the table exists).
 */
export async function redeemedOfPlayer(playerId: string): Promise<string[]> {
    try {
        // One query: player → user → redemptions. Guests and unlinked players have no user, so none.
        const player = await prisma.player.findUnique({
            where: { id: playerId },
            select: { user: { select: { itemRedemptions: { select: { itemId: true } } } } },
        });
        return player?.user?.itemRedemptions.map((r) => r.itemId) ?? [];
    } catch (error) {
        console.error('[plus-points] redemptions not readable:', error);
        return [];
    }
}
