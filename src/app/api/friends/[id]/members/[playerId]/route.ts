import { removeMember } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** DELETE /api/friends/[id]/members/[playerId] — the owner takes a member out of the group (doc 06, V-18). */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; playerId: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id, playerId: target } = await params;
    if (!isUuid(id) || !isUuid(target)) return badRequest();
    return friendsRoute((playerId) => removeMember(id, playerId, target));
}
