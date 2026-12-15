import { revokeInvite } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** DELETE /api/friends/invites/[inviteId] — revoke (issuer or owner). */
export async function DELETE(_request: Request, { params }: { params: Promise<{ inviteId: string }> }) {
    const { inviteId } = await params;
    if (!isUuid(inviteId)) return badRequest();
    return friendsRoute((playerId) => revokeInvite(inviteId, playerId));
}
