import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { readJson } from '@/src/lib/gamification/http';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { MAX_SUBSCRIPTIONS_PER_PLAYER, subscribeSchema, unsubscribeSchema } from '@/src/lib/push/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/push { endpoint, keys: {p256dh, auth}, locale } — the player turns
 * the daily reminder on for this device. DELETE /api/push { endpoint } turns
 * it off. Guest headers or the session decide the player, as for sync.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = subscribeSchema.safeParse(await readJson(request));
    if (!parsed.success) return playerError(400, 'push.invalid', 'Invalid subscription');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;

    const { endpoint, keys, locale } = parsed.data;
    const existing = await prisma.pushSubscription.findUnique({ where: { endpoint }, select: { playerId: true } });
    if (!existing) {
        const count = await prisma.pushSubscription.count({ where: { playerId: writer.playerId } });
        if (count >= MAX_SUBSCRIPTIONS_PER_PLAYER) {
            // Oldest device goes first: people replace phones more than they add them.
            const oldest = await prisma.pushSubscription.findFirst({ where: { playerId: writer.playerId }, orderBy: { createdAt: 'asc' }, select: { id: true } });
            if (oldest) await prisma.pushSubscription.delete({ where: { id: oldest.id } });
        }
    }
    await prisma.pushSubscription.upsert({
        where: { endpoint },
        create: { endpoint, p256dh: keys.p256dh, auth: keys.auth, locale: locale ?? 'vi', playerId: writer.playerId },
        update: { p256dh: keys.p256dh, auth: keys.auth, locale: locale ?? 'vi', playerId: writer.playerId, failures: 0 },
    });
    return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = unsubscribeSchema.safeParse(await readJson(request));
    if (!parsed.success) return playerError(400, 'push.invalid', 'Invalid body');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    // Only the owner can remove it; an unknown endpoint is already off.
    await prisma.pushSubscription.deleteMany({ where: { endpoint: parsed.data.endpoint, playerId: writer.playerId } });
    return NextResponse.json({ ok: true });
}
