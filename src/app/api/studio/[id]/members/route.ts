import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { memberName, seesPrivate, type StudioInviteView, type StudioMemberView } from '@/src/lib/studio/members';
import { isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';

/**
 * GET /api/studio/{id}/members — who is in the studio, by display name only
 * (no emails; real names and account ids for owners only). The owner also sees the codes still open, without the codes.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const role = isUuid(id) ? await studioRole(user.id, id) : null;
    if (!role) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const now = new Date();
    const [rows, invites] = await Promise.all([
        prisma.studioMember.findMany({
            where: { studioId: id },
            orderBy: [{ role: 'desc' }, { joinedAt: 'asc' }],
            select: { userId: true, role: true, joinedAt: true, user: { select: { username: true, name: true } } },
        }),
        role === 'OWNER'
            ? prisma.studioMemberInvite.findMany({
                  where: { studioId: id, usedAt: null, revokedAt: null, expiresAt: { gt: now } },
                  orderBy: { createdAt: 'desc' },
                  select: { id: true, expiresAt: true, createdAt: true },
              })
            : Promise.resolve([]),
    ]);
    // Members see usernames only, and no one else's account id; owners need the ids to change roles.
    const full = seesPrivate(role);
    const members: StudioMemberView[] = rows.map((m) => ({
        userId: full || m.userId === user.id ? m.userId : '',
        name: memberName(m.user, full || m.userId === user.id),
        role: m.role === 'OWNER' ? 'OWNER' : 'MEMBER',
        joinedAt: m.joinedAt.toISOString(),
        isYou: m.userId === user.id,
    }));
    const open: StudioInviteView[] = invites.map((i) => ({ id: i.id, expiresAt: i.expiresAt.toISOString(), createdAt: i.createdAt.toISOString() }));
    return NextResponse.json({ role, members, invites: open }, { headers: { 'Cache-Control': 'no-store' } });
}
