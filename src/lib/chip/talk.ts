/**
 * "Hỏi Chíp về game" (docs/nghiep-vu/39-hoi-chip-ve-game.md): a player asks
 * Chíp about one game, or about playing games in general, and only ever talks
 * to Chíp, never to another person.
 *
 * This module is pure and client-safe: the question list, the access rule and
 * the answers built by rule from data we already have (the game's category,
 * its skills, similar games from the selection, a short description). It
 * imports no catalogue, sends nothing anywhere and never names a game that the
 * server did not hand over in `TalkFacts`.
 */

/** Chíp's face for an answer: the SVG changes only its eyes and mouth (mascot.tsx). */
export const MOODS = ['vui', 'nghi', 'ngac-nhien', 'ngu'] as const;
export type Mood = (typeof MOODS)[number];

/** Questions about the game on screen. */
export const GAME_QUESTIONS = ['how', 'like', 'tip', 'learn', 'break', 'who'] as const;
/** Questions without a game (chat panel with nothing played yet, or the parent preview). */
export const GENERAL_QUESTIONS = ['learn', 'break', 'safe', 'who'] as const;
export type QuestionId = (typeof GAME_QUESTIONS)[number] | (typeof GENERAL_QUESTIONS)[number];
export const QUESTION_IDS: readonly QuestionId[] = ['how', 'like', 'tip', 'learn', 'break', 'safe', 'who'];

export const isQuestionId = (v: unknown): v is QuestionId => typeof v === 'string' && (QUESTION_IDS as readonly string[]).includes(v);

/** The shelves a rule answer knows about; `other` for a game we only know by its IGDB genres. */
export const TALK_KINDS = ['puzzle', 'arcade', 'match3', 'memory', 'quiz', 'girls', 'sports', 'racing', 'adventure', 'platform', 'shooter', '2048', 'stickman', 'other'] as const;
export type TalkKind = (typeof TALK_KINDS)[number];

export const TALK_SKILLS = ['MEMORY', 'LOGIC', 'REFLEX', 'LANGUAGE', 'MATH', 'CREATIVITY'] as const;
export type TalkSkill = (typeof TALK_SKILLS)[number];

/**
 * CHIP_TALK on the server: `off` hides Hỏi Chíp, `rules` gives everyone the
 * ready-made questions only, `ai` also lets signed-in adults type (when a model
 * key is set). Unset means `rules`: typing is opt-in.
 */
export type TalkMode = 'off' | 'rules' | 'ai';
export function talkMode(value: string | undefined | null): TalkMode {
    const v = (value ?? '').trim().toLowerCase();
    return v === 'off' || v === 'ai' ? v : 'rules';
}

/**
 * Who may type freely: only when the mode is `ai`, a model key is set, and the
 * server found a signed-in adult with a birth year (ai-gate.ts `aiAllowedFor`).
 * Everyone else, guests and children first, gets the ready-made questions.
 */
export function canTypeFor(mode: TalkMode, adult: boolean, aiOn: boolean): boolean {
    return mode === 'ai' && adult && aiOn;
}

/** One game Chíp may point to: always from the selection, chosen by the server. */
export interface TalkGame {
    id: string;
    title: string;
    image: string;
}

/** What the server tells the panel. Nothing here is about the visitor except `canType` and `minor`. */
export interface TalkFacts {
    mode: TalkMode;
    canType: boolean;
    /** True unless the server knows an adult asks: guests and accounts without a birth year count as children. */
    minor: boolean;
    game: null | {
        /** Catalogue id, when the game is playable on Game9K. */
        id: string | null;
        /** Catalogue title, or '' for a game known only by its IGDB page. */
        title: string;
        kind: TalkKind;
        skills: TalkSkill[];
        /** Short description in the language it was written in, or ''. */
        description: string;
        descriptionLang: 'vi' | 'en' | null;
        similar: TalkGame[];
    };
}

/** The wording rule answers are built from (copy.ts of the panel, one per language). */
export interface TalkWords {
    how: Record<TalkKind, string>;
    tip: Record<TalkKind, string>;
    skill: Record<TalkSkill, string>;
    learnIntro: string;
    learnNone: string;
    learnGeneral: string;
    likeIntro: string;
    likeNone: string;
    breakChild: string;
    breakAdult: string;
    safe: string;
    who: string;
    descriptionLead: string;
    playHint: string;
}

export interface TalkAnswer {
    text: string;
    mood: Mood;
    games: TalkGame[];
}

const MOOD_OF: Record<QuestionId, Mood> = {
    how: 'vui',
    like: 'vui',
    tip: 'nghi',
    learn: 'ngac-nhien',
    break: 'ngu',
    safe: 'nghi',
    who: 'vui',
};

const fill = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? vars[k] : all));

/**
 * The ready-made answer to `q`. Built only from `facts` and `words`, so the
 * same question always gets the same answer for the same game, and a parent
 * can read every possible answer beforehand (/family).
 */
export function answerFor(q: QuestionId, facts: Pick<TalkFacts, 'game' | 'minor'>, words: TalkWords, locale: string, name = ''): TalkAnswer {
    const game = facts.game;
    const vars = { game: name };
    const mood = MOOD_OF[q];
    const say = (text: string, games: TalkGame[] = []): TalkAnswer => ({ text: fill(text, vars).replace(/\s+/g, ' ').trim(), mood, games });

    switch (q) {
        case 'how': {
            if (!game) return say(words.who);
            const parts = [words.how[game.kind]];
            if (game.description && game.descriptionLang === (locale === 'vi' ? 'vi' : 'en') && (locale === 'vi' || locale === 'en')) {
                parts.push(`${words.descriptionLead} “${game.description}”`);
            }
            if (game.id) parts.push(words.playHint);
            return say(parts.join(' '));
        }
        case 'tip':
            return say(game ? words.tip[game.kind] : words.tip.other);
        case 'learn': {
            if (!game) return say(words.learnGeneral);
            if (!game.skills.length) return say(words.learnNone);
            return say([words.learnIntro, ...game.skills.map((s) => words.skill[s])].join(' '));
        }
        case 'like': {
            const games = game?.similar ?? [];
            return say(games.length ? words.likeIntro : words.likeNone, games);
        }
        case 'break':
            return say(facts.minor ? words.breakChild : words.breakAdult);
        case 'safe':
            return say(words.safe);
        case 'who':
            return say(words.who);
    }
}

/** Every ready-made answer, for the parent preview: per kind of game, plus the general ones. */
export function everyAnswer(words: TalkWords): Array<{ q: QuestionId; variant: string; text: string }> {
    const out: Array<{ q: QuestionId; variant: string; text: string }> = [];
    for (const k of TALK_KINDS) out.push({ q: 'how', variant: k, text: words.how[k] });
    for (const k of TALK_KINDS) out.push({ q: 'tip', variant: k, text: words.tip[k] });
    out.push({ q: 'learn', variant: 'intro', text: words.learnIntro });
    for (const s of TALK_SKILLS) out.push({ q: 'learn', variant: s, text: words.skill[s] });
    out.push({ q: 'learn', variant: 'none', text: words.learnNone }, { q: 'learn', variant: 'general', text: words.learnGeneral });
    out.push({ q: 'like', variant: 'games', text: words.likeIntro }, { q: 'like', variant: 'none', text: words.likeNone });
    out.push({ q: 'break', variant: 'child', text: words.breakChild }, { q: 'break', variant: 'adult', text: words.breakAdult });
    out.push({ q: 'safe', variant: '', text: words.safe }, { q: 'who', variant: '', text: words.who });
    return out;
}

/** The visit's conversation, kept in sessionStorage only (closing the tab forgets it). */
export const TALK_STORE = 'g9k:chip-talk';
/** "Tắt Hỏi Chíp trên máy này" from /family, kept in localStorage. */
export const TALK_OFF_KEY = 'g9k:chip-talk-off';
/** Read-aloud choice, kept in localStorage; off unless the player turns it on. */
export const TALK_VOICE_KEY = 'g9k:chip-voice';
/** Longest typed question (adults only). */
export const TALK_MAX_CHARS = 200;
/** Longest reply shown from the model. */
export const TALK_MAX_REPLY = 280;

export function talkOffHere(): boolean {
    try {
        return window.localStorage.getItem(TALK_OFF_KEY) === '1';
    } catch {
        return false;
    }
}
