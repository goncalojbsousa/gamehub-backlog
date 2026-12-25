import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { readJson } from '@/src/lib/gamification/http';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { guestProofSchema } from '@/src/lib/player/schema';
import { dbErrorCode, hashSecret, playerError, primaryPlayerOf, progressSnapshot, secretMatches } from '@/src/lib/player/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/player/link { playerId, secret }  — called right after sign-in (D1).
 *
 * The device proves its guest with the secret; the session proves the account.
 * app_private.link_player then either makes the guest the account's player
 * (new account: the anonymous UUID is kept) or merges it into the account's
 * existing player. The response names the id the device must use from now on.
 *
 * Without a guest (IndexedDB was unavailable, or the guest was already
 * consumed by another tab) the device simply adopts the account's player.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const userId = await getUserId();
    if (!userId) return playerError(401, 'player.unauthorized', 'Sign in first');

    const parsed = guestProofSchema.safeParse(await readJson(request));
    if (!parsed.success) {
        const primary = await primaryPlayerOf(userId);
        if (!primary) return playerError(400, 'player.invalid', 'A guest proof is needed to create the account player');
        return NextResponse.json({ playerId: primary, merged: false, progress: await progressSnapshot(primary) });
    }
    const { playerId, secret } = parsed.data;

    const player = await prisma.player.findUnique({
        where: { id: playerId },
        select: { status: true, secretHash: true, userId: true, mergedIntoId: true },
    });

    if (!player) {
        // Never reached the server (offline first visit): register it now; the
        // secret the device holds is the proof.
        await prisma.$executeRaw`
            INSERT INTO "Player" ("id", "status", "secretHash")
            VALUES (${playerId}::uuid, 'GUEST', ${hashSecret(secret)})
            ON CONFLICT ("id") DO NOTHING`;
    } else if (player.status === 'GUEST' && !secretMatches(secret, player.secretHash)) {
        return playerError(401, 'player.bad_secret', 'Bad player secret');
    } else if (player.status !== 'GUEST' && player.userId !== userId) {
        return playerError(403, 'player.owned_by_other_user', 'This guest belongs to another account');
    }

    try {
        const rows = await prisma.$queryRaw<{ id: string }[]>`
            SELECT app_private.link_player(${playerId}::uuid, ${userId}::uuid)::text AS id`;
        const effective = rows[0].id;
        return NextResponse.json({
            playerId: effective,
            merged: effective !== playerId,
            progress: await progressSnapshot(effective),
        });
    } catch (error) {
        const code = dbErrorCode(error);
        if (code === 'player_owned_by_other_user') {
            return playerError(403, 'player.owned_by_other_user', 'This guest belongs to another account');
        }
        console.error('[player/link] failed', error);
        return playerError(500, 'player.link_failed', 'Linking failed; retry later');
    }
}
