import { z } from 'zod';
import { reportPlanet } from '@/src/lib/universe/server';
import { REPORT_REASONS } from '@/src/lib/universe/rules';
import { badRequest, isUuid, universeRoute } from '@/src/lib/universe/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const schema = z.object({ reason: z.enum(REPORT_REASONS) });

/** POST /api/universe/[groupId]/report { reason } — one of four ready-made reasons, no free text. */
export async function POST(request: Request, { params }: { params: Promise<{ groupId: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { groupId } = await params;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!isUuid(groupId) || !parsed.success) return badRequest();
    return universeRoute((playerId) => reportPlanet(playerId, groupId, parsed.data.reason));
}
