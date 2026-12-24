import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { groupPassports } from '@/src/lib/year-passport/server';

/** GET /api/friends/{id}/passports — passports members posted in this group (doc 138); members only. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => groupPassports(playerId, id));
}
