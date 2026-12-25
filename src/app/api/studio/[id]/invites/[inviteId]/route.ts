import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** DELETE /api/studio/{id}/invites/{inviteId} — the owner revokes an unused code. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; inviteId: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id, inviteId } = await params;
    const role = isUuid(id) && isUuid(inviteId) ? await studioRole(user.id, id) : null;
    if (!role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (role !== 'OWNER') return NextResponse.json({ error: 'owner' }, { status: 403 });

    const done = await prisma.studioMemberInvite.updateMany({
        where: { id: inviteId, studioId: id, usedAt: null, revokedAt: null },
        data: { revokedAt: new Date() },
    });
    if (done.count !== 1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
}
