import { z } from 'zod';
import { setMomentsOff } from '@/src/lib/moments/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const bodySchema = z.object({ momentsOff: z.boolean() });

/** PATCH /api/friends/{id}/moment-settings — "Nhận khoảnh khắc trong nhóm này" on or off. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => setMomentsOff(playerId, id, parsed.data.momentsOff));
}
