import type { Metadata } from 'next';
import PlayArcade, { type ArcadeInitial } from './play-arcade';
import { PLAYCOMBO_CATEGORIES, type PlayComboGame } from '@/src/data/playcombo';
import { playComboCount } from '@/src/data/playcombo-games';
import { playableGames } from '@/src/lib/catalog/studio';

/**
 * The arcade is a presentation layer over a static catalogue, so it can be
 * prerendered - unlike the homepage, which needs IGDB and the session cookie.
 * Only the first row of each category is sent; the client asks `/api/arcade`
 * for the rest, so 2,000+ games never ship in one payload.
 */
export const metadata: Metadata = {
    title: 'Game9K — Instant-play arcade',
    description: `${playComboCount} free browser games you can play without installing anything.`,
};

const ROW_SIZE = 12;

const brief = (g: PlayComboGame): PlayComboGame => ({
    id: g.id,
    title: g.title,
    url: g.url,
    image: g.image,
    category: g.category,
    description: g.description.length > 220 ? `${g.description.slice(0, 217)}…` : g.description,
});

async function initialData(): Promise<ArcadeInitial> {
    // E2: approved studio games come first in their category.
    const catalogue = await playableGames();
    const counts: ArcadeInitial['counts'] = {};
    const rows: ArcadeInitial['rows'] = {};
    for (const { id } of PLAYCOMBO_CATEGORIES) {
        const games = catalogue.filter((g) => g.category === id);
        if (!games.length) continue;
        counts[id] = games.length;
        rows[id] = games.slice(0, ROW_SIZE).map(brief);
    }
    return { total: catalogue.length, counts, rows };
}

export default async function PlayPage() {
    return <PlayArcade initial={await initialData()} />;
}
