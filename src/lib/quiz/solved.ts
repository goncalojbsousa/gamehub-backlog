/**
 * Which "Chip đố bạn" quizzes were finished on this device (/chip/quiz). Only the game ids, only in this
 * browser; the scores are in scores.ts. No streak. A browser that blocks storage just shows no ticks.
 */
export const SOLVED_KEY = 'g9k-quiz-solved';

export function parseSolved(raw: string | null): string[] {
    try {
        const list: unknown = JSON.parse(raw ?? '[]');
        return Array.isArray(list) ? [...new Set(list.filter((v): v is string => typeof v === 'string'))] : [];
    } catch {
        return [];
    }
}

export function readSolved(): string[] {
    try {
        return parseSolved(window.localStorage.getItem(SOLVED_KEY));
    } catch {
        return [];
    }
}

export function markSolved(id: string): void {
    try {
        window.localStorage.setItem(SOLVED_KEY, JSON.stringify([...new Set([...readSolved(), id])]));
    } catch {
        // Storage is off: the quiz itself works the same.
    }
}

/** The first quiz after `current` (going round) that is not finished yet; undefined when all others are. */
export function nextUnsolved(order: readonly string[], current: string, solved: readonly string[]): string | undefined {
    const from = order.indexOf(current) + 1;
    return [...order.slice(from), ...order.slice(0, from)].find((id) => id !== current && !solved.includes(id));
}
