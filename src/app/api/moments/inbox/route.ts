import { inbox } from '@/src/lib/moments/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';

/** GET /api/moments/inbox[?group={id}] — headers of moments waiting for me: who, which game; never the score. */
export async function GET(request: Request) {
    const group = new URL(request.url).searchParams.get('group');
    if (group !== null && !isUuid(group)) return badRequest();
    return friendsRoute(async (playerId) => ({ moments: await inbox(playerId, group ?? undefined) }));
}
