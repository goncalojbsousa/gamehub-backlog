import { storySummary } from '@/src/lib/story/server';
import { badRequest, isUuid, storyRoute } from '@/src/lib/story/http';

type Ctx = { params: Promise<{ groupId: string }> };

/** GET /api/story/[groupId] — chapters opened by the planet's level, read marks, the Tết goal and lanterns. Members only. */
export async function GET(_request: Request, { params }: Ctx) {
    const { groupId } = await params;
    if (!isUuid(groupId)) return badRequest();
    return storyRoute((playerId) => storySummary(groupId, playerId));
}
