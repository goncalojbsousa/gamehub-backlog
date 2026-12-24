import { translations } from '@/src/constants/translations';
import { playComboGames } from '@/src/data/playcombo-games';
import { matchText, type PlayComboGame } from '@/src/data/playcombo';
import { WORDS } from '@/src/lib/arcadeWords';
import { OWN_TOGETHER_IDS, TOGETHER_IDS } from '@/src/lib/shelves/lobby';
import { readAsk } from '@/src/lib/search/ask';
import { subjectGames, subjectOf } from '@/src/lib/learn/subjects';
import { isUnverifiedLoreQuery } from '@/src/lib/search/lore';

/**
 * Search over the instant-play arcade.
 *
 * This is its own module, not a function inside `playcombo-games.ts`, for one
 * reason that matters at runtime: that file is reachable from `'use server'`
 * services, so anything imported through it would be a server action - and the
 * navbar dropdown, which is a client component, could not call it. Search runs
 * on the server only: `/search` calls it directly, and the navbar and `/play`
 * ask `/api/arcade`. The catalogue must not ship to clients.
 *
 * No start-up cost, no network: the arcade is a static module.
 */

export { NAVBAR_ARCADE_LIMIT, PAGE_ARCADE_LIMIT, groupArcadeByCategory } from '@/src/lib/arcadeGroups';
import { PAGE_ARCADE_LIMIT } from '@/src/lib/arcadeGroups';

/**
 * Display order of a hit: a game whose *title* matches is what the visitor is
 * looking for; then what the word means in English or as a category; a mention
 * in the description is a bonus. Nothing found at all: titles one typo away.
 */
const RANK = { titleStart: 0, titleWord: 1, title: 2, meaning: 3, category: 4, description: 5, typo: 6 } as const;

/** Lower-cases and strips diacritics so "bài" matches "bai" and "đua" matches "dua". */
const fold = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/đ/g, 'd');

/** `phrase` appears in `text` as whole words. */
const holds = (text: string, phrase: string): boolean => ` ${text} `.includes(` ${phrase} `);

const index = playComboGames.map((game) => {
    const words = (value: string) => fold(value).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    return { game, title: fold(game.title), titleWords: words(game.title), description: fold(matchText(game)), descriptionWords: words(matchText(game)) };
});

/** Category names in every language of the site. */
const CATEGORY_NAMES = new Map<string, Set<string>>();
for (const table of Object.values(translations)) {
    for (const [key, label] of Object.entries(table)) {
        if (!key.startsWith('play.category.')) continue;
        const name = fold(label);
        if (!CATEGORY_NAMES.has(name)) CATEGORY_NAMES.set(name, new Set());
        CATEGORY_NAMES.get(name)!.add(key.slice('play.category.'.length));
    }
}

/** True when the words are at most `max` single-letter changes apart. */
function near(a: string, b: string, max: number): boolean {
    if (Math.abs(a.length - b.length) > max) return false;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (Math.min(...next) > max) return false;
        row = next;
    }
    return row[b.length] <= max;
}

export function searchArcadeGames(query: string, limit = PAGE_ARCADE_LIMIT): PlayComboGame[] {
    const needle = fold(query.trim()).replace(/\s+/g, ' ');
    if (needle.length < 2) return [];
    // A8: no game about aliens or unverified mysteries, so nothing to find.
    if (isUnverifiedLoreQuery(needle)) return [];

    // "game bóng rổ": the word game itself says nothing.
    const asked = needle.replace(/^(tro choi|game|games|choi)\s+(?=\S)/, '');
    // The longest phrases win, so "xe đạp" is not read as "đạp"; "xe đua mô tô" keeps both.
    const phrases = WORDS.flatMap(([vi, en]) => vi.filter((v) => holds(asked, v)).map((v) => ({ v, en })));
    const meanings = [...new Set(phrases.filter((p) => !phrases.some((o) => o.v !== p.v && holds(o.v, p.v))).flatMap((p) => p.en))];
    const categories = new Set([...(CATEGORY_NAMES.get(asked) ?? []), ...meanings.filter((m) => m.startsWith('#')).map((m) => m.slice(1))]);
    const words = meanings.filter((m) => !/^[#@]/.test(m)).map((m) => m.replace(/-/g, ' '));
    const forTwo = meanings.includes('@two');
    // "vẽ" is a word of its own: do not find it inside "adventure".
    const short = needle.length < 4;
    const within = (text: string, plain: string) => (short ? holds(plain, needle) : text.includes(needle));

    const hits: Array<{ game: PlayComboGame; rank: number }> = [];
    for (const { game, title, titleWords, description, descriptionWords } of index) {
        let rank: number;
        if (title.startsWith(needle) && !(short && words.length && !holds(titleWords, needle))) rank = RANK.titleStart;
        else if (title.includes(` ${needle}`) && !(short && words.length && !holds(titleWords, needle))) rank = RANK.titleWord;
        else if (within(title, titleWords)) rank = RANK.title;
        else if ((forTwo && (TOGETHER_IDS.includes(game.id) || OWN_TOGETHER_IDS.includes(game.id))) || words.some((m) => (m.length > 3 ? ` ${titleWords}`.includes(` ${m}`) : holds(titleWords, m)))) rank = RANK.meaning;
        else if (categories.has(game.category)) rank = RANK.category;
        else if (within(description, descriptionWords) || words.some((m) => holds(descriptionWords, m))) rank = RANK.description;
        else continue;
        hits.push({ game, rank });
    }

    // "học vật lý", "game học anh": a subject, not a title. Its games, or none when none teaches it.
    if (!hits.length || /^(hoc|on|mon) /.test(asked)) {
        const subject = subjectOf(readAsk(query));
        const teaching = subject ? subjectGames(subject).flatMap((id) => index.find((g) => g.game.id === id)?.game ?? []) : [];
        if (teaching.length) return teaching.slice(0, limit);
        if (!hits.length && subject) return [];
    }

    // The word "game" itself is no title: "game học anh" once found every title with "Game" in it.
    if (!hits.length && asked.length >= 4) {
        const typed = asked.split(' ').filter((w) => w.length >= 4);
        const close = (word: string, words: string) => words.split(' ').some((w) => w.length >= 4 && near(word, w, word.length >= 8 ? 2 : 1));
        for (const { game, titleWords } of index) {
            if (typed.length && typed.every((w) => close(w, titleWords))) hits.push({ game, rank: RANK.typo });
        }
    }

    // Stable within a rank: the selection's order, best game first.
    hits.sort((a, b) => a.rank - b.rank);
    return hits.slice(0, limit).map((hit) => hit.game);
}
