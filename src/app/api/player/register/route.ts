import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { enforceRateLimit, readJson } from '@/src/lib/gamification/http';
import { guestProofSchema } from '@/src/lib/player/schema';
import { hashSecret, playerError, secretMatches } from '@/src/lib/player/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/player/register { playerId, secret }
 *
 * Registers the guest id the device generated on its first visit. First claim
 * wins: the server stores sha256(secret). Re-registering with the same secret
 * is a no-op (a retry after a lost response); another secret is a conflict.
 * Rate-limited per IP: creating players is the one write a stranger can repeat.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const limited = await enforceRateLimit();
    if (limited) return limited;

    const parsed = guestProofSchema.safeParse(await readJson(request));
    if (!parsed.success) return playerError(400, 'player.invalid', 'Invalid playerId or secret');
    const { playerId, secret } = parsed.data;

    const inserted = await prisma.$executeRaw`
        INSERT INTO "Player" ("id", "status", "secretHash")
        VALUES (${playerId}::uuid, 'GUEST', ${hashSecret(secret)})
        ON CONFLICT ("id") DO NOTHING`;
    if (inserted > 0) return NextResponse.json({ playerId, status: 'GUEST', created: true }, { status: 201 });

    const existing = await prisma.player.findUnique({ where: { id: playerId }, select: { status: true, secretHash: true } });
    if (existing?.status === 'GUEST' && secretMatches(secret, existing.secretHash)) {
        return NextResponse.json({ playerId, status: 'GUEST', created: false });
    }
    // A UUIDv4 collision is practically impossible: this is a replayed or forged id.
    return playerError(409, 'player.taken', 'This player id is already registered');
}
