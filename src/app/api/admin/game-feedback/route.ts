import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { activeGames, adminVoice } from '@/src/lib/game-voice/db';
import { isSlug } from '@/src/lib/game-voice/rules';

const PRIVATE = { 'Cache-Control': 'private, no-store' };

/**
 * GET /api/admin/game-feedback — the games with taps or ideas, the most active first.
 * `?game=slug` — one game: every tag with its count (hidden ones too) and its ideas. Totals only, never a sender.
 */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const slug = new URL(request.url).searchParams.get('game');
    try {
        if (slug === null) {
            const rows = await activeGames();
            const games = await Promise.all(rows.map(async (r) => ({ ...r, title: (await findAnyGame(r.slug))?.title ?? r.slug })));
            return NextResponse.json({ games }, { headers: PRIVATE });
        }
        const game = isSlug(slug) ? await findAnyGame(slug) : undefined;
        if (!game) return NextResponse.json({ error: 'Unknown game' }, { status: 404, headers: PRIVATE });
        return NextResponse.json({ game: { slug: game.id, title: game.title }, ...(await adminVoice(game.id)) }, { headers: PRIVATE });
    } catch (error) {
        console.error('admin game feedback failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500, headers: PRIVATE });
    }
}
