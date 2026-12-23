import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { createTag, setTagActive } from '@/src/lib/game-voice/db';
import { isId, parseTag } from '@/src/lib/game-voice/rules';
import { refreshVoice } from '@/src/lib/game-voice/server';

/** POST /api/admin/game-feedback/tags { gameSlug, kind, label, labelEn? } — a tag of one game's own. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const input = parseTag(await request.json().catch(() => null));
    if (!input || !(await findAnyGame(input.gameSlug))) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const id = await createTag(input);
        refreshVoice(input.gameSlug);
        return NextResponse.json({ id }, { status: 201 });
    } catch (error) {
        if ((error as { code?: string }).code === 'P2002') return NextResponse.json({ error: 'This tag exists' }, { status: 409 });
        console.error('game tag create failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** PATCH /api/admin/game-feedback/tags { id, active } — hide or show it; its count stays. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const body = (await request.json().catch(() => null)) as { id?: unknown; active?: unknown } | null;
    if (!isId(body?.id) || typeof body.active !== 'boolean') return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const slug = await setTagActive(body.id, body.active);
        if (!slug) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        refreshVoice(slug);
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('game tag update failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
