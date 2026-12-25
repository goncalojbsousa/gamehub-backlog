import { muteSender } from '@/src/lib/moments/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/moments/{id}/mute — "Ẩn khoảnh khắc của X" in that group. X is not told. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => muteSender(playerId, id));
}
