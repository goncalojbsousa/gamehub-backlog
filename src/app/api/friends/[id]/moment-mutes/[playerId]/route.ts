import { unmute } from '@/src/lib/moments/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** DELETE /api/friends/{id}/moment-mutes/{playerId} — show that member's moments again. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; playerId: string }> }) {
    const { id, playerId: muted } = await params;
    if (!isUuid(id) || !isUuid(muted)) return badRequest();
    return friendsRoute((playerId) => unmute(playerId, id, muted));
}
