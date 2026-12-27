/**
 * Scores and badges of "Chip đố bạn" on this device (/chip/quiz, rule P8 as changed on 27/12/2026, doc 144).
 * A round's score is the number of questions answered right at the first pick. Kept only in this browser.
 */
export const SCORES_KEY = 'g9k-quiz-scores';

export interface QuizScore {
    /** Best round of this quiz. */
    best: number;
    /** Rounds finished here. */
    tries: number;
}
export type QuizScores = Record<string, QuizScore>;

export function parseScores(raw: string | null): QuizScores {
    try {
        const data: unknown = JSON.parse(raw ?? '{}');
        if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
        return Object.fromEntries(
            Object.entries(data as Record<string, Partial<QuizScore> | null>)
                .filter(([, s]) => Number.isInteger(s?.best) && Number.isInteger(s?.tries) && s!.best! >= 0 && s!.tries! > 0)
                .map(([id, s]) => [id, { best: s!.best!, tries: s!.tries! }]),
        );
    } catch {
        return {};
    }
}

export function readScores(): QuizScores {
    try {
        return parseScores(window.localStorage.getItem(SCORES_KEY));
    } catch {
        return {};
    }
}

export function addRound(scores: QuizScores, id: string, score: number): QuizScores {
    const was = scores[id];
    return { ...scores, [id]: { best: Math.max(was?.best ?? 0, score), tries: (was?.tries ?? 0) + 1 } };
}

export function saveRound(id: string, score: number): void {
    try {
        window.localStorage.setItem(SCORES_KEY, JSON.stringify(addRound(readScores(), id, score)));
    } catch {
        // Storage is off: the quiz itself works the same.
    }
}

/** Every badge is earned by what was done, never by chance or by coming back on time (P6, A2). */
export const BADGE_IDS = ['first', 'ten', 'thirty', 'all', 'perfect', 'perfectTen', 'puzzle', 'arcade', 'quiz', 'other'] as const;
export type BadgeId = (typeof BADGE_IDS)[number];

export function earnedBadges(cards: readonly { id: string; group: string; count: number }[], solved: readonly string[], scores: QuizScores): BadgeId[] {
    const done = cards.filter((c) => solved.includes(c.id));
    const perfect = cards.filter((c) => scores[c.id] !== undefined && scores[c.id].best >= c.count);
    const groupDone = (group: string) => {
        const list = cards.filter((c) => c.group === group);
        return list.length > 0 && list.every((c) => solved.includes(c.id));
    };
    const has: Record<BadgeId, boolean> = {
        first: done.length >= 1,
        ten: done.length >= 10,
        thirty: done.length >= 30,
        all: cards.length > 0 && done.length === cards.length,
        perfect: perfect.length >= 1,
        perfectTen: perfect.length >= 10,
        puzzle: groupDone('puzzle'),
        arcade: groupDone('arcade'),
        quiz: groupDone('quiz'),
        other: groupDone('other'),
    };
    return BADGE_IDS.filter((id) => has[id]);
}
