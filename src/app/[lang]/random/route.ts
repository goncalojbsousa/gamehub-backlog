import { NextResponse, type NextRequest } from 'next/server';
import { playableGames } from '@/src/lib/catalog/studio';
import { ageRatings } from '@/src/lib/shelves/hidden';
import { pickRandomGame } from '@/src/lib/randomGame';
import { playPath } from '@/src/data/own-game-paths';
import { localePath } from '@/src/lib/i18n/locale-path';
import { langParam } from '@/src/lib/seo/meta';

/**
 * GET /random?from=<game id> → 307 to /play/<a random game>. A server redirect, so the
 * 2,000-game catalogue never reaches the browser and the footer button stays a plain link.
 * Never cached: every press is a new draw.
 */
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ lang: string }> }) {
    const from = req.nextUrl.searchParams.get('from')?.slice(0, 64) ?? null;
    const [games, ratings] = await Promise.all([playableGames(), ageRatings()]);
    const game = pickRandomGame(games, ratings, from);
    const res = NextResponse.redirect(new URL(localePath(game ? encodeURI(playPath(game.id)) : '/', langParam(await params)), req.url), 307);
    res.headers.set('Cache-Control', 'no-store');
    return res;
}
