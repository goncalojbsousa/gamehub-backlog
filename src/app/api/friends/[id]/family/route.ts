import { z } from 'zod';
import { familyView, updateFamily, type FamilyPatch } from '@/src/lib/friends/family';
import { DAILY_MINUTES } from '@/src/lib/friends/rules';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

type Ctx = { params: Promise<{ id: string }> };

/**
 * GET /api/friends/[id]/family — parents, children (with play time, for a parent
 * the child lets in) and games sent. PATCH one of: { guided } (me, under 18),
 * { playerId, guardian } (owner), { playerId, dailyMinutes } (parent).
 */
export async function GET(_request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    return friendsRoute((playerId) => familyView(id, playerId));
}

const patchSchema = z.union([
    z.object({ guided: z.boolean() }).strict(),
    z.object({ playerId: z.string().uuid(), guardian: z.boolean() }).strict(),
    z.object({ playerId: z.string().uuid(), dailyMinutes: z.number().refine((n) => (DAILY_MINUTES as readonly number[]).includes(n)) }).strict(),
]);

export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => updateFamily(id, playerId, parsed.data as FamilyPatch));
}
