import { z } from 'zod';
import { currentInvite, groupBoard, updateMembership } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/friends/[id] — weekly board and the group's one live invite code. PATCH — my nickname, pause, or (owner) the name. */
export async function GET(_request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute(async (playerId) => {
        const [board, invite] = await Promise.all([groupBoard(id, playerId), currentInvite(id, playerId)]);
        return { ...board, invite };
    });
}

const patchSchema = z.object({
    nickname: z.string().max(60).optional(),
    sharePaused: z.boolean().optional(),
    name: z.string().max(80).optional(),
});

export async function PATCH(request: Request, { params }: Ctx) {
    const { id } = await params;
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => updateMembership(id, playerId, parsed.data));
}
