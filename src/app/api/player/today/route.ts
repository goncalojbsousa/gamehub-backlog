import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { resolveWriter } from '@/src/lib/player/server';
import { playerIds } from '@/src/lib/player/time';
import { vnDay } from '@/src/lib/player/ids';
import { weekDays, type TodayQuests } from '@/src/lib/player/today-shape';

/** GET /api/player/today — today's three small goals, this week's played days, this month's count. Read only. */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const ids = await playerIds(writer);
    const day = vnDay(new Date());
    const days = weekDays(day);
    const date = (d: string) => new Date(`${d}T00:00:00Z`);
    const [done, played] = await Promise.all([
        // For these kinds "utcDay" holds the Vietnam day (app_private.ingest_events).
        prisma.xpLedgerEntry.groupBy({
            by: ['eventType', 'utcDay'],
            where: { playerId: { in: ids }, xp: { gt: 0 }, utcDay: { gte: date(`${day.slice(0, 7)}-01`) }, eventType: { in: ['ROUND_FINISHED', 'NEW_GAME_TRIED', 'DAILY_CHALLENGE_DONE'] } },
        }),
        prisma.playerDay.findMany({ where: { playerId: { in: ids }, rounds: { gt: 0 }, day: { gte: date(days[0]), lte: date(days[6]) } }, select: { day: true } }),
    ]);
    const today = new Set(done.filter((r) => r.utcDay.toISOString().slice(0, 10) === day).map((r) => r.eventType));
    const playedDays = new Set(played.map((r) => r.day.toISOString().slice(0, 10)));
    const body: TodayQuests = {
        day,
        quests: { round: today.has('ROUND_FINISHED'), newGame: today.has('NEW_GAME_TRIED'), daily: today.has('DAILY_CHALLENGE_DONE') },
        week: days.map((d) => ({ day: d, played: playedDays.has(d) })),
        monthDone: done.length,
    };
    return NextResponse.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
}
