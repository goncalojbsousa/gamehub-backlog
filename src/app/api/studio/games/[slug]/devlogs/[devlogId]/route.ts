import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { DEVLOG_TAG, deleteDevlog, devlogGame } from '@/src/lib/studio/devlog';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** DELETE /api/studio/games/{slug}/devlogs/{id} — G7: a member takes one of the studio's notes down. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ slug: string; devlogId: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { slug, devlogId } = await params;
    const game = await devlogGame(slug);
    if (!game || !isUuid(devlogId) || !(await studioRole(user.id, game.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const r = await deleteDevlog(devlogId, game.slug, game.studioId);
    if (!r.removed) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (r.wasLive) revalidateTag(DEVLOG_TAG);
    return NextResponse.json({ ok: true });
}
