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

/** IGDB genre names (the /game/[slug] pages) to the shelf whose answers fit best; anything else is `other`. */
const IGDB_KIND: Record<string, TalkKind> = {
    puzzle: 'puzzle',
    strategy: 'puzzle',
    'turn-based strategy (tbs)': 'puzzle',
    'real time strategy (rts)': 'puzzle',
    tactical: 'puzzle',
    racing: 'racing',
    shooter: 'shooter',
    sport: 'sports',
    platform: 'platform',
    adventure: 'adventure',
    'role-playing (rpg)': 'adventure',
    'point-and-click': 'adventure',
    arcade: 'arcade',
    music: 'arcade',
    'quiz/trivia': 'quiz',
};

export function kindFromGenres(genres: readonly string[]): TalkKind {
    for (const g of genres) {
        const kind = IGDB_KIND[g.trim().toLowerCase()];
        if (kind) return kind;
    }
    return 'other';
}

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

function hashIndex(id: string, size: number): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return size ? h % size : 0;
}

export interface FactsInput {
    /** The selection (playComboGames), already in editorial order. */
    catalogue: readonly PlayComboGame[];
    hidden?: readonly string[];
    ratings?: Record<string, string>;
    minor: boolean;
}

/**
 * Facts about a catalogue game (`id`), or about an IGDB-only game known by its
 * genres. Similar games come only from the selection: same shelf, most alike
 * first, never hidden, never for older players than the game (and at most 12+
 * for children and guests).
 */
export function talkFacts(
    target: { id: string | null; genres?: readonly string[]; seed?: string } | null,
    { catalogue, hidden = [], ratings = {}, minor }: FactsInput,
): Pick<TalkFacts, 'game' | 'minor'> {
    if (!target) return { game: null, minor };
    const blocked = new Set(hidden);
    const game = target.id ? catalogue.find((g) => g.id === target.id && !blocked.has(g.id)) ?? null : null;
    const kind = game ? asKind(game.category) : kindFromGenres(target.genres ?? []);

    const ageOf = (g: PlayComboGame) => minAge(g, ratings[g.id]);
    const cap = Math.min(game ? ageOf(game) : 12, minor ? 12 : 18);
    const pool = catalogue.filter((g) => g.id !== game?.id && !blocked.has(g.id) && ageOf(g) <= cap && (kind === 'other' || g.category === kind));
    let similar: PlayComboGame[];
    if (game) similar = bySimilarity(game, pool).slice(0, TALK_SIMILAR);
    else if (kind === 'other') similar = [];
    else {
        const at = hashIndex(target.seed ?? '', pool.length);
        similar = [...pool.slice(at), ...pool.slice(0, at)].slice(0, TALK_SIMILAR);
    }

    const skills = game
        ? asSkills(OWN_GAME_SKILLS[game.id] ? [...OWN_GAME_SKILLS[game.id]] : CATEGORY_SKILLS[game.category] ?? [])
        : kind === 'other'
          ? []
          : asSkills(CATEGORY_SKILLS[kind as keyof typeof CATEGORY_SKILLS] ?? []);
    const description = game ? shortDescription(game) : { text: '', lang: null };
    const brief = (g: PlayComboGame): TalkGame => ({ id: g.id, title: g.title, image: g.image });

    return {
        minor,
        game: {
            id: game?.id ?? null,
            title: game?.title ?? '',
            kind,
            skills,
            description: description.text,
            descriptionLang: description.lang,
            similar: similar.map(brief),
        },
    };
}
