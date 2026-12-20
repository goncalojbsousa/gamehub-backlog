import { leaveGroup } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/friends/[id]/leave — owner hands over to the earliest member; last out deletes the group. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute(async (playerId) => {
        const result = await leaveGroup(id, playerId);
        return { deleted: result.deleted, handedOver: result.newOwner !== null };
    });
}
