import { myTetGoals } from '@/src/lib/story/server';
import { storyRoute } from '@/src/lib/story/http';

/** GET /api/story/lunar-new-year — the Tết 2027 goal of each of my groups (9 of 14 days with at least half the group playing). */
export async function GET() {
    return storyRoute((playerId) => myTetGoals(playerId));
}
