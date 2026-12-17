import { groupStreaks } from '@/src/lib/friends/planet';
import { friendsRoute } from '@/src/lib/friends/http';

/** GET /api/friends/streaks — S1 · N8: the streak of each of my groups and who played today, for /daily. */
export function GET() {
    return friendsRoute(async (playerId) => ({ groups: await groupStreaks(playerId) }));
}
