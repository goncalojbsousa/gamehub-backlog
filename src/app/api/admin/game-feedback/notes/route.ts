import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { adminNotes, changeNote } from '@/src/lib/game-voice/notes';
import { isSlug, parseNoteChange } from '@/src/lib/game-voice/rules';

const PRIVATE = { 'Cache-Control': 'private, no-store' };

/** GET /api/admin/game-feedback/notes?game=slug — what players wrote, newest first; without `game`, of every game. */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const slug = new URL(request.url).searchParams.get('game');
    if (slug !== null && !isSlug(slug)) return NextResponse.json({ error: 'Unknown game' }, { status: 404, headers: PRIVATE });
    try {
        const notes = await adminNotes(slug);
        const titles = new Map(await Promise.all([...new Set(notes.map((n) => n.gameSlug))].map(async (s) => [s, (await findAnyGame(s))?.title ?? s] as const)));
        return NextResponse.json({ notes: notes.map((n) => ({ ...n, game: titles.get(n.gameSlug) })) }, { headers: PRIVATE });
    } catch (error) {
        console.error('admin game notes failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500, headers: PRIVATE });
    }
}

/** PATCH { id, hidden?, ideaId? } — hide a note from the studio, or link it to an idea of that game. Its words never change. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const change = parseNoteChange(await request.json().catch(() => null));
    if (!change) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const { id, ...rest } = change;
        const result = await changeNote(id, rest);
        return result.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Not an idea of this game' }, { status: 400 });
    } catch (error) {
        if ((error as { code?: string }).code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
        console.error('game note update failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
