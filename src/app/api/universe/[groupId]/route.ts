import { visitPlanet } from '@/src/lib/universe/server';
import { badRequest, isUuid, universeRoute } from '@/src/lib/universe/http';

/** GET /api/universe/[groupId] — one planet for a visitor (N10): no member names, no join button. */
export async function GET(_request: Request, { params }: { params: Promise<{ groupId: string }> }) {
    const { groupId } = await params;
    if (!isUuid(groupId)) return badRequest();
    return universeRoute((playerId) => visitPlanet(playerId, groupId));
}
