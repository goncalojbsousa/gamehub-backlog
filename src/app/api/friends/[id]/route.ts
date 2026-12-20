import { z } from 'zod';
import { currentInvite, groupBoard, updateMembership } from '@/src/lib/friends/server';
import { planetView } from '@/src/lib/friends/planet';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/friends/[id] — weekly board, the group's one live invite code and its planet
 * (S1 · N4: coordinates given on first open, weekly goal, streak, level-up, settings).
 * PATCH — my nickname, pause, or (owner) the name.
 */
export async function GET(_request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute(async (playerId) => {
        const { view, givenBy } = await planetView(id, playerId);
        const [board, invite] = await Promise.all([groupBoard(id, playerId, givenBy), currentInvite(id, playerId)]);
        return { ...board, invite, planet: view };
    });
}

const patchSchema = z.object({
    nickname: z.string().max(60).optional(),
    sharePaused: z.boolean().optional(),
    name: z.string().max(80).optional(),
});

export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => updateMembership(id, playerId, parsed.data));
}
