import { createInvite } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** POST /api/friends/[id]/invites — a new 8-character code (24 h, 49 uses). Shown once; only its hash is stored. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => createInvite(id, playerId), 201);
}
