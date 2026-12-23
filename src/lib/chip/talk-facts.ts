/**
 * The facts a "Hỏi Chip" answer is built from, worked out on the server so
 * the catalogue never reaches the browser (skill game9k-fast-load). Pure: the
 * route passes the catalogue, the hidden list and the age ratings in, and the
 * tests pass their own.
 */
import type { PlayComboGame } from '@/src/data/playcombo';
import { OWN_GAME_SKILLS, isOwnGame } from '@/src/data/own-games';
import { minAge } from '@/src/data/age-ratings';
import { CATEGORY_SKILLS } from '@/src/lib/shelves/shared';
import { bySimilarity } from '@/src/app/[lang]/play/[id]/similar';
import { TALK_KINDS, TALK_SKILLS, type TalkFacts, type TalkGame, type TalkKind, type TalkSkill } from './talk';

/** Similar games shown under "Có game nào giống?". */
export const TALK_SIMILAR = 3;

const asKind = (category: string): TalkKind => ((TALK_KINDS as readonly string[]).includes(category) ? (category as TalkKind) : 'other');
const asSkills = (list: readonly (string | null | undefined)[]): TalkSkill[] =>
    list.filter((s, i, all): s is TalkSkill => !!s && (TALK_SKILLS as readonly string[]).includes(s) && all.indexOf(s) === i);

/** Vietnamese-only letters: an own game's description mixes Vietnamese sentences with an English tag. */
const VI = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

function shortDescription(game: PlayComboGame): { text: string; lang: 'vi' | 'en' | null } {
    const sentences = game.description.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    if (isOwnGame(game.id)) {
        const vi = sentences.filter((s) => VI.test(s));
        return vi.length ? { text: clip(vi.slice(0, 2).join(' ')), lang: 'vi' } : { text: '', lang: null };
    }
    return sentences.length ? { text: clip(sentences.slice(0, 2).join(' ')), lang: 'en' } : { text: '', lang: null };
}

const clip = (s: string, max = 220) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…`);

export interface FactsInput {
    /** The selection (playComboGames), already in editorial order. */
    catalogue: readonly PlayComboGame[];
    hidden?: readonly string[];
    ratings?: Record<string, string>;
    minor: boolean;
}

/**
 * Facts about one game of the catalogue; no game when `id` is absent, unknown
 * or hidden. Similar games come only from the selection: same shelf, most alike
 * first, never hidden, never for older players than the game (and at most 12+
 * for children and guests).
 */
export function talkFacts(id: string | null, { catalogue, hidden = [], ratings = {}, minor }: FactsInput): Pick<TalkFacts, 'game' | 'minor'> {
    const blocked = new Set(hidden);
    const game = id && !blocked.has(id) ? catalogue.find((g) => g.id === id) : undefined;
    if (!game) return { game: null, minor };
    const kind = asKind(game.category);

    const ageOf = (g: PlayComboGame) => minAge(g, ratings[g.id]);
    const cap = Math.min(ageOf(game), minor ? 12 : 18);
    const pool = catalogue.filter((g) => g.id !== game.id && !blocked.has(g.id) && ageOf(g) <= cap && (kind === 'other' || g.category === kind));
    const description = shortDescription(game);

    return {
        minor,
        game: {
            id: game.id,
            title: game.title,
            kind,
            skills: asSkills(OWN_GAME_SKILLS[game.id] ? [...OWN_GAME_SKILLS[game.id]] : CATEGORY_SKILLS[game.category] ?? []),
            description: description.text,
            descriptionLang: description.lang,
            similar: bySimilarity(game, pool)
                .slice(0, TALK_SIMILAR)
                .map((g): TalkGame => ({ id: g.id, title: g.title, image: g.image })),
        },
    };
}
