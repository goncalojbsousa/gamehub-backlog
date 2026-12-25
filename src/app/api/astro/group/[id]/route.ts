import { prisma } from '@/src/lib/prisma';
import { FriendsError } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { astroForGroup } from '@/src/lib/astro/server';

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/astro/group/[id] — A2/A4: the next astronomy appointments and today's boost of a group. Members only. */
export async function GET(_request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute(async (playerId) => {
        const m = await prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId: id, playerId } }, select: { playerId: true } });
        if (!m) throw new FriendsError('friends.not_member', 404);
        return { ...(await astroForGroup(id)), serverNow: new Date().toISOString() };
    });
}
