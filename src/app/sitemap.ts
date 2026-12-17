import { playHref } from '@/src/components/play/play-extras';
import type { MetadataRoute } from 'next';
import { PLAYCOMBO_CATEGORIES, cardImageUrl } from '@/src/data/playcombo';
import { playableGames } from '@/src/lib/catalog/studio';
import { withoutHidden } from '@/src/lib/shelves/hidden';
import { SITE_URL } from '@/src/lib/site';

/** Rebuilt at most once a day; games an admin hides leave at the next build of it. */
export const revalidate = 86400;

const PAGES = ['', '/play', '/daily', '/playground', '/playground/box-puzzle', '/playground/memory-cards', '/about', '/parents', '/studio', '/roadmap'];
const xml = (url: string) => url.replace(/&/g, '&amp;');

/** GET /sitemap.xml — the public pages, the categories and every playable game, for search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const games = await withoutHidden(await playableGames());
    const categories = PLAYCOMBO_CATEGORIES.filter((c) => games.some((g) => g.category === c.id));
    return [
        ...PAGES.map((path) => ({ url: `${SITE_URL}${path || '/'}` })),
        ...categories.map((c) => ({ url: `${SITE_URL}/games?category=${c.id}` })),
        ...games.map((g) => {
            const image = cardImageUrl(g.image, 600);
            return { url: `${SITE_URL}${playHref(g.id, g.title)}`, ...(image ? { images: [xml(new URL(image, SITE_URL).href)] } : {}) };
        }),
    ];
}
