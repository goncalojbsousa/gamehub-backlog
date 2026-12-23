import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { readJson } from '@/src/lib/gamification/http';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { MAX_SUBSCRIPTIONS_PER_PLAYER, subscribeSchema, unsubscribeSchema } from '@/src/lib/push/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

/** This player's devices, with those turned on as a guest before the sign-in merged that guest: the cron reminds both. */
const ownedBy = (playerId: string) => ({ player: { OR: [{ id: playerId }, { mergedIntoId: playerId }] } });

/**
 * POST /api/push { endpoint, keys: {p256dh, auth}, locale, purpose } — the
 * player turns the daily reminder (purpose "daily", the default) or studio
 * updates (purpose "studio", signed-in accounts only) on for this device.
 * DELETE /api/push { endpoint, purpose } turns one off; the row goes when
 * nothing is left, and `kept` tells the page whether to keep the browser's
 * subscription. GET /api/push?endpoint= says what this device receives.
 * Guest headers or the session decide the player, as for sync.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = subscribeSchema.safeParse(await readJson(request));
    if (!parsed.success) return playerError(400, 'push.invalid', 'Invalid subscription');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;

    const { endpoint, keys, locale } = parsed.data;
    const purpose = parsed.data.purpose ?? 'daily';
    // Studio updates follow an account's studios: a guest device has none.
    if (purpose === 'studio' && writer.kind !== 'account') return playerError(401, 'push.account_only', 'Sign in to get studio updates');
    const existing = await prisma.pushSubscription.findUnique({ where: { endpoint }, select: { playerId: true, daily: true, studio: true, player: { select: { mergedIntoId: true } } } });
    if (!existing) {
        const count = await prisma.pushSubscription.count({ where: { playerId: writer.playerId } });
        if (count >= MAX_SUBSCRIPTIONS_PER_PLAYER) {
            // Oldest device goes first: people replace phones more than they add them.
            const oldest = await prisma.pushSubscription.findFirst({ where: { playerId: writer.playerId }, orderBy: { createdAt: 'asc' }, select: { id: true } });
            if (oldest) await prisma.pushSubscription.delete({ where: { id: oldest.id } });
        }
    }
    // A device that changes hands keeps nothing the previous player turned on.
    const same = existing?.playerId === writer.playerId || existing?.player.mergedIntoId === writer.playerId;
    const flags = {
        daily: purpose === 'daily' || (same && Boolean(existing?.daily)),
        studio: purpose === 'studio' || (same && Boolean(existing?.studio)),
    };
    await prisma.pushSubscription.upsert({
        where: { endpoint },
        create: { endpoint, p256dh: keys.p256dh, auth: keys.auth, locale: locale ?? 'vi', playerId: writer.playerId, ...flags },
        update: { p256dh: keys.p256dh, auth: keys.auth, locale: locale ?? 'vi', playerId: writer.playerId, failures: 0, ...flags },
    });
    return NextResponse.json({ ok: true, ...flags });
}

export async function DELETE(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = unsubscribeSchema.safeParse(await readJson(request));
    if (!parsed.success) return playerError(400, 'push.invalid', 'Invalid body');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    const purpose = parsed.data.purpose ?? 'daily';
    // Only the owner can change it; an unknown endpoint is already off.
    const row = await prisma.pushSubscription.findFirst({ where: { endpoint: parsed.data.endpoint, ...ownedBy(writer.playerId) }, select: { id: true, daily: true, studio: true } });
    if (!row) return NextResponse.json({ ok: true, kept: false });
    const other = purpose === 'daily' ? row.studio : row.daily;
    if (other) {
        await prisma.pushSubscription.update({ where: { id: row.id }, data: { [purpose]: false } });
        return NextResponse.json({ ok: true, kept: true });
    }
    await prisma.pushSubscription.deleteMany({ where: { id: row.id } });
    return NextResponse.json({ ok: true, kept: false });
}

export async function GET(request: Request) {
    const endpoint = new URL(request.url).searchParams.get('endpoint') ?? '';
    if (!endpoint || endpoint.length > 1000) return playerError(400, 'push.invalid', 'Invalid endpoint');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    const row = await prisma.pushSubscription.findFirst({ where: { endpoint, ...ownedBy(writer.playerId) }, select: { daily: true, studio: true } });
    return NextResponse.json({ daily: Boolean(row?.daily), studio: Boolean(row?.studio) }, { headers: { 'Cache-Control': 'no-store' } });
}
