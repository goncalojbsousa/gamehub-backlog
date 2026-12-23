import { NextResponse, type NextRequest } from 'next/server';
import { cardImageUrl, type PlayComboGame } from '@/src/data/playcombo';
import { playPath } from '@/src/data/own-game-paths';
import { pickSome } from '@/src/lib/catalog/random-pool';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import { loadRandomPool } from '@/src/lib/catalog/random-source';
import type { LaunchPick } from '@/src/components/play/chip-launch/shared';

/**
 * GET /api/random-picks?category=&count=6 (at most 6) — a few covers for the
 * "Chip bay tìm Game9K" card: the same games `/play/random` may land on
 * (`randomPool`), shown before the player aims, so they choose among games
 * they can see. Each answer is a new draw: no-store.
 *
 *   { games: LaunchPick[]; forMinors: LaunchPick[] }
 *
 * `games` is drawn from the whole pool. `forMinors` is a second draw from the
 * games whose player does not track before consent (EMB-1,
 * src/lib/catalog/minor-blocked.ts): about 4 in 5 games are GamePix, so
 * leaving them out of `games` would often leave a player under 18 one cover
 * or none. The browser picks the list (html[data-kid]); whether the player is
 * under 18 never reaches the server.
 */
export const dynamic = 'force-dynamic';

const MIN = 1;
const MAX = 6;

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const count = Math.min(MAX, Math.max(MIN, Number(params.get('count')) || MAX));
    const category = params.get('category')?.trim() || null;
    const not = params.get('not');
    const pool = await loadRandomPool({ category, not });
    const brief = (g: PlayComboGame): LaunchPick => ({
        id: g.id,
        title: g.title,
        image: cardImageUrl(g.image, 260),
        href: playPath(g.id),
        ...(blockedForMinors(g.url) ? { tp: true as const } : {}),
    });
    const games = pickSome(pool, count).map(brief);
    const forMinors = pickSome(pool.filter((g) => !blockedForMinors(g.url)), count).map(brief);
    return NextResponse.json({ games, forMinors }, { headers: { 'Cache-Control': 'no-store' } });
}
