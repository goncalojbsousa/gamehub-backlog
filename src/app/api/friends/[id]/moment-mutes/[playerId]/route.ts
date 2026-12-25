import { unmute } from '@/src/lib/moments/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** DELETE /api/friends/{id}/moment-mutes/{playerId} — show that member's moments again. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; playerId: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id, playerId: muted } = await params;
    if (!isUuid(id) || !isUuid(muted)) return badRequest();
    return friendsRoute((playerId) => unmute(playerId, id, muted));
}
