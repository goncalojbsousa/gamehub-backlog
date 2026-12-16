import { movePlanet } from '@/src/lib/friends/planet';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** POST /api/friends/[id]/planet/move — S1 · N3: owner only, once, in the first 24 hours; a new random place. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute(async (playerId) => ({ pos: await movePlanet(id, playerId) }));
}
