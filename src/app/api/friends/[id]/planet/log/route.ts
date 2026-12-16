import { planetLog } from '@/src/lib/friends/planet';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** GET /api/friends/[id]/planet/log — S1 · N11: the last 30 planet changes (who, what, when), for every member. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute(async (playerId) => ({ lines: await planetLog(id, playerId) }));
}
