import { friendsRoute } from '@/src/lib/friends/http';
import { topGamesFor } from '@/src/lib/friends/top-games';

/**
 * GET /api/friends/top-games — "Top 10 nhà mình" (doc 79): the games one of my groups played most in
 * the last seven days. Sign-in required (a guest is in no group); `top` is null when there is no shelf.
 */
export function GET() {
    return friendsRoute(async (playerId) => ({ top: await topGamesFor(playerId) }));
}
