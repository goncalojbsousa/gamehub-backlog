import { NextResponse } from 'next/server';
import { z } from 'zod';
import { QuizError, answerQuiz, quizView } from '@/src/lib/four-signals/quiz-server';
import { campaignClock } from '@/src/lib/four-signals/test-clock';
import { NO_STORE, viewer } from '../viewer';

/** GET /api/four-signals/quiz — chapter 3: the sets opened so far, answers only for days already answered. */
export async function GET(request: Request) {
    const clock = campaignClock(request.url);
    const playerId = clock.real ? await viewer(request).catch(() => null) : null;
    try {
        return NextResponse.json({ ...(await quizView(playerId, clock.now)), signedIn: Boolean(playerId) || !clock.real }, { headers: NO_STORE });
    } catch (error) {
        console.error('four-signals quiz read failed', error);
        return NextResponse.json({ ...(await quizView(null, clock.now)), signedIn: Boolean(playerId), unavailable: true }, { headers: NO_STORE });
    }
}

const Body = z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), pick: z.number().int().min(0).max(2) });

/** POST /api/four-signals/quiz {day, pick} — one pick per day, then the answer with its source. */
export async function POST(request: Request) {
    const clock = campaignClock(request.url);
    const parsed = Body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request', code: 'signals.quiz.invalid' }, { status: 400, headers: NO_STORE });
    const playerId = clock.real ? await viewer(request).catch(() => null) : '00000000-0000-4000-8000-000000000000';
    if (!playerId) return NextResponse.json({ error: 'Sign in first', code: 'signals.quiz.sign_in' }, { status: 401, headers: NO_STORE });
    try {
        return NextResponse.json(await answerQuiz(playerId, parsed.data.day, parsed.data.pick, clock.now, clock.real), { headers: NO_STORE });
    } catch (error) {
        if (error instanceof QuizError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status, headers: NO_STORE });
        console.error('four-signals answer failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'signals.quiz.error' }, { status: 500, headers: NO_STORE });
    }
}
