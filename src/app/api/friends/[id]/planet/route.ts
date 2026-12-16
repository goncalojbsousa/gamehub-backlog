import { z } from 'zod';
import { updatePlanet } from '@/src/lib/friends/planet';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

type Ctx = { params: Promise<{ id: string }> };

/**
 * PATCH /api/friends/[id]/planet { theme?, greeting?, onMap? } — S1 · N11, owner and deputies.
 * A theme must be unlocked; a family group has no greeting and never shows on the map.
 * Every change goes in the planet log.
 */
const patchSchema = z
    .object({
        theme: z.string().regex(/^[a-z_]{2,16}$/).optional(),
        greeting: z.string().max(400).optional(),
        onMap: z.boolean().optional(),
    })
    .strict()
    .refine((p) => p.theme !== undefined || p.greeting !== undefined || p.onMap !== undefined);

export async function PATCH(request: Request, { params }: Ctx) {
    const { id } = await params;
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => updatePlanet(id, playerId, parsed.data));
}
