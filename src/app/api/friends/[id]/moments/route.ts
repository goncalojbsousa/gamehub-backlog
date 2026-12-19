import { groupMoments } from '@/src/lib/moments/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** GET /api/friends/{id}/moments — the group page's moment row, what I sent (a viewer count) and my settings. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => groupMoments(playerId, id));
}
