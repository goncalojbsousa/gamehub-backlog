import { closestContribution } from '@/src/lib/friends/planet';
import { friendsRoute } from '@/src/lib/friends/http';

/**
 * GET /api/friends/contribution — S1 · N6: the group closest to its next planet level,
 * for the line under the result card after a round; `{ group: null }` without a group.
 */
export function GET() {
    return friendsRoute(async (playerId) => ({ group: await closestContribution(playerId) }));
}
