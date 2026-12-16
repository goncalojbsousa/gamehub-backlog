import { z } from 'zod';
import { giveHeart } from '@/src/lib/universe/server';
import { badRequest, isUuid, universeRoute } from '@/src/lib/universe/http';

const schema = z.object({ groupId: z.string().refine(isUuid) });

/** POST /api/universe/hearts { groupId } — one heart this week (3 a week, 1 per planet, never your own group). */
export async function POST(request: Request) {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return badRequest();
    return universeRoute((playerId) => giveHeart(playerId, parsed.data.groupId), 201);
}
