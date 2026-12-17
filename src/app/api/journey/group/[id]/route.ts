import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { groupPayload } from '../../hub';

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/journey/group/[id] — a group's ship (H1 · J3), for its members only. */
export async function GET(_request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => groupPayload(id, playerId));
}
