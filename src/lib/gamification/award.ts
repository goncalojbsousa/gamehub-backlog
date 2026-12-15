import { prisma } from '@/src/lib/prisma';
import { Prisma } from '@prisma/client';
import {
    EVENT_RULES,
    MAX_HP,
    levelForXp,
    materialiseHp,
    utcDayKey,
    type GamificationEventType,
} from './rules';
import type { GameTarget } from '@/src/lib/gameTarget';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';

/**
 * Server-side XP / HP awarding.
 *
 * Every award goes through one function: `recordEvent()`. It is the only code
 * that writes to `XpLedgerEntry`, and it guarantees three things:
 *
 *  1. **Idempotency.** Each event has a deterministic `idempotencyKey` derived
 *     from the user, the event type, the game and (where it matters) the UTC
 *     day. The ledger's unique index on that column turns a replay (a retry, a
 *     double click, two tabs saving the same status) into a no-op rather than a
 *     second payment.
 *  2. **Caps.** Daily caps are counted from the ledger for the same UTC day;
 *     per-game lifetime caps are enforced by the shape of the key (`once` for
 *     GAME_COMPLETED / REVIEW_CREATED).
 *  3. **Atomicity.** The ledger row and the profile's `totalXp` move in one
 *     transaction, so the cached total can never drift from the sum.
 *
 * Nothing here trusts the caller: routes pass a *verified* event — a status row
 * that exists, a review that was just created, an arcade slug that is in the
 * shipped catalogue. There is no "award X XP" endpoint.
 *
 * One event is a *cost*, not a reward: SESSION_ABANDONED takes a heart. It is
 * handled in the same transaction with the same idempotency key, so a retry
 * cannot cost two hearts; it never lowers XP and it never touches the streak.
 */

export interface AwardResult {
    awarded: boolean;
    xp: number;
    reason:
        | 'awarded'
        | 'duplicate'
        | 'daily-cap'
        | 'invalid';
    totalXp: number;
    level: number;
    hp: number;
    currentStreak: number;
}

export interface RecordEventInput {
    userId: string;
    type: GamificationEventType;
    target?: GameTarget | null;
    /** Override "now"; only tests pass this. */
    now?: Date;
}

/**
 * Milliseconds since the epoch, used to keep an idempotency key short.
 * (The key column is VARCHAR(200); the slug/number is the rest.)
 */
function gameKey(target: GameTarget | null | undefined): string {
    if (!target) return 'none';
    return target.source === 'IGDB' ? `igdb:${target.gameId}` : `play:${target.playComboId}`;
}

export function buildIdempotencyKey(
    userId: string,
    type: GamificationEventType,
    target: GameTarget | null | undefined,
    day: string
): string {
    const rule = EVENT_RULES[type];
    if (rule.lifetimeCapPerGame) {
        // One award per user per game, ever. No day in the key.
        return `${userId}:${type}:${gameKey(target)}:once`;
    }
    // Day-scoped: a repeat on the same UTC day is the same key.
    return `${userId}:${type}:${gameKey(target)}:${day}`;
}

async function ensureProfile(userId: string, now: Date) {
    const existing = await prisma.gamificationProfile.findUnique({ where: { userId } });
    if (existing) return existing;
    try {
        return await prisma.gamificationProfile.create({
            data: { userId, hp: MAX_HP, hpUpdatedAt: now },
        });
    } catch (error) {
        // A concurrent request created it first: read it back instead of failing.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            const row = await prisma.gamificationProfile.findUnique({ where: { userId } });
            if (row) return row;
        }
        throw error;
    }
}

/** UTC-day increment of the streak, from stored `lastActiveDay`. */
function nextStreak(
    lastActiveDay: Date | null,
    currentStreak: number,
    today: Date
): number {
    if (!lastActiveDay) return 1;
    const last = utcDayKey(lastActiveDay);
    const now = utcDayKey(today);
    if (last === now) return Math.max(1, currentStreak);
    const yesterday = utcDayKey(new Date(today.getTime() - 24 * 60 * 60 * 1000));
    if (last === yesterday) return currentStreak + 1;
    return 1;
}

export async function recordEvent(input: RecordEventInput): Promise<AwardResult> {
    const now = input.now ?? new Date();
    const rule = EVENT_RULES[input.type];
    const day = utcDayKey(now);
    const utcDay = new Date(`${day}T00:00:00.000Z`);
    const key = buildIdempotencyKey(input.userId, input.type, input.target, day);

    const profile = await ensureProfile(input.userId, now);
    // Phase 1: XP belongs to the account's primary player; PlayerProgress is
    // the total the site shows (recomputed in the same transaction).
    const playerId = await ensurePrimaryPlayer(input.userId);
    const regenerated = materialiseHp(profile.hp, profile.hpUpdatedAt, profile.lastActiveDay, now);

    const fail = (reason: AwardResult['reason']): AwardResult => ({
        awarded: false,
        xp: 0,
        reason,
        totalXp: profile.totalXp,
        level: levelForXp(profile.totalXp),
        hp: regenerated.hp,
        currentStreak: profile.currentStreak,
    });

    // --- caps -------------------------------------------------------------
    if (rule.dailyCap !== null) {
        const countToday = await prisma.xpLedgerEntry.count({
            where: { userId: input.userId, eventType: input.type, utcDay },
        });
        if (countToday >= rule.dailyCap) return fail('daily-cap');
    }

    // --- idempotency probe (the unique index is the real arbiter) ----------
    const duplicate = await prisma.xpLedgerEntry.findUnique({
        where: { idempotencyKey: key },
        select: { id: true },
    });
    if (duplicate) return fail('duplicate');

    const targetSource = input.target?.source ?? null;
    const gameId = input.target?.source === 'IGDB' ? input.target.gameId : null;
    const playComboId = input.target?.source === 'PLAYCOMBO' ? input.target.playComboId : null;

    try {
        return await prisma.$transaction(async (tx) => {
            // Re-read inside the transaction so two simultaneous awards for the
            // same user serialise on the profile row.
            const current = await tx.gamificationProfile.findUniqueOrThrow({
                where: { userId: input.userId },
            });
            const hpNow = materialiseHp(current.hp, current.hpUpdatedAt, current.lastActiveDay, now);
            // Only an event that *gives* something counts as activity for the
            // streak; costing a heart must not move `lastActiveDay` forward,
            // or the cost would itself cancel the skipped-day decay.
            const isActivity = rule.xp > 0 || rule.hpDelta > 0;
            const isNewDay = !current.lastActiveDay || utcDayKey(current.lastActiveDay) !== day;
            const streak = !isActivity
                ? current.currentStreak
                : isNewDay
                  ? nextStreak(current.lastActiveDay, current.currentStreak, now)
                  : Math.max(1, current.currentStreak);

            await tx.xpLedgerEntry.create({
                data: {
                    userId: input.userId,
                    playerId,
                    eventType: input.type,
                    xp: rule.xp,
                    source: targetSource,
                    gameId,
                    playComboId,
                    utcDay,
                    idempotencyKey: key,
                },
            });

            await tx.$executeRaw`SELECT app_private.recompute_progress(${playerId}::uuid)`;

            const nextHp = Math.max(0, Math.min(MAX_HP, hpNow.hp + rule.hpDelta));
            const updated = await tx.gamificationProfile.update({
                where: { userId: input.userId },
                data: {
                    totalXp: { increment: rule.xp },
                    hp: nextHp,
                    // A refill resets the regeneration window; a cost keeps the
                    // partial window the player already earned toward the next
                    // heart (materialiseHp already moved the anchor if decayed).
                    hpUpdatedAt: rule.hpDelta > 0 ? now : hpNow.hpUpdatedAt,
                    lastActiveDay: isActivity ? utcDay : current.lastActiveDay,
                    currentStreak: streak,
                    longestStreak: Math.max(current.longestStreak, streak),
                    updatedAt: now,
                },
            });

            return {
                awarded: true,
                xp: rule.xp,
                reason: 'awarded' as const,
                totalXp: updated.totalXp,
                level: levelForXp(updated.totalXp),
                hp: updated.hp,
                currentStreak: updated.currentStreak,
            };
        });
    } catch (error) {
        // The unique key caught a race we lost - that is the idempotency
        // guarantee doing its job, not an error to surface.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            return fail('duplicate');
        }
        throw error;
    }
}

/** The read-side snapshot for `/api/gamification/me`. */
export async function getProfileSnapshot(userId: string, now: Date = new Date()) {
    const profile = await prisma.gamificationProfile.findUnique({ where: { userId } });
    if (!profile) {
        return {
            totalXp: 0,
            level: 1,
            hp: MAX_HP,
            maxHp: MAX_HP,
            currentStreak: 0,
            longestStreak: 0,
            lastActiveDay: null as string | null,
            hpUpdatedAt: now.toISOString(),
        };
    }
    const regenerated = materialiseHp(profile.hp, profile.hpUpdatedAt, profile.lastActiveDay, now);
    // Write the materialised HP back lazily, so a later read does not recompute
    // from an old anchor. Cheap, single-row, and only when it actually moved.
    if (
        regenerated.hp !== profile.hp ||
        regenerated.hpUpdatedAt.getTime() !== profile.hpUpdatedAt.getTime()
    ) {
        await prisma.gamificationProfile.update({
            where: { userId },
            data: { hp: regenerated.hp, hpUpdatedAt: regenerated.hpUpdatedAt },
        }).catch(() => {});
    }
    return {
        totalXp: profile.totalXp,
        level: levelForXp(profile.totalXp),
        hp: regenerated.hp,
        maxHp: MAX_HP,
        currentStreak: profile.currentStreak,
        longestStreak: profile.longestStreak,
        lastActiveDay: profile.lastActiveDay ? utcDayKey(profile.lastActiveDay) : null,
        hpUpdatedAt: regenerated.hpUpdatedAt.toISOString(),
    };
}

/** Sum the ledger — the rebuild path for the denormalised `totalXp`. */
export async function rebuildTotalXp(userId: string): Promise<number> {
    const sum = await prisma.xpLedgerEntry.aggregate({
        where: { userId },
        _sum: { xp: true },
    });
    const total = sum._sum.xp ?? 0;
    await prisma.gamificationProfile.upsert({
        where: { userId },
        update: { totalXp: total, updatedAt: new Date() },
        create: { userId, totalXp: total },
    });
    return total;
}
