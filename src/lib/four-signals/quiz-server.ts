/**
 * "Bốn tín hiệu" · chapter 3 on the server. A day's set opens at its Vietnam midnight and stays
 * open until 10/01 ends (so a missed day can be done later); one answer per player per day, never
 * changed. The statements go out without the answer; which one was wrong, why, and the source go
 * out only for a day the player already answered. The database checks the days with its own clock.
 */

import { prisma } from '@/src/lib/prisma';
import { chapterPhase, quizDays, vnDayAt } from './campaign';
import { setFor, setOf, type QuizSet, type Text } from './quiz-bank';

export class QuizError extends Error {
    constructor(
        public code: 'signals.quiz.closed' | 'signals.quiz.not_open' | 'signals.quiz.invalid',
        public status: number
    ) {
        super(code);
    }
}

export interface Reveal {
    pick: number;
    wrong: number;
    right: boolean;
    why: Text;
    source: { name: string; url: string };
    check: Text | null;
}

export interface QuizDay {
    day: string;
    statements: Text[];
    answered: Reveal | null;
}

export interface QuizView {
    /** Answers are taken now (04–10/01). */
    open: boolean;
    /** Days opened so far, today first, then earlier ones. */
    days: QuizDay[];
    now: string;
}

const reveal = (set: QuizSet, pick: number): Reveal => ({ pick, wrong: set.wrong, right: pick === set.wrong, why: set.why, source: set.source, check: set.check ?? null });

/** Days of chapter 3 opened by `now` (Vietnam days), today first. */
export function openDays(now: Date): string[] {
    const today = vnDayAt(now);
    return quizDays().filter((d) => d <= today).reverse();
}

export async function quizView(playerId: string | null, now: Date = new Date()): Promise<QuizView> {
    const phase = chapterPhase(3, now.getTime());
    const days = phase === 'locked' ? [] : openDays(now);
    const rows = playerId && days.length
        ? await prisma.fourSignalsAnswer.findMany({ where: { playerId, day: { in: days.map((d) => new Date(`${d}T00:00:00Z`)) } }, select: { day: true, setNo: true, pick: true } })
        : [];
    const mine = new Map(rows.map((r) => [r.day.toISOString().slice(0, 10), r]));
    return {
        open: phase === 'live',
        now: now.toISOString(),
        days: days.flatMap((day) => {
            const stored = mine.get(day);
            const set = stored ? setOf(day, stored.setNo) : setFor(day)?.set;
            if (!set) return [];
            return [{ day, statements: [...set.statements], answered: stored ? reveal(set, stored.pick) : null }];
        }),
    };
}

/**
 * Record a pick and reveal the answer. `write` false (test clock): reveal only. A second pick for a
 * day changes nothing and reveals the first one.
 */
export async function answerQuiz(playerId: string, day: string, pick: number, now: Date = new Date(), write = true): Promise<Reveal> {
    if (!Number.isInteger(pick) || pick < 0 || pick > 2) throw new QuizError('signals.quiz.invalid', 400);
    const chosen = setFor(day);
    if (!chosen) throw new QuizError('signals.quiz.invalid', 400);
    const phase = chapterPhase(3, now.getTime());
    if (phase === 'locked' || day > vnDayAt(now)) throw new QuizError('signals.quiz.not_open', 409);
    if (phase === 'past') throw new QuizError('signals.quiz.closed', 409);
    if (!write) return reveal(chosen.set, pick);
    try {
        await prisma.$executeRaw`
            INSERT INTO "FourSignalsAnswer" ("playerId", "day", "setNo", "pick") VALUES (${playerId}::uuid, ${day}::date, ${chosen.setNo}, ${pick})
            ON CONFLICT ("playerId", "day") DO NOTHING`;
    } catch (error) {
        const code = String((error as { message?: string })?.message ?? '').match(/four_signals_answer\.[a-z_]+/)?.[0];
        if (code === 'four_signals_answer.closed') throw new QuizError('signals.quiz.closed', 409);
        if (code === 'four_signals_answer.not_open' || code === 'four_signals_answer.day') throw new QuizError('signals.quiz.not_open', 409);
        throw error;
    }
    const row = await prisma.fourSignalsAnswer.findUnique({ where: { playerId_day: { playerId, day: new Date(`${day}T00:00:00Z`) } }, select: { setNo: true, pick: true } });
    const set = row ? setOf(day, row.setNo) : null;
    if (!row || !set) throw new QuizError('signals.quiz.not_open', 409);
    return reveal(set, row.pick);
}
