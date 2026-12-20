import { z } from 'zod';
import { updatePlanet } from '@/src/lib/friends/planet';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

type Ctx = { params: Promise<{ id: string }> };

/**
 * PATCH /api/friends/[id]/planet { greeting?, onMap? } — S1 · N11, owner and deputies.
 * No theme any more (J4): every group's planet is the Earth. A family group has no
 * greeting and never shows on the map.
 * Every change goes in the planet log.
 */
const patchSchema = z
    .object({
        greeting: z.string().max(400).optional(),
        onMap: z.boolean().optional(),
    })
    .strict()
    .refine((p) => p.greeting !== undefined || p.onMap !== undefined);

export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => updatePlanet(id, playerId, parsed.data));
}
