import { z } from 'zod';
import { reportMoment } from '@/src/lib/moments/server';
import { REPORT_REASONS } from '@/src/lib/moments/shared';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const bodySchema = z.object({ reason: z.enum(REPORT_REASONS) });

/** POST /api/moments/{id}/report — one of four reasons; a copy of the moment's data is kept for the admin. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!isUuid(id) || !parsed.success) return badRequest();
    return friendsRoute((playerId) => reportMoment(playerId, id, parsed.data.reason), 201);
}
