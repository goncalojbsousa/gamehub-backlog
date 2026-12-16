import { closeGift } from '@/src/lib/friends/family';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** DELETE /api/family/gifts/[id] — put away a game sent to me. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => closeGift(id, playerId));
}
