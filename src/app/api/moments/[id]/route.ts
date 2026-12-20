import { withdrawMoment } from '@/src/lib/moments/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** DELETE /api/moments/{id} — "Thu hồi" (the sender) or take down (the group's owner or a deputy). */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => withdrawMoment(playerId, id));
}
