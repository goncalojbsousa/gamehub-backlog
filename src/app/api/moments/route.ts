import { z } from 'zod';
import { sendMoment } from '@/src/lib/moments/server';
import { CHIP_POSES, MOMENT_KINDS, MOMENT_NOTES } from '@/src/lib/moments/shared';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const bodySchema = z.object({
    groupIds: z.array(z.string().uuid()).min(1).max(5),
    kind: z.enum(MOMENT_KINDS),
    gameSlug: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
    note: z.enum(MOMENT_NOTES),
    chipPose: z.enum(CHIP_POSES).optional(),
    // Checked per game in cleanScene; the score is never taken from here.
    scene: z.unknown().optional(),
});

/**
 * POST /api/moments — send a moment into the chosen groups (doc 48). The only way a moment is ever
 * sent: the player pressed "Gửi" on the preview. The score comes from the server's own record.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return badRequest();
    return friendsRoute((playerId) => sendMoment(playerId, parsed.data), 201);
}
