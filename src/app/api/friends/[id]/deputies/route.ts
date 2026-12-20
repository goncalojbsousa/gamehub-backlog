import { z } from 'zod';
import { setDeputy } from '@/src/lib/friends/planet';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const schema = z.object({ playerId: z.string().uuid(), deputy: z.boolean() }).strict();

/** PUT /api/friends/[id]/deputies { playerId, deputy } — S1 · N11: the owner names up to two deputies. */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => setDeputy(id, playerId, parsed.data.playerId, parsed.data.deputy));
}
