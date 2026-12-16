import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboGame } from '@/src/data/playcombo';
import { minAge } from '@/src/data/age-ratings';
import {
    CATEGORY_AFFINITY,
    CLOSING_CATEGORIES,
    SKILL_KEYWORDS,
    VIRTUE_KEYWORDS,
    WARMUP_CATEGORIES,
    fold,
    hasKeyword,
    parseIntent,
    seedFrom,
    type GamePlan,
    type GamePlanStage,
    type PlanPick,
} from './gamePlanIntent';

export * from './gamePlanIntent';

/**
 * Server half of the Game Plan: picks games from the catalogue (2,000+ games,
 * which client components must not bundle). `/search` builds the plan on the
 * server and hands it to the panel.
 */

interface ScoredGame {
    game: PlayComboGame;
    score: number;
}

/** Relevance over title (×4), description (×1) and category affinity (×2). */
function scoreGame(game: PlayComboGame, axes: string[]): number {
    const title = fold(game.title);
    const description = fold(game.description);
    let score = 0;
    for (const axis of axes) {
        const keywords = [...(SKILL_KEYWORDS[axis] ?? []), ...(VIRTUE_KEYWORDS[axis] ?? [])];
        const affinity = CATEGORY_AFFINITY[axis] ?? [];
        if (affinity.includes(game.category)) score += 2;
        for (const keyword of keywords) {
            if (hasKeyword(title, keyword)) score += 4;
            else if (hasKeyword(description, keyword)) score += 1;
        }
    }
    return score;
}

function pickStable(pool: ScoredGame[], offset: number): PlayComboGame | null {
    if (pool.length === 0) return null;
    return pool[offset % pool.length].game;
}

/**
 * Build the 3-stage plan (charter §8.1): warm-up → core skills → warm
 * closer. Every stage always yields one game — when the keywords match
 * nothing the plan degrades to a deterministic rotation over the catalogue
 * instead of rendering an empty card, and `isEmpty` tells the panel to say
 * so honestly rather than pretend the match was meaningful.
 */
export function buildGamePlan(rawText: string, hidden: readonly string[] = []): GamePlan {
    const catalogue = playComboGames.filter((g) => !hidden.includes(g.id) && minAge(g) < 16);
    const intent = parseIntent(rawText);
    const axes = [...intent.skills, ...intent.virtues];

    const used = new Set<string>();
    const take = (game: PlayComboGame | null): PlayComboGame | null => {
        if (!game || used.has(game.id)) return null;
        used.add(game.id);
        return game;
    };

    const scored: ScoredGame[] = catalogue
        .map((game) => ({ game, score: scoreGame(game, axes) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.game.title.localeCompare(b.game.title));

    const seed = seedFrom(fold(intent.text));
    const fallbackOffset = seed % catalogue.length;

    // Chặng 2 — core: the two best matches (one when only one matched).
    // When nothing matched, fall back to the deterministic rotation so the
    // stage never renders empty; the panel's `isEmpty` flag still says out
    // loud that the match was weak rather than implying a real hit.
    const corePicks: PlanPick[] = [];
    for (const entry of scored) {
        if (corePicks.length >= 2) break;
        const game = take(entry.game);
        if (game) corePicks.push({ game, reasonKey: 'search.plan.pick2' });
    }
    for (let i = 0; corePicks.length < 2 && i < catalogue.length; i++) {
        const game = catalogue[(fallbackOffset + 13 + i) % catalogue.length];
        if (used.has(game.id)) continue;
        used.add(game.id);
        corePicks.push({ game, reasonKey: 'search.plan.pick2' });
    }

    // Chặng 1 — warm-up: light shelf first, then any unused game.
    const warmupPool: ScoredGame[] = [];
    for (let i = 0; i < catalogue.length; i++) {
        const game = catalogue[(fallbackOffset + i) % catalogue.length];
        if (used.has(game.id)) continue;
        if (WARMUP_CATEGORIES.includes(game.category)) warmupPool.push({ game, score: 0 });
    }
    const warmupGame = take(pickStable(warmupPool, 0)) ?? take(pickStable(
        catalogue.map((game) => ({ game, score: 0 })),
        fallbackOffset,
    ));

    // Chặng 3 — warm closer: preference for the gentle shelves, any unused game.
    const closingPool: ScoredGame[] = [];
    for (let i = 0; i < catalogue.length; i++) {
        const game = catalogue[(fallbackOffset + 7 + i) % catalogue.length];
        if (used.has(game.id)) continue;
        if (CLOSING_CATEGORIES.includes(game.category)) closingPool.push({ game, score: 0 });
    }
    const closingGame = take(pickStable(closingPool, 0)) ?? take(pickStable(
        catalogue.map((game) => ({ game, score: 0 })),
        fallbackOffset + 3,
    ));

    const stages: GamePlanStage[] = [
        {
            stage: 1,
            nameKey: 'search.plan.stage1',
            descKey: 'search.plan.stage1Desc',
            minutes: 5,
            picks: warmupGame ? [{ game: warmupGame, reasonKey: 'search.plan.pick1' }] : [],
        },
        {
            stage: 2,
            nameKey: 'search.plan.stage2',
            descKey: 'search.plan.stage2Desc',
            minutes: 10,
            picks: corePicks,
        },
        {
            stage: 3,
            nameKey: 'search.plan.stage3',
            descKey: 'search.plan.stage3Desc',
            minutes: 5,
            picks: closingGame ? [{ game: closingGame, reasonKey: 'search.plan.pick3' }] : [],
        },
    ];

    return { intent, stages, isEmpty: axes.length === 0 };
}
