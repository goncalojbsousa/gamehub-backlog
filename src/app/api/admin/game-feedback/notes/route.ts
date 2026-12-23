import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { adminNotes, deleteNote, linkNote, sendToStudio } from '@/src/lib/game-voice/notes';
import { isId, isSlug, parseNoteChange, parseSend } from '@/src/lib/game-voice/rules';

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

/**
 * POST { game, items: [{ id, text? }], note? } — pass notes on to the game's studio as "Admin Game9K": word for
 * word, with a line from the admin, or up to 50 at once. The studio gets copies without anything about the players.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const input = parseSend(await request.json().catch(() => null));
    if (!input) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const sent = await sendToStudio(input);
        return sent === null ? NextResponse.json({ error: 'Already sent, or no studio to send to' }, { status: 409 }) : NextResponse.json({ sent }, { status: 201 });
    } catch (error) {
        console.error('game note send failed', error instanceof Error ? error.name : 'unknown');
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** PATCH { id, ideaId } — link a note to an idea of its game (null unlinks). Its words never change. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const change = parseNoteChange(await request.json().catch(() => null));
    if (!change) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const result = await linkNote(change.id, change.ideaId);
        return result.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Not an idea of this game' }, { status: 400 });
    } catch (error) {
        if ((error as { code?: string }).code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
        console.error('game note update failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** DELETE ?id=12 — delete what a player wrote. */
export async function DELETE(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const id = new URL(request.url).searchParams.get('id');
    if (!isId(id)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        return (await deleteNote(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
    } catch (error) {
        console.error('game note delete failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
