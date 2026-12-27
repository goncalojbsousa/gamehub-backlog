import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { enforceRateLimit, jsonError, readJson } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { parseRound, type QuizTotals } from '@/src/lib/quiz/stats';

/** The shared quiz numbers (doc 144): attempts and points per quiz. Anonymous on purpose: nothing about who played. */
export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const rows = await prisma.quizStat.findMany({ select: { quizId: true, attempts: true, points: true } });
        const totals: QuizTotals = Object.fromEntries(rows.map(({ quizId, attempts, points }) => [quizId, { attempts, points }]));
        return NextResponse.json(totals, { headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=300' } });
    } catch (e) {
        // The quiz works without the numbers: the page just does not show them.
        console.error('quiz stats', e);
        return NextResponse.json({}, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
}

export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const limited = await enforceRateLimit();
    if (limited) return limited;
    const round = parseRound(await readJson(request));
    if (!round) return jsonError(400, 'Invalid quiz round', ERROR_KEYS.GENERIC);
    try {
        const { attempts, points } = await prisma.quizStat.upsert({
            where: { quizId: round.quizId },
            create: { quizId: round.quizId, attempts: 1, points: round.score },
            update: { attempts: { increment: 1 }, points: { increment: round.score }, updatedAt: new Date() },
        });
        return NextResponse.json({ attempts, points });
    } catch (e) {
        console.error('quiz stats', e);
        return jsonError(503, 'Quiz numbers are unavailable', ERROR_KEYS.GENERIC);
    }
}
