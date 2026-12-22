/**
 * Bản tin Hành trình (docs/nghiep-vu/75-sua-tram-9kship.md §8.2): one printed page for each finished
 * stage of the player's own ship, with the first times and the records of that stage. Worked out
 * again from the history on every read; nothing is stored. Pure.
 */
import type { FirstLine } from './firsts';

export interface NewsPageData {
    stage: number;
    completedAt: string;
    firsts: FirstLine[];
    /** Personal bests beaten during the stage, and up to three of the games. */
    bests: number;
    bestGames: { gameSlug: string; title: string }[];
}

export interface BestBeaten {
    at: string;
    gameSlug: string | null;
    title: string | null;
}

/** A stage runs from the moment the one before was finished (stage 1: from the start) to its own end, that moment included. */
export function newsPages(stages: readonly { stage: number; completedAt: string }[], firsts: readonly FirstLine[], bests: readonly BestBeaten[]): NewsPageData[] {
    const sorted = [...stages].sort((a, b) => a.stage - b.stage);
    return sorted.map((s, i) => {
        const from = i === 0 ? '' : sorted[i - 1].completedAt;
        const during = (at: string) => at > from && at <= s.completedAt;
        const beaten = bests.filter((b) => during(b.at));
        const games = new Map<string, string>();
        for (const b of beaten) if (b.gameSlug && b.title) games.set(b.gameSlug, b.title);
        return {
            stage: s.stage,
            completedAt: s.completedAt,
            firsts: firsts.filter((f) => during(f.at)),
            bests: beaten.length,
            bestGames: [...games].slice(0, 3).map(([gameSlug, title]) => ({ gameSlug, title })),
        };
    });
}
