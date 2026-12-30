/**
 * Server only: each game's achievements (src/data/achievements/<game id>.json, format in ./standard.ts). Pages hand
 * the browser the words of their own language, so it never carries the twelve. A new game needs its file and nothing here.
 */
import type { LocaleCode } from '@/src/constants/locales';
import { ownGameCards } from '@/src/data/own-game-cards';
import { ownGames, RETIRED_OWN_GAMES } from '@/src/data/own-games';
import type { OwnGameCard } from '@/src/data/own-game-rules';
import { GAME_ID_RE } from '@/src/lib/learn/notes';
import type { Achievement, AchievementText } from './standard';

async function read(game: string): Promise<AchievementText[]> {
    if (!GAME_ID_RE.test(game)) return [];
    try {
        const file = (await import(`@/src/data/achievements/${game}.json`)) as { default?: { achievements: AchievementText[] }; achievements?: AchievementText[] };
        return file.default?.achievements ?? file.achievements ?? [];
    } catch {
        return []; // no set for this game
    }
}

/** One game's set in the page's language; empty for a game without one. */
export async function gameAchievements(game: string, locale: LocaleCode): Promise<Achievement[]> {
    return (await read(game)).map((a) => ({ id: a.id, tier: a.tier, title: a.title[locale], text: a.text[locale] }));
}

export interface AchievementGame extends OwnGameCard {
    set: Pick<Achievement, 'id' | 'title'>[];
}

/** Every game that has a set, for /gamification. */
export async function achievementGames(locale: LocaleCode): Promise<AchievementGame[]> {
    const cards = ownGameCards(ownGames.map((g) => g.id).filter((id) => !RETIRED_OWN_GAMES.has(id)));
    const all = await Promise.all(cards.map(async (card) => ({ ...card, set: (await gameAchievements(card.id, locale)).map(({ id, title }) => ({ id, title })) })));
    return all.filter((g) => g.set.length > 0);
}
