import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { SITE_UPDATES_TAG } from '@/src/lib/feedback/server';
import { changeIdea, createIdea, deleteIdea } from '@/src/lib/game-voice/db';
import { isId, parseIdea, parseIdeaChange } from '@/src/lib/game-voice/rules';
import { refreshVoice } from '@/src/lib/game-voice/server';

/** Prisma: the row (P2025) or the linked post (P2003) is not there. */
const missing = (error: unknown): boolean => ['P2025', 'P2003'].includes((error as { code?: string }).code ?? '');

/** POST /api/admin/game-feedback/ideas { gameSlug, title, titleEn? } — an idea in the Game9K team's own words. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const input = parseIdea(await request.json().catch(() => null));
    if (!input || !(await findAnyGame(input.gameSlug))) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const id = await createIdea(input);
        refreshVoice(input.gameSlug);
        return NextResponse.json({ id }, { status: 201 });
    } catch (error) {
        console.error('game idea create failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/**
 * PATCH /api/admin/game-feedback/ideas { id, title?, titleEn?, status?, reason?, reasonEn?, updateId? }.
 * DECLINED needs a reason; `updateId` links the post that carried it out and makes it DONE. The
 * database stamps the news for the signed-in players who tapped "+1".
 */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = parseIdeaChange(await request.json().catch(() => null));
    if (!parsed) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        refreshVoice(await changeIdea(parsed.id, parsed.change));
        // The Bảng tin counts the "+1" behind each post.
        if (parsed.change.updateId !== undefined || parsed.change.status) revalidateTag(SITE_UPDATES_TAG);
        return NextResponse.json({ ok: true });
    } catch (error) {
        if (missing(error)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        // A declined idea keeps its reason: clearing it is refused by the database.
        if (error instanceof Error && error.message.includes('GameIdea_declined_check')) return NextResponse.json({ error: 'A reason is needed' }, { status: 400 });
        console.error('game idea update failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** DELETE /api/admin/game-feedback/ideas?id=12 — take an idea down, with its "+1". */
export async function DELETE(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const id = new URL(request.url).searchParams.get('id');
    if (!isId(id)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        refreshVoice(await deleteIdea(id));
        revalidateTag(SITE_UPDATES_TAG);
        return NextResponse.json({ ok: true });
    } catch (error) {
        if (missing(error)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        console.error('game idea delete failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
