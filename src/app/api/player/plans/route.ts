import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { resolveWriter } from '@/src/lib/player/server';
import { plansFromEvents } from '@/src/lib/player/planEvents';

/**
 * GET /api/player/plans — A6: the player's Game Plan progress rebuilt from
 * their `plan_stage_done` track events, so a second device gets the ✓ marks.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const rows = await prisma.trackEvent.findMany({
        where: { playerId: writer.playerId, name: 'plan_stage_done' },
        orderBy: { occurredAt: 'desc' },
        take: 3000,
        select: { props: true, occurredAt: true },
    });
    return NextResponse.json(
        { plans: plansFromEvents(rows.map((r) => ({ props: r.props, at: r.occurredAt.getTime() }))) },
        { headers: { 'Cache-Control': 'private, no-store' } }
    );
}
