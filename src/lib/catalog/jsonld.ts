import { playPath } from '@/src/data/own-games';
import { cardImageUrl, type PlayComboGame } from '@/src/data/playcombo';
import type { MinAge } from '@/src/data/age-ratings';
import { SITE_URL } from '@/src/lib/site';

/** schema.org VideoGame for search engines. No rating or player count: we only state what we know. */
export function gameJsonLd(game: PlayComboGame, age: MinAge, genre: string): string {
    const image = cardImageUrl(game.image, 600);
    const data = {
        '@context': 'https://schema.org',
        '@type': ['VideoGame', 'WebApplication'],
        name: game.title,
        description: game.description,
        url: `${SITE_URL}${playPath(game.id)}`,
        ...(image ? { image: new URL(image, SITE_URL).href } : {}),
        genre,
        gamePlatform: 'Web browser',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Any',
        ...(age ? { typicalAgeRange: `${age}-` } : {}),
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'VND' },
    };
    // A title or description can never close the script tag.
    return JSON.stringify(data).replace(/</g, '\\u003c');
}
