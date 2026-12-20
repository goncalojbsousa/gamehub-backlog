import type { LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { isOwnGame } from '@/src/data/own-games';
import { cardImageUrl, type PlayComboGame } from '@/src/data/playcombo';
import type { MinAge } from '@/src/data/age-ratings';
import { playHref } from '@/src/components/play/play-extras';
import { absoluteUrl } from '@/src/lib/site';
import { ORGANIZATION_ID, jsonLdText } from '@/src/lib/seo/jsonld';

/**
 * schema.org VideoGame for search engines. No rating or player count: we only
 * state what we know. The address is the page's canonical one (playHref).
 */
export function gameJsonLd(game: PlayComboGame, age: MinAge, genre: string, locale: LocaleCode = 'vi'): string {
    const image = cardImageUrl(game.image, 600);
    const data = {
        '@context': 'https://schema.org',
        '@type': ['VideoGame', 'WebApplication'],
        name: game.title,
        description: game.description,
        url: absoluteUrl(localePath(playHref(game.id, game.title), locale)),
        inLanguage: locale,
        ...(image ? { image: absoluteUrl(image) } : {}),
        genre,
        gamePlatform: 'Web browser',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        ...(age ? { typicalAgeRange: `${age}-` } : {}),
        // Game9K's own games are made by us; others are only hosted here.
        ...(isOwnGame(game.id) ? { author: { '@id': ORGANIZATION_ID }, publisher: { '@id': ORGANIZATION_ID } } : {}),
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'VND', availability: 'https://schema.org/InStock' },
    };
    // A title or description can never close the script tag.
    return jsonLdText(data);
}
