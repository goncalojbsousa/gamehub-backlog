import { translations } from '@/src/constants/translations';
import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboCategoryId, PlayComboGame } from '@/src/data/playcombo';
import { minAge } from '@/src/data/age-ratings';
import { searchArcadeGames } from '@/src/lib/searchArcade';
import { OWN_TOGETHER_IDS, TOGETHER_IDS } from '@/src/lib/shelves/lobby';
import { CATEGORY_SKILLS } from '@/src/lib/shelves/shared';
import { nearGames, soonFor, subjectGames, subjectOf, type Subject } from '@/src/lib/learn/subjects';
import { ASK_VALUES, askValues, foldAsk, readAsk, without, type Ask, type AskValue, type Genre, type Skill } from './ask';

/**
 * The game finder, server half: picks from the selection for a question read
 * by `ask.ts`, and says why each game was picked. Every reason is a fact the
 * catalogue holds (the shelf a game is on, the makers' two-player list, the
 * age floor, a word in its title), never a guess presented as knowledge.
 */

export const FINDER_PICKS = 8;

/** Why a game is in the answer: an understood value, or the topic words. */
export type FinderWhy = AskValue | 'topic' | 'near';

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
    /**
     * Kinds asked for that no pick is of ("bắn súng" when the selection has no
     * shooting game for this age): the answer says so instead of pretending.
     */
    missing: AskValue[];
    /** A subject was asked for. `ready`: the picks teach it; otherwise they are the nearest games. */
    study: FinderStudy | null;
}

export interface FinderStudy {
    subject: Subject;
    ready: boolean;
    /** Id of the subject's game still being made, or null. */
    soon: string | null;
}

/** Chip phrases in every language, so a chip tapped in any language reads back. */
const EXTRA: Array<[AskValue, string]> = [];
/**
 * The short-time chip said "Chỉ có 5 phút" in every language until 19/12/2026; it now says
 * "a few minutes" (someone with 10 minutes was shown "5"). Old links and history still read back.
 */
for (const phrase of ['Chỉ có 5 phút', 'Only 5 minutes', '只有5分钟', 'Solo 5 minutos', 'बस 5 मिनट', '5 دقائق فقط', 'Juste 5 minutes', 'Só 5 minutos', 'Всего 5 минут', '5分だけ', '딱 5분', 'Solo 5 minuti']) {
    EXTRA.push(['time.short', phrase]);
}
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
/**
 * S13 · What makes a game one of a kind: its shelf, or a word of its title.
 * A word of the title counts for more than the shelf (an arcade shelf holds
 * cafés as well as ninjas). Shooting stays bloodless: the selection holds no
 * gore (the curation gate), so "bắn" means bubbles, stars, tanks and targets.
 */
export const GENRE_MATCH: Record<Genre, { shelves: PlayComboCategoryId[]; words: string[] }> = {
    racing: {
        shelves: ['racing'],
        words: ['race', 'racing', 'racer', 'car', 'cars', 'drift', 'moto', 'motocross', 'motorbike', 'motorbikes', 'kart', 'driving', 'drive', 'driver', 'truck', 'bike', 'freeway', 'rider', 'dua xe', 'xe'],
    },
    shooter: {
        shelves: ['shooter'],
        words: ['shoot', 'shooter', 'shooting', 'shot', 'gun', 'sniper', 'tank', 'tanks', 'cannon', 'archer', 'archery', 'ban'],
    },
    action: {
        shelves: ['shooter', 'stickman', 'arcade'],
        words: ['fight', 'fighter', 'fighting', 'battle', 'battles', 'ninja', 'hero', 'heroes', 'attack', 'defend', 'defense', 'war', 'warrior', 'knight', 'knights', 'bomber', 'bomb', 'smash', 'dragon', 'dragons', 'sword', 'stickman'],
    },
    sports: {
        shelves: ['sports'],
        words: ['soccer', 'football', 'basketball', 'basket', 'penalty', 'golf', 'tennis', 'hoops', 'goal', 'sport', 'sports', 'volleyball', 'badminton', 'bong da'],
    },
    adventure: {
        shelves: ['adventure', 'platform'],
        words: ['adventure', 'run', 'runner', 'jump', 'quest', 'odyssey', 'world', 'escape', 'explorer'],
    },
};

/** How well a game is of a kind: 0 not at all, 3 by shelf, 5 by title, 8 both. */
export function genreFit(game: Pick<PlayComboGame, 'title' | 'category'>, genre: Genre): number {
    const { shelves, words: named } = GENRE_MATCH[genre];
    const title = words(game.title);
    return (shelves.includes(game.category) ? 3 : 0) + (named.some((w) => title.includes(` ${w} `)) ? 5 : 0);
}

const KID_FRIENDLY: PlayComboCategoryId[] = ['memory', 'quiz', 'puzzle', 'girls', '2048', 'match3'];
/** With a child and no age given, keep to games with no age floor. */
const KID_DEFAULT_AGE = 7;

const words = (title: string) => ` ${foldAsk(title)} `;
const forTwo = (g: PlayComboGame) => OWN_TOGETHER_IDS.includes(g.id) || TOGETHER_IDS.includes(g.id) || /\b(2|two)[ -]?players?\b/i.test(g.title);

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
    /** Doc 38 · "Bỏ qua, gợi ý luôn" with nothing understood: the selection's best, in its own order. */
    anyway?: boolean;
}

/** Picks for a question already read (by `ask.ts`, or by the model in `ai-reader.ts`). */
export function answerRead(read: Ask, { hidden = [], ratings = {}, anyway = false }: FinderOptions = {}): FinderAnswer {
    const values = askValues(read);
    const withoutValue: FinderAnswer['withoutValue'] = {};

    const topic = read.rest.length >= 2 ? searchArcadeGames(read.rest, Number.MAX_SAFE_INTEGER) : [];
    const topicRank = new Map(topic.map((g, i) => [g.id, i]));
    const answer: FinderAnswer = { values, age: read.age, rest: read.rest, withoutValue, picks: [], missing: [], study: null };
    if (!values.length && !(anyway && !read.rest)) return answer;
    const subject = subjectOf(read);
    if (subject) return studyAnswer(read, subject, answer, { hidden, ratings, topicRank });
    const genres = read.genres ?? [];
    const notGenres = read.notGenres ?? [];
    // No shooting game fits: the nearest are action games, said as such.
    const stand = (g: Genre): Genre[] => (g === 'shooter' && !genres.includes('action') ? ['shooter', 'action'] : [g]);

    const soloOnly = values.every((v) => v === 'company.solo') && !read.rest;
    const hiddenSet = new Set(hidden);
    const ageCap = read.company === 'kid' ? (read.age ?? KID_DEFAULT_AGE) : 12;
    const scored: Array<{ game: PlayComboGame; why: FinderWhy[]; score: number; order: number; direct: number; turn: number }> = [];

    playComboGames.forEach((game, order) => {
        if (hiddenSet.has(game.id)) return;
        const age = minAge(game, ratings[game.id]);
        if (age > ageCap) return;
        if (read.company === 'two' && !forTwo(game)) return;
        if (read.rest && topic.length && !topicRank.has(game.id)) return;
        if (notGenres.some((g) => genreFit(game, g) > 0)) return;

        const why: FinderWhy[] = [];
        let score = 0;
        // Kinds named are a hard rule too: a racing question shows racing games.
        let direct = 0;
        if (genres.length) {
            let any = false;
            for (const g of genres) {
                const fit = genreFit(game, g);
                if (fit) { why.push(`genre.${g}`); score += fit; any = true; direct++; continue; }
                const near = stand(g)[1];
                const nearFit = near && !why.includes(`genre.${near}`) ? genreFit(game, near) : 0;
                if (nearFit) { why.push(`genre.${near}`); score += nearFit / 2; any = true; }
            }
            if (!any) return;
        }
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
        // "Một mình" alone narrows nothing (almost every game plays solo): the
        // selection's own order answers, best first.
        if (!why.length && !soloOnly) return;
        scored.push({ game, why, score, order, direct, turn: 0 });
    });

    // Two on one device: among equal matches, our own games and the publishers' take turns, so both are seen.
    if (read.company === 'two') {
        const seen = new Map<string, number>();
        for (const s of scored) {
            const key = [s.direct, s.why.length, s.score, OWN_TOGETHER_IDS.includes(s.game.id)].join('|');
            s.turn = seen.get(key) ?? 0;
            seen.set(key, s.turn + 1);
        }
    }

    // A game of the kind asked beats a stand-in (an action game for "bắn súng").
    scored.sort((a, b) => b.direct - a.direct || b.why.length - a.why.length || b.score - a.score || a.turn - b.turn || a.order - b.order);
    const chosen = genres.length > 1 ? takeTurns(scored, genres.map(stand)) : scored.slice(0, FINDER_PICKS);
    answer.picks = chosen.map(({ game, why }) => ({ game: { ...game, description: '' }, why }));
    answer.missing = genres
        .filter((g) => !answer.picks.some((p) => p.why.includes(`genre.${g}`)))
        .map((g) => `genre.${g}` as AskValue);
    return answer;
}

/** What says "this is about the subject": the chip the player's words became. */
const subjectValue = (subject: Subject): AskValue => (subject === 'english' ? 'skill.LANGUAGE' : subject === 'math' ? 'skill.MATH' : `subject.${subject}`);

/**
 * "học anh văn": the games that teach the subject, in the order they were chosen; the other points of the
 * question (age, time, mood, a topic) only move them. A child's age and two players stay hard rules. When
 * none fits, the nearest games are shown and called that.
 */
function studyAnswer(read: Ask, subject: Subject, answer: FinderAnswer, { hidden, ratings, topicRank }: { hidden: readonly string[]; ratings: Record<string, string>; topicRank: Map<string, number> }): FinderAnswer {
    const cap = read.age ?? (read.company === 'kid' ? KID_DEFAULT_AGE : 12);
    const value = subjectValue(subject);
    const pick = (ids: readonly string[], tag: FinderWhy): FinderPick[] =>
        ids
            .flatMap((id, order) => {
                const game = playComboGames.find((g) => g.id === id);
                if (!game || hidden.includes(id) || minAge(game, ratings[id]) > cap || (read.company === 'two' && !forTwo(game))) return [];
                const why: FinderWhy[] = [tag];
                if (read.company === 'two') why.push('company.two');
                if (read.company === 'kid') why.push('company.kid');
                if (read.mood && MOOD[read.mood].includes(game.category)) why.push(`mood.${read.mood}`);
                if (read.time && TIME[read.time].includes(game.category)) why.push(`time.${read.time}`);
                if (topicRank.has(id)) why.push('topic');
                return [{ game: { ...game, description: '' }, why, order }];
            })
            .sort((a, b) => b.why.length - a.why.length || a.order - b.order)
            .slice(0, FINDER_PICKS)
            .map(({ game, why }) => ({ game, why }));
    answer.picks = pick(subjectGames(subject), value);
    const ready = answer.picks.length > 0;
    if (!ready) answer.picks = pick(nearGames(subject), 'near');
    answer.study = { subject, ready, soon: soonFor(subject, (id) => playComboGames.some((g) => g.id === id)) };
    return answer;
}

/**
 * Several kinds asked ("đua xe với bắn nhau"): the kinds take turns, each in
 * its own best-first order, so the answer is not eight racing games. A game of
 * two kinds counts for the first.
 */
function takeTurns<T extends { why: FinderWhy[] }>(scored: T[], kinds: Genre[][]): T[] {
    const queues = kinds.map((tags) => scored.filter((s) => tags.some((g) => s.why.includes(`genre.${g}`))));
    const out: T[] = [];
    const seen = new Set<T>();
    for (let round = 0; out.length < FINDER_PICKS && queues.some((q) => q.length); round++) {
        for (const q of queues) {
            while (q.length && seen.has(q[0])) q.shift();
            const next = q.shift();
            if (next && out.length < FINDER_PICKS) { out.push(next); seen.add(next); }
        }
    }
    return out;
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
