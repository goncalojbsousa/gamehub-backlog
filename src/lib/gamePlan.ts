import { playComboGames } from '@/src/data/playcombo-games';
import { isRemovedGame, matchText, type PlayComboGame } from '@/src/data/playcombo';
import { minAge } from '@/src/data/age-ratings';
import { OWN_GAME_SCIENCE_LINKS } from '@/src/data/own-games';
import { subjectGames, subjectOf, type Subject } from '@/src/lib/learn/subjects';
import { readAsk } from '@/src/lib/search/ask';
import { TOGETHER_IDS } from '@/src/lib/shelves/lobby';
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
    type PlanGoal,
    type PlanPick,
    type ScienceLink,
} from './gamePlanIntent';

export * from './gamePlanIntent';

/**
 * Server half of the Game Plan: picks games from the catalogue (1,970+ games,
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
    const description = fold(matchText(game));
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

/** The own learning game about folding (a simple model, not research) and where real research games live. */
const FOLDING_GAME = 'g9k-gap-chuoi';
/** Goals where the folding game leads the core stage. */
const SCIENCE_AXES = ['science', 'citizenScience'];
/** Goals where real citizen-science games are linked: science, or caring for the world. */
const SCIENCE_LINK_AXES = [...SCIENCE_AXES, 'care'];

/** A plan is for everyone under 16 too: never a 16+ game, counting the admin's rating. */
const PLAN_AGE_LIMIT = 16;

/**
 * The games a plan may pick: the curated selection only (removed card,
 * gambling and mahjong games are already out of `playComboGames`; checked
 * again here so a future data change cannot slip one in), minus what the
 * admin hid or removed, minus anything rated 16+ by the floor or the admin.
 */
export function planCatalogue(hidden: readonly string[] = [], ratings: Readonly<Record<string, string>> = {}): PlayComboGame[] {
    const hiddenSet = new Set(hidden);
    return playComboGames.filter(
        (g) => !hiddenSet.has(g.id) && !isRemovedGame(g) && minAge(g, ratings[g.id]) < PLAN_AGE_LIMIT,
    );
}

/** What the player can check for themself: the first skill named, else playing together, else what they learnt. */
function goalOf(axes: readonly string[], together: boolean): PlanGoal | null {
    const known: Record<string, PlanGoal> = { memory: 'memory', logic: 'logic', math: 'math', language: 'english', focus: 'focus', patience: 'focus', creativity: 'creativity' };
    for (const axis of axes) if (known[axis]) return known[axis];
    return axes.length === 0 ? null : together ? 'together' : 'knowledge';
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
export function buildGamePlan(
    rawText: string,
    hidden: readonly string[] = [],
    ratings: Readonly<Record<string, string>> = {},
    asked?: { subject: Subject | null; age: number | null },
): GamePlan {
    const catalogue = planCatalogue(hidden, ratings);
    const intent = parseIntent(rawText);
    const read = readAsk(rawText);
    const { subject, age } = asked ?? { subject: subjectOf(read), age: read.age };
    // The games that teach the subject, for this age. None: the plan is not called a plan for the subject.
    const teaching = (subject ? subjectGames(subject) : [])
        .map((id) => catalogue.find((g) => g.id === id))
        .filter((g): g is PlayComboGame => !!g && (age === null || minAge(g, ratings[g.id]) <= age));
    const axes = [...intent.skills, ...intent.virtues];
    const aboutScience = axes.some((axis) => SCIENCE_AXES.includes(axis));
    const linkScience = axes.some((axis) => SCIENCE_LINK_AXES.includes(axis));
    const aboutTogether = intent.virtues.some((axis) => axis === 'friendship' || axis === 'sharing');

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
    // Science or caring for the world: the folding game leads the core stage,
    // and the panel links the real citizen-science games next to it.
    if (aboutScience) {
        const folding = take(catalogue.find((g) => g.id === FOLDING_GAME) ?? null);
        if (folding) corePicks.push({ game: folding, reasonKey: 'search.plan.pick2' });
    }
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

    // Chặng 3 — warm closer. A goal about family or friends closes on a game
    // two people play on one device (the play-together shelf); otherwise the
    // gentle shelves; any unused game as a last resort.
    const closingPool: ScoredGame[] = [];
    let together = false;
    if (aboutTogether) {
        const pairs = TOGETHER_IDS.map((id) => catalogue.find((g) => g.id === id)).filter(
            (g): g is PlayComboGame => !!g && !used.has(g.id),
        );
        if (pairs.length) {
            closingPool.push({ game: pairs[seed % pairs.length], score: 0 });
            together = true;
        }
    }
    for (let i = 0; !together && i < catalogue.length; i++) {
        const game = catalogue[(fallbackOffset + 7 + i) % catalogue.length];
        if (used.has(game.id)) continue;
        if (CLOSING_CATEGORIES.includes(game.category)) closingPool.push({ game, score: 0 });
    }
    const closingGame = take(pickStable(closingPool, 0)) ?? take(pickStable(
        catalogue.map((game) => ({ game, score: 0 })),
        fallbackOffset + 3,
    ));

    if (teaching.length) {
        // Meet, practise, then recall: with three games or fewer the last stage goes back to the first one,
        // which is the point of it. A goal about playing together keeps its game for two at the end.
        const [first, second = first, third] = teaching;
        const last = together && closingGame ? closingGame : (teaching[3] ?? first);
        const pick = (game: PlayComboGame, reasonKey: PlanPick['reasonKey']): PlanPick => ({ game, reasonKey });
        return {
            intent,
            subject,
            goal: subject === 'english' || subject === 'math' ? subject : 'knowledge',
            isEmpty: false,
            scienceLinks: [],
            together,
            stages: [
                { stage: 1, nameKey: 'search.plan.stage1', descKey: 'search.plan.stage1Desc', minutes: 5, picks: [pick(first, 'search.plan.pick2')] },
                { stage: 2, nameKey: 'search.plan.stage2', descKey: 'search.plan.stage2Desc', minutes: 10, picks: (third ? [second, third] : [second]).map((g) => pick(g, 'search.plan.pick2')) },
                { stage: 3, nameKey: 'search.plan.stage3', descKey: 'search.plan.stage3Desc', minutes: 5, picks: [pick(last, together ? 'search.plan.pick3Together' : 'search.plan.pick2')] },
            ],
        };
    }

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
            picks: closingGame
                ? [{ game: closingGame, reasonKey: together ? 'search.plan.pick3Together' : 'search.plan.pick3' }]
                : [],
        },
    ];

    const scienceLinks: ScienceLink[] = linkScience ? (OWN_GAME_SCIENCE_LINKS[FOLDING_GAME] ?? []).map((l) => ({ ...l })) : [];

    return { intent, subject: null, goal: goalOf(axes, together), stages, isEmpty: axes.length === 0, scienceLinks, together };
}
