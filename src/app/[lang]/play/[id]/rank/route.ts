import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { OWN_GAMES_LOWER_IS_BETTER } from '@/src/data/own-games';
import { standingToday } from '@/src/lib/leaderboard/server';

/** The count before the leaderboard migration (20270108090000): kept while that SQL waits to be applied. */
async function plainCount(id: string, score: bigint) {
    const day = new Date(`${vnDay()}T00:00:00.000Z`);
    const lower = OWN_GAMES_LOWER_IS_BETTER.has(id);
    const [total, above] = await Promise.all([
        prisma.playerGameDay.count({ where: { gameSlug: id, day, bestScore: { not: null } } }),
        prisma.playerGameDay.count({ where: { gameSlug: id, day, bestScore: lower ? { lt: score } : { gt: score } } }),
    ]);
    return { total, above };
}

/**
 * GET /play/{id}/rank?score=1234 — S12, "Bạn đứng thứ N hôm nay · top X%" on
 * the result card.
 *
 * Counts today's (Vietnam day) players of this game and how many of them have
 * a better best today, on the same valid scores as the leaderboard (direction
 * from GameCuration, nothing past GameScoreLimit, no banned player). Only
 * counts: no name, no id, no score of anyone else leaves the server. The card
 * shows "top X%" from 5 players (topPercent in play-extras.ts).
 * Cached a minute at the edge per score: the board moves slowly.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const raw = new URL(request.url).searchParams.get('score');
    const score = raw !== null && /^-?\d{1,12}$/.test(raw) ? BigInt(raw) : null;
    if (score === null || id.length > 64) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

    try {
        const { total, above } = await standingToday(id, score).catch(() => plainCount(id, score));
        return NextResponse.json({ total, above }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
    } catch {
        // No database (local build) or a hiccup: the card simply shows no rank.
        return NextResponse.json({ total: 0, above: 0 }, { headers: { 'Cache-Control': 'no-store' } });
    }
}
