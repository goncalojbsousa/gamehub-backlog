import { z } from 'zod';
import { sendGift } from '@/src/lib/friends/family';
import { GIFT_NOTES } from '@/src/lib/friends/rules';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const schema = z.object({
    groupId: z.string().uuid(),
    to: z.string().uuid(),
    gameSlug: z.string().regex(/^[a-z0-9-]{1,64}$/),
    note: z.enum(GIFT_NOTES).default('TRY'),
});

/** POST /api/family/gifts — send a game to someone in my family group. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return badRequest();
    return friendsRoute((playerId) => sendGift(playerId, parsed.data), 201);
}
