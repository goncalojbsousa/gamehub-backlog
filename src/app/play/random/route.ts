import { NextResponse, type NextRequest } from 'next/server';
import { playPath } from '@/src/data/own-games';
import { minAge, PROMOTED_AGE } from '@/src/data/age-ratings';
import { playableGames } from '@/src/lib/catalog/studio';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';

/**
 * "Chơi ngẫu nhiên": a game picked by chance from the curated selection, then
 * a redirect to its page. Only games promoted to everyone (≤ 12+), never a
 * hidden one, never the game the player came from (`?not=<id>`), and, when
 * asked, from one category (`?category=<id>`).
 */
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const not = request.nextUrl.searchParams.get('not');
    const category = request.nextUrl.searchParams.get('category');
    const [games, hidden, ratings] = await Promise.all([playableGames(), hiddenSlugs(), ageRatings()]);
    const cap = parseInt(PROMOTED_AGE, 10);
    const blocked = new Set(hidden);
    const pool = games.filter(
        (g) => g.id !== not && !blocked.has(g.id) && minAge(g, ratings[g.id]) <= cap && (!category || g.category === category),
    );
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const target = pick ? playPath(pick.id) : '/play';
    return NextResponse.redirect(new URL(target, request.url), { status: 307, headers: { 'Cache-Control': 'no-store' } });
}
