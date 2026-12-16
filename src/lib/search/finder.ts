import { translations } from '@/src/constants/translations';
import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboCategoryId, PlayComboGame } from '@/src/data/playcombo';
import { minAge } from '@/src/data/age-ratings';
import { searchArcadeGames } from '@/src/lib/searchArcade';
import { TOGETHER_IDS } from '@/src/lib/shelves/lobby';
import { CATEGORY_SKILLS } from '@/src/lib/shelves/shared';
import { ASK_VALUES, askValues, foldAsk, readAsk, without, type Ask, type AskValue, type Skill } from './ask';

/**
 * The game finder, server half: picks from the selection for a question read
 * by `ask.ts`, and says why each game was picked. Every reason is a fact the
 * catalogue holds (the shelf a game is on, the makers' two-player list, the
 * age floor, a word in its title), never a guess presented as knowledge.
 */

export const FINDER_PICKS = 8;

/** Why a game is in the answer: an understood value, or the topic words. */
export type FinderWhy = AskValue | 'topic';

export interface FinderPick {
    game: PlayComboGame;
    why: FinderWhy[];
}

export interface FinderAnswer {
    values: AskValue[];
    age: number | null;
    /** The topic words left over, in the player's own spelling ("đua xe"). */
    rest: string;
    /** Per value: the question without it, for the chip's remove link. */
    withoutValue: Partial<Record<AskValue, string>>;
    picks: FinderPick[];
}

/** Chip phrases in every language, so a chip tapped in any language reads back. */
const EXTRA: Array<[AskValue, string]> = [];
for (const table of Object.values(translations)) {
    for (const value of ASK_VALUES) {
        const phrase = (table as Record<string, string>)[`finder.say.${value}`];
        if (phrase) EXTRA.push([value, phrase]);
    }
}

export function readQuestion(question: string) {
    return readAsk(question, EXTRA);
}

/** Shelves that play slow and calm, or fast and tense. */
const MOOD: Record<'chill' | 'thrill', PlayComboCategoryId[]> = {
    chill: ['match3', 'memory', 'puzzle', '2048', 'girls', 'quiz'],
    thrill: ['racing', 'arcade', 'sports', 'platform', 'adventure', 'stickman'],
};
/** Shelves of short rounds, and shelves with levels to go through. */
const TIME: Record<'short' | 'long', PlayComboCategoryId[]> = {
    short: ['arcade', '2048', 'match3', 'memory', 'quiz', 'sports'],
    long: ['adventure', 'platform', 'racing', 'puzzle', 'girls'],
};
/** Title words that name a skill outright. */
const SKILL_WORDS: Record<Skill, string[]> = {
    MEMORY: ['memory', 'pairs', 'remember', 'tri nho', 'lat the'],
    LOGIC: ['puzzle', 'logic', 'brain', 'sort', 'escape', 'maze'],
    MATH: ['math', 'number', 'numbers', '2048', 'sum', 'multiplication', 'tinh nham', 'toan', 'ghep so'],
    LANGUAGE: ['word', 'words', 'letter', 'alphabet', 'english', 'spell', 'tu vung', 'chu cai'],
    REFLEX: ['run', 'rush', 'dash', 'jump', 'race', 'racing'],
    CREATIVITY: ['dress', 'design', 'paint', 'color', 'coloring', 'cook', 'cooking', 'decorate', 'makeup', 'fashion'],
};
const KID_FRIENDLY: PlayComboCategoryId[] = ['memory', 'quiz', 'puzzle', 'girls', '2048', 'match3'];
/** With a child and no age given, keep to games with no age floor. */
const KID_DEFAULT_AGE = 7;

const words = (title: string) => ` ${foldAsk(title)} `;
const forTwo = (g: PlayComboGame) => TOGETHER_IDS.includes(g.id) || /\b(2|two)[ -]?players?\b/i.test(g.title);

/**
 * Picks for a question. Games that meet more of what was asked come first,
 * then the stronger matches, then the selection's own order (best first).
 * Asking for two players or for a child is a hard rule: nothing else is shown.
 */
export function answerQuestion(question: string, opts: FinderOptions = {}): FinderAnswer {
    const read = readQuestion(question);
    const withoutValue: FinderAnswer['withoutValue'] = {};
    for (const v of askValues(read)) withoutValue[v] = without(read, v);
    return { ...answerRead(read, opts), withoutValue };
}

export interface FinderOptions {
    hidden?: readonly string[];
    ratings?: Record<string, string>;
}

/** Picks for a question already read (by `ask.ts`, or by the model in `ai-reader.ts`). */
export function answerRead(read: Ask, { hidden = [], ratings = {} }: FinderOptions = {}): FinderAnswer {
    const values = askValues(read);
    const withoutValue: FinderAnswer['withoutValue'] = {};

    const topic = read.rest.length >= 2 ? searchArcadeGames(read.rest, Number.MAX_SAFE_INTEGER) : [];
    const topicRank = new Map(topic.map((g, i) => [g.id, i]));
    const answer: FinderAnswer = { values, age: read.age, rest: read.rest, withoutValue, picks: [] };
    if (!values.length) return answer;

    const hiddenSet = new Set(hidden);
    const ageCap = read.company === 'kid' ? (read.age ?? KID_DEFAULT_AGE) : 12;
    const scored: Array<{ game: PlayComboGame; why: FinderWhy[]; score: number; order: number }> = [];

    playComboGames.forEach((game, order) => {
        if (hiddenSet.has(game.id)) return;
        const age = minAge(game, ratings[game.id]);
        if (age > ageCap) return;
        if (read.company === 'two' && !forTwo(game)) return;
        if (read.rest && topic.length && !topicRank.has(game.id)) return;

        const why: FinderWhy[] = [];
        let score = 0;
        if (read.company === 'two') { why.push('company.two'); score += 6; }
        if (read.company === 'kid') { why.push('company.kid'); score += KID_FRIENDLY.includes(game.category) ? 2 : 1; }
        if (read.skill) {
            const [first, second] = CATEGORY_SKILLS[game.category] ?? [null, null];
            const named = SKILL_WORDS[read.skill].some((w) => words(game.title).includes(` ${w} `));
            const s = (named ? 4 : 0) + (first === read.skill ? 4 : second === read.skill ? 2 : 0);
            if (s) { why.push(`skill.${read.skill}`); score += s; }
        }
        if (read.mood && MOOD[read.mood].includes(game.category)) { why.push(`mood.${read.mood}`); score += 3; }
        if (read.time && TIME[read.time].includes(game.category)) { why.push(`time.${read.time}`); score += 2; }
        if (topicRank.has(game.id)) { why.push('topic'); score += 6 - Math.min(5, topicRank.get(game.id)! / 4); }
        if (!why.length) return;
        scored.push({ game, why, score, order });
    });

    scored.sort((a, b) => b.why.length - a.why.length || b.score - a.score || a.order - b.order);
    answer.picks = scored.slice(0, FINDER_PICKS).map(({ game, why }) => ({ game: { ...game, description: '' }, why }));
    return answer;
}

/** The plan axis (gamePlanIntent vocabulary) a skill stands for. */
export const PLAN_AXIS: Record<Skill, string> = {
    MEMORY: 'memory',
    LOGIC: 'logic',
    MATH: 'math',
    LANGUAGE: 'english',
    REFLEX: 'focus',
    CREATIVITY: 'creative',
};

export type { Ask };
