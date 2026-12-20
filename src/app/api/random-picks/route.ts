import { NextResponse, type NextRequest } from 'next/server';
import { cardImageUrl } from '@/src/data/playcombo';
import { playPath } from '@/src/data/own-games';
import { pickSome } from '@/src/lib/catalog/random-pool';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import { loadRandomPool } from '@/src/lib/catalog/random-source';
import type { LaunchPick } from '@/src/components/play/chip-launch/shared';

/**
 * GET /api/random-picks?category=&count=6 (at most 12) — a few covers for the Chip launch
 * card on /play: the same games `/play/random` may land on (`randomPool`),
 * shown before the player aims, so they choose among games they can see.
 * Each answer is a new draw: no-store.
 */
export const dynamic = 'force-dynamic';

const MIN = 1;
/** The card asks for 12 so that, for a player under 18, six remain once the marked ones are left out. */
const MAX = 12;
const DEFAULT = 6;

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const count = Math.min(MAX, Math.max(MIN, Number(params.get('count')) || DEFAULT));
    const category = params.get('category')?.trim() || null;
    const not = params.get('not');
    const picks: LaunchPick[] = pickSome(await loadRandomPool({ category, not }), count).map((g) => ({
        id: g.id,
        title: g.title,
        image: cardImageUrl(g.image, 260),
        href: playPath(g.id),
        // EMB-1: marked, never filtered here: whether the player is under 18 stays on their device.
        ...(blockedForMinors(g.url) ? { tp: true as const } : {}),
    }));
    return NextResponse.json({ games: picks }, { headers: { 'Cache-Control': 'no-store' } });
}
