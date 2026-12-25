import { NextResponse } from 'next/server';
import { gameLookup } from '@/src/lib/catalog/studio';
import { resolveWriter } from '@/src/lib/player/server';
import { timeReport } from '@/src/lib/player/time';
import { GAME_LIMIT_MS, WARN_LEFT_MS } from '@/src/lib/player/age';

/**
 * GET /api/player/time?game=<slug>&days=7 — D3.
 *
 * Today's play time per game and the last days' totals (each with its games), summed over every
 * device of the account (a guest: this device). The play screen calls it on
 * open with `game` and blocks when an under-18 account is already over a
 * limit; `/me/time` shows the same numbers.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const url = new URL(request.url);
    const game = url.searchParams.get('game');
    const days = Number(url.searchParams.get('days') ?? 7);
    if (game !== null && !/^[a-z0-9-]{1,64}$/.test(game)) {
        return NextResponse.json({ error: 'Bad game', code: 'time.bad_game' }, { status: 400 });
    }
    const [report, games] = await Promise.all([timeReport(writer, { game, days: Number.isFinite(days) ? days : 7 }), gameLookup()]);
    return NextResponse.json(
        {
            ...report,
            today: {
                ...report.today,
                games: report.today.games.map((g) => ({ ...g, title: games.getAny(g.gameSlug)?.title ?? g.gameSlug })),
            },
            history: report.history.map((h) => ({
                ...h,
                games: h.games.map((g) => ({ ...g, title: games.getAny(g.gameSlug)?.title ?? g.gameSlug })),
            })),
            limits: { gameMs: GAME_LIMIT_MS, dayMs: report.dayLimitMs, warnMs: WARN_LEFT_MS },
        },
        { headers: { 'Cache-Control': 'private, no-store' } }
    );
}
