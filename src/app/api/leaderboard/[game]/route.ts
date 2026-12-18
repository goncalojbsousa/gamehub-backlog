import { NextResponse } from 'next/server';
import { optionalWriter } from '@/src/lib/player/server';
import { loadBoard, scoreGames } from '@/src/lib/leaderboard/server';
import { isPeriod, isScope, MAX_PAGE, PAGE_SIZE } from '@/src/lib/leaderboard/rules';

const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;

/**
 * GET /api/leaderboard/{game}?scope=group|global&period=day|week|all&offset=0&limit=10
 *
 * One page of a game's board, plus the caller's own row (however far down),
 * the row just above it, the zone edges and "vượt chính mình". No player id
 * leaves the server. Without credentials the global board is the same for
 * everyone and is cached a minute at the edge; with them it is private.
 */
export async function GET(request: Request, { params }: { params: Promise<{ game: string }> }) {
    const { game } = await params;
    const url = new URL(request.url);
    const scope = url.searchParams.get('scope') ?? 'global';
    const period = url.searchParams.get('period') ?? 'day';
    const offset = Number(url.searchParams.get('offset') ?? 0);
    const limit = Number(url.searchParams.get('limit') ?? PAGE_SIZE);
    if (!SLUG.test(game) || !isScope(scope) || !isPeriod(period) || !Number.isInteger(offset) || offset < 0 || offset > 100_000 || !Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE) {
        return NextResponse.json({ error: 'bad_request' }, { status: 400 });
    }
    const order = (await scoreGames())[game];
    if (!order) return NextResponse.json({ error: 'no_board' }, { status: 404 });

    const writer = await optionalWriter(request);
    try {
        const data = await loadBoard({
            game,
            order,
            scope,
            period,
            offset,
            limit,
            playerId: writer?.playerId ?? null,
            userId: writer?.kind === 'account' ? writer.userId : null,
        });
        const cache = writer || scope === 'group' ? 'private, no-store' : 'public, s-maxage=60, stale-while-revalidate=300';
        return NextResponse.json(data, { headers: { 'Cache-Control': cache } });
    } catch (error) {
        console.error('leaderboard read failed', error);
        return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
}
