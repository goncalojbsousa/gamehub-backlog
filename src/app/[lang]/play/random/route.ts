import { NextResponse, type NextRequest } from 'next/server';
import { playPath } from '@/src/data/own-game-paths';
import { localePath } from '@/src/lib/i18n/locale-path';
import { langParam } from '@/src/lib/seo/meta';
import { pickSome } from '@/src/lib/catalog/random-pool';
import { loadRandomPool } from '@/src/lib/catalog/random-source';

/**
 * "Chơi ngẫu nhiên": a game picked by chance from the curated selection, then
 * a redirect to its page. Which games may come up is `randomPool`
 * (src/lib/catalog/random-pool.ts), shared with `/api/random-picks`: only
 * games promoted to everyone (≤ 12+), never a hidden one, never the game the
 * player came from (`?not=<id>`), and, when asked, from one category (`?category=<id>`).
 */
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: Promise<{ lang: string }> }) {
    const not = request.nextUrl.searchParams.get('not');
    const category = request.nextUrl.searchParams.get('category');
    const [pick] = pickSome(await loadRandomPool({ category, not }), 1);
    // Stay in the page's language (doc 52).
    const target = localePath(pick ? playPath(pick.id) : '/play', langParam(await params));
    return NextResponse.redirect(new URL(target, request.url), { status: 307, headers: { 'Cache-Control': 'no-store' } });
}
