import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { syncGroupJourney } from '@/src/lib/journey/server';
import { toShipState } from '@/src/components/journey/solar/ship';

type Ctx = { params: Promise<{ id: string }> };

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const fail = (status: number, code: string) => NextResponse.json({ error: code, code }, { status, headers: { 'Cache-Control': 'private, no-store' } });

/**
 * GET /friends/[id]/journey/system/ship — the group ship's stages for H4/H5 (which bodies are
 * collected, the current challenge). Members only; never cached. Lives beside the page because
 * /api/journey belongs to the hub (J3); PM may move it there when merging.
 */
export async function GET(_request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isUuid(id)) return fail(400, 'journey.invalid');
    const userId = await getUserId();
    if (!userId) return fail(401, 'journey.sign_in');
    const playerId = await ensurePrimaryPlayer(userId);
    const member = await prisma.friendGroupMember.findUnique({
        where: { groupId_playerId: { groupId: id, playerId } },
        select: { group: { select: { name: true } } },
    });
    if (!member) return fail(403, 'journey.not_member');
    const journey = await syncGroupJourney(id);
    return NextResponse.json(toShipState(journey, member.group.name), { headers: { 'Cache-Control': 'private, no-store' } });
}
