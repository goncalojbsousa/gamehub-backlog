import { createInvite } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/friends/[id]/invites — the group's one live code (24 h, 49 uses), made only if there is none. Only its hash is stored. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => createInvite(id, playerId), 201);
}
