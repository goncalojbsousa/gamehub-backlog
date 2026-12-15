
/**
 * Server side of the anonymous-first player model.
 * Spec: docs/nghiep-vu/01-kien-truc-du-lieu.md §3–4.
 *
 * Who may write as a player:
 *  - a GUEST player: whoever presents its device secret (X-Player-Id +
 *    X-Player-Secret); only sha256(secret) is stored;
 *  - a LINKED player: the signed-in NextAuth session of its user. The device
 *    secret stops working the moment a guest is linked or merged.
 */

import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { levelForXp } from '@/src/lib/gamification/rules';
import { isUuid, vnDay } from './ids';
import type { ProgressSnapshot } from './types';

export function hashSecret(secret: string): string {
    return createHash('sha256').update(secret, 'utf8').digest('hex');
}

export function secretMatches(secret: string, storedHash: string | null): boolean {
    if (!storedHash) return false;
    const a = Buffer.from(hashSecret(secret), 'hex');
    const b = Buffer.from(storedHash, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
}

export const playerError = (status: number, code: string, message: string) =>
    NextResponse.json({ error: message, code }, { status });

export type Writer =
    | { kind: 'guest'; playerId: string }
    | { kind: 'account'; playerId: string; userId: string };

/** The account's primary (LINKED) player, if the account has one yet. */
export async function primaryPlayerOf(userId: string): Promise<string | null> {
    const row = await prisma.player.findFirst({ where: { userId, status: 'LINKED' }, select: { id: true } });
    return row?.id ?? null;
}

/**
 * Resolve who is writing.
 *
 * Guest headers, when present, are checked first: right after OAuth the
 * device still drains its guest outbox (as the guest) before it links, while
 * the session cookie already exists. Otherwise the session decides: the
 * claimed id must be the account's primary player (a 409 tells a stale device
 * which id to switch to).
 */
export async function resolveWriter(request: Request, claimedPlayerId: string | null): Promise<Writer | NextResponse> {
    const headerId = request.headers.get('x-player-id');
    const secret = request.headers.get('x-player-secret');
    if (headerId || secret) {
        if (!headerId || !secret || !isUuid(headerId) || (claimedPlayerId && claimedPlayerId !== headerId)) {
            return playerError(401, 'player.unauthorized', 'Missing or mismatched player credentials');
        }
        const player = await prisma.player.findUnique({
            where: { id: headerId },
            select: { status: true, secretHash: true },
        });
        if (!player) return playerError(401, 'player.unknown', 'Unknown player; register first');
        if (player.status !== 'GUEST') {
            // Linked or merged: the device must use the account from now on.
            return playerError(403, 'player.signed_in_only', 'This player belongs to an account; sign in');
        }
        if (!secretMatches(secret, player.secretHash)) return playerError(401, 'player.bad_secret', 'Bad player secret');
        return { kind: 'guest', playerId: headerId };
    }

    const userId = await getUserId();
    if (!userId) return playerError(401, 'player.unauthorized', 'Missing player credentials');
    const primary = await primaryPlayerOf(userId);
    if (!primary) return playerError(409, 'player.not_linked', 'Sign-in finished but the device has not linked yet');
    if (claimedPlayerId && claimedPlayerId !== primary) {
        return NextResponse.json(
            { error: 'This device writes as another player', code: 'player.switch', playerId: primary },
            { status: 409 }
        );
    }
    return { kind: 'account', playerId: primary, userId };
}

/**
 * Cheap per-player throttle: at most one write per player per 500 ms.
 * Per-IP limits would lock out whole mobile carriers (CGNAT); per-player
 * limits only slow down the one device that floods.
 */
export async function throttlePlayer(playerId: string): Promise<boolean> {
    const updated = await prisma.$executeRaw`
        UPDATE "Player" SET "lastSeenAt" = now()
         WHERE "id" = ${playerId}::uuid AND "lastSeenAt" < now() - interval '500 milliseconds'`;
    return updated > 0;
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

/** Postgres error raised by an app_private function, if that is what `error` is. */
export function dbErrorCode(error: unknown): string | null {
    const message = error instanceof Error ? error.message : String(error);
    const match = message.match(/(player_not_found|player_not_writable|player_owned_by_other_user|source_not_guest|target_not_linked)/);
    return match ? match[1] : null;
}
