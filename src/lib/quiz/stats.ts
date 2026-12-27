/** The shared numbers of "Chip đố bạn" (table QuizStat): how many rounds, and their points. No player is stored. */
import { quizGameIds } from '@/src/lib/quiz/daily';
import { GAME_QUIZZES } from '@/src/data/quiz/games';

export interface QuizTotal {
    attempts: number;
    points: number;
}
export type QuizTotals = Record<string, QuizTotal>;

/** A POST body that names a real quiz and a score it can give; null otherwise. */
export function parseRound(body: unknown): { quizId: string; score: number } | null {
    const { quizId, score } = (body ?? {}) as { quizId?: unknown; score?: unknown };
    if (typeof quizId !== 'string' || !(quizGameIds as readonly string[]).includes(quizId)) return null;
    if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > GAME_QUIZZES[quizId].vi.length) return null;
    return { quizId, score };
}

/** Average score in points (one decimal) over the given quizzes, with the number of rounds; null before the first. */
export function summary(totals: readonly QuizTotal[]): { attempts: number; average: number } | null {
    const attempts = totals.reduce((n, t) => n + t.attempts, 0);
    if (!attempts) return null;
    return { attempts, average: Math.round((totals.reduce((n, t) => n + t.points, 0) / attempts) * 10) / 10 };
}
