import { NextResponse } from 'next/server';
import type { PlayComboGame } from '@/src/data/playcombo';
import { playComboGames } from '@/src/data/playcombo-games';
import { findAnyGame, studioGames } from '@/src/lib/catalog/studio';
import { searchArcadeGames } from '@/src/lib/searchArcade';

/**
 * GET /api/arcade — the catalogue for client components, which no longer
 * bundle it (2,000+ games). Public and cacheable: nothing here is per user.
 *
 *   ?q=term&limit=6            title-first search (same rule as /search),
 *                              optionally within &category=, paged by &offset=
 *   ?category=puzzle&offset=0  one category, a page at a time
 *   ?ids=a,b,c                 lookup by slug, removed games included so old
 *                              history can still name them
 */
const MAX_LIMIT = 200;
const MAX_IDS = 100;

const brief = (g: PlayComboGame): PlayComboGame => ({
    id: g.id,
    title: g.title,
    url: g.url,
    image: g.image,
    description: g.description.length > 220 ? `${g.description.slice(0, 217)}…` : g.description,
    category: g.category,
});

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number(params.get('limit')) || 24));
    const headers = { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400' };

    const ids = params.get('ids');
    if (ids !== null) {
        const found = await Promise.all(
            [...new Set(ids.split(',').map((s) => s.trim()).filter(Boolean))].slice(0, MAX_IDS).map((id) => findAnyGame(id))
        );
        const games = found
            .filter((g): g is PlayComboGame => Boolean(g))
            .map(brief);
        return NextResponse.json({ games }, { headers });
    }

    const q = params.get('q');
    if (q !== null) {
        const category = params.get('category');
        const offset = Math.max(0, Number(params.get('offset')) || 0);
        // E2: studio games match on title or description, ahead of the built-in catalogue.
        const needle = q.slice(0, 80).trim().toLowerCase();
        const studioHits = needle
            ? (await studioGames()).filter((g) => g.title.toLowerCase().includes(needle) || g.description.toLowerCase().includes(needle))
            : [];
        const hits = [...studioHits, ...searchArcadeGames(q.slice(0, 80), Number.MAX_SAFE_INTEGER)].filter((g) => !category || g.category === category);
        return NextResponse.json({ total: hits.length, games: hits.slice(offset, offset + limit).map(brief) }, { headers });
    }

    const category = params.get('category');
    const offset = Math.max(0, Number(params.get('offset')) || 0);
    const all = [...(await studioGames()), ...playComboGames];
    const list = category ? all.filter((g) => g.category === category) : all;
    return NextResponse.json({ total: list.length, games: list.slice(offset, offset + limit).map(brief) }, { headers });
}
