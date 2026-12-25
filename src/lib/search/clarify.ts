/**
 * Hỏi lại cho rõ (docs/nghiep-vu/38-hoi-lai-cho-ro.md): when a question to the
 * game finder is still vague ("chơi gì", "game nhẹ nhàng"), the finder asks one
 * or two short questions with ready answers instead of guessing a list.
 *
 * Pure and deterministic, no model and no network: it looks only at which
 * values of the reading (`ask.ts`) are known and which are missing. A model,
 * when one is configured, may help *read* a sentence; whether to ask stays here.
 *
 * Rules (Doc 38):
 *  - never more than MAX_CARDS questions in a whole search, counted from what
 *    is already known, so answering a card never brings a third one;
 *  - never when the question is already concrete: a kind of game, a skill, a
 *    plan, a title or topic, or two values known;
 *  - never once the player chose "Bỏ qua, gợi ý luôn" (`skip`);
 *  - only about mood, time and who is playing; never a name, an e-mail or an
 *    exact age.
 */
import { askValues, type Ask, type AskValue } from './ask';

export type ClarifyFacet = 'company' | 'mood' | 'time' | 'subject';

export interface ClarifyCard {
    facet: ClarifyFacet;
    /** Ready answers, one tap each. */
    options: AskValue[];
}

export interface ClarifyPlan {
    /** What is known, in display order ("Mình hiểu là: …"). */
    known: AskValue[];
    /** What is still open among the facets the finder can ask about. */
    missing: ClarifyFacet[];
    /** The questions to show now: empty means "answer straight away". */
    cards: ClarifyCard[];
}

/** At most this many questions for one search. */
export const MAX_CARDS = 2;
/** With this many values known, the finder answers without asking. */
export const ENOUGH = 2;

/** The order questions are asked in: who is playing narrows the most (two players and children are hard rules). */
export const CLARIFY_ORDER: readonly ClarifyFacet[] = ['company', 'mood', 'time'];

export const CLARIFY_OPTIONS: Readonly<Record<ClarifyFacet, readonly AskValue[]>> = {
    company: ['company.solo', 'company.two', 'company.kid'],
    mood: ['mood.chill', 'mood.thrill'],
    time: ['time.short', 'time.long'],
    subject: ['skill.LANGUAGE', 'skill.MATH', 'subject.biology', 'subject.chemistry', 'subject.geography', 'subject.health'],
};

type Reading = Pick<Ask, 'mood' | 'time' | 'company' | 'skill' | 'path' | 'genres' | 'rest'> & Partial<Pick<Ask, 'age' | 'notGenres' | 'subject' | 'study'>>;

/** What to ask, if anything, for a question already read. */
export function clarify(read: Reading, { skip = false }: { skip?: boolean } = {}): ClarifyPlan {
    const known = askValues({ age: null, notGenres: [], ...read });
    // "game học": learning is clear, only the subject is open. Nothing else is asked.
    if (read.study && !read.skill && !read.subject && !read.rest.trim() && !(read.genres?.length ?? 0)) {
        return { known, missing: ['subject'], cards: skip ? [] : [{ facet: 'subject', options: [...CLARIFY_OPTIONS.subject] }] };
    }
    const missing = CLARIFY_ORDER.filter((f) => read[f as 'mood' | 'time' | 'company'] === null);
    const concrete = read.path || !!read.subject || read.skill !== null || (read.genres?.length ?? 0) > 0 || read.rest.trim().length > 0;
    if (skip || concrete || known.length >= ENOUGH) return { known, missing, cards: [] };
    const room = Math.min(MAX_CARDS, ENOUGH - known.length);
    const cards = missing.slice(0, room).map((facet) => ({ facet, options: [...CLARIFY_OPTIONS[facet]] }));
    return { known, missing, cards };
}

/** The question with one answer added, as the player would have typed it. */
export function withAnswer(question: string, phrase: string): string {
    const q = question.trim().replace(/[\s,.;]+$/u, '');
    return q ? `${q}, ${phrase}` : phrase;
}
