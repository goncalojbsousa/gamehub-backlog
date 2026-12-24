/** The games a wiki page is about, and what the catalogue already knows of them (server only). */
import { isOwnGame, OWN_GAME_SKILLS } from '@/src/data/own-games';
import { minAge } from '@/src/data/age-ratings';
import { cardImageUrl, categoryLabel, gameTitle } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { madeByFact } from '@/src/components/made-by/bits';
import { MADE_BY_COPY } from '@/src/components/made-by/copy';
import type { TranslationKey } from '@/src/constants/translations';
import { gameLookup, isStudioSlug } from '@/src/lib/catalog/studio';
import type { ServerT } from '@/src/lib/i18n/server-t';
import { madeByOf } from '@/src/lib/made-by/server';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { CATEGORY_SKILLS } from '@/src/lib/shelves/shared';
import { WIKI_COPY } from './copy';
import type { WikiLang, WikiPage } from './types';

export interface WikiGame {
    id: string;
    title: string;
    href: string;
    image: string;
    url: string;
    /** Label shown → value, for the info box. */
    facts: Record<string, string>;
}

/** Games taken down or hidden by an admin are left out: no button to a game that does not open. */
export async function wikiGames(page: WikiPage, lang: WikiLang, t: ServerT): Promise<WikiGame[]> {
    if (!page.gameIds?.length) return [];
    const [games, hidden, ratings] = await Promise.all([gameLookup(), hiddenSlugs(), ageRatings()]);
    const words = WIKI_COPY[lang].facts;
    // Doc 115 · "Ai làm game này", as on the game's own page. Only a game page shows it, for its first game.
    const first = page.category === 'games' ? page.gameIds[0] : null;
    const madeBy = first ? madeByFact(await madeByOf(first), MADE_BY_COPY[lang], lang, isOwnGame(first) ? 'own' : isStudioSlug(first) ? 'studio' : null) : null;
    return page.gameIds.flatMap((id) => {
        const game = games.get(id);
        if (!game || hidden.includes(id)) return [];
        const age = minAge(game, ratings[id]);
        const skills = (OWN_GAME_SKILLS[id] ?? CATEGORY_SKILLS[game.category] ?? []).filter((s): s is string => Boolean(s));
        const maker = isOwnGame(id) ? 'Game9K' : game.studio;
        return [
            {
                id,
                title: gameTitle(game, t),
                href: playHref(game.id, game.title),
                image: cardImageUrl(game.image, 260),
                url: game.url,
                facts: {
                    [words.genre]: categoryLabel(game.category, t),
                    [words.age]: age ? words.fromAge(age) : words.allAges,
                    ...(skills.length ? { [words.skills]: skills.map((s) => t(`skill.${s}` as TranslationKey)).join(', ') } : {}),
                    ...(maker ? { [words.maker]: maker } : {}),
                    ...(madeBy && id === first ? { [MADE_BY_COPY[lang].title]: madeBy } : {}),
                },
            },
        ];
    });
}

/** The info box: on a game's page what the catalogue knows, then the lines written by hand, which win over the same label. */
export function wikiInfobox(page: WikiPage, written: Record<string, string> | undefined, games: WikiGame[]): Array<[string, string]> {
    const known = page.category === 'games' ? games[0]?.facts : undefined;
    return Object.entries({ ...known, ...written });
}
