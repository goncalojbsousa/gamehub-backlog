import type { LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { isOwnGame } from '@/src/data/own-games';
import { cardImageUrl, gameTitle, type PlayComboGame } from '@/src/data/playcombo';
import type { MinAge } from '@/src/data/age-ratings';
import { playHref } from '@/src/components/play/play-extras';
import { ORGANIZATION_ID, jsonLdText } from '@/src/lib/seo/jsonld';
import { BRAND } from '@/src/lib/seo/pages';
import { namesOtherPortal, withoutPortals } from '@/src/lib/seo/other-portals';
import { translations } from '@/src/constants/translations';
import { isStudioSlug } from './shared';
import { SITE_URL, absoluteUrl } from '@/src/lib/site';

/**
 * Who made it, only when we know: Game9K for its own games (named here, the page has no other Organization
 * data), the studio of a studio game. Every other game is only hosted here and says nothing.
 */
function makers(game: PlayComboGame): Record<string, unknown> {
    if (isOwnGame(game.id)) {
        const game9k = { '@type': 'Organization', '@id': ORGANIZATION_ID, name: BRAND, url: `${SITE_URL}/` };
        return { author: game9k, publisher: game9k };
    }
    const studio = isStudioSlug(game.id) ? game.studio?.trim() : '';
    return studio && !namesOtherPortal(studio) ? { author: { '@type': 'Organization', name: studio } } : {};
}

/**
 * schema.org VideoGame for search engines. No rating or player count: we only
 * state what we know. The address is the page's canonical one (playHref).
 * AI search quotes this text (docs/nghiep-vu/124-seo-cho-ai.md): the name is the one
 * the page shows in its language, and no other game site is named in it.
 */
export function gameJsonLd(game: PlayComboGame, age: MinAge, genre: string, locale: LocaleCode = 'vi'): string {
    const image = cardImageUrl(game.image, 600);
    // The heading of the page: an own game's name is translated, its Vietnamese one goes along.
    const name = gameTitle(game, (key) => translations[locale][key] ?? '');
    const description = withoutPortals(game.description);
    const data = {
        '@context': 'https://schema.org',
        '@type': ['VideoGame', 'WebApplication'],
        name,
        ...(name !== game.title ? { alternateName: game.title } : {}),
        ...(description ? { description } : {}),
        url: absoluteUrl(localePath(playHref(game.id, game.title), locale)),
        inLanguage: locale,
        ...(image ? { image: absoluteUrl(image) } : {}),
        genre,
        gamePlatform: 'Web browser',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        ...(age ? { typicalAgeRange: `${age}-` } : {}),
        ...makers(game),
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'VND', availability: 'https://schema.org/InStock' },
    };
    // A title or description can never close the script tag.
    return jsonLdText(data);
}
