import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { hashMemberCode, newInviteCode } from '@/src/lib/studio/codes';
import { MAX_MEMBERS, MAX_OPEN_MEMBER_INVITES, MEMBER_INVITE_TTL_MS } from '@/src/lib/studio/members';
import { isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/studio/{id}/invites — the owner makes a single-use code to join
 * the studio as a member. The code is shown once; only its hash is kept.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const role = isUuid(id) ? await studioRole(user.id, id) : null;
    if (!role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (role !== 'OWNER') return NextResponse.json({ error: 'owner' }, { status: 403 });

    const now = new Date();
    const [members, open] = await Promise.all([
        prisma.studioMember.count({ where: { studioId: id } }),
        prisma.studioMemberInvite.count({ where: { studioId: id, usedAt: null, revokedAt: null, expiresAt: { gt: now } } }),
    ]);
    if (members >= MAX_MEMBERS) return NextResponse.json({ error: 'full' }, { status: 409 });
    if (open >= MAX_OPEN_MEMBER_INVITES) return NextResponse.json({ error: 'invites' }, { status: 409 });

    const expiresAt = new Date(now.getTime() + MEMBER_INVITE_TTL_MS);
    for (let attempt = 0; attempt < 3; attempt++) {
        const code = newInviteCode();
        try {
            const invite = await prisma.studioMemberInvite.create({
                data: { studioId: id, codeHash: hashMemberCode(code), createdById: user.id, createdAt: now, expiresAt },
                select: { id: true },
            });
            return NextResponse.json({ ok: true, id: invite.id, code, expiresAt: expiresAt.toISOString() }, { status: 201 });
        } catch (e) {
            if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')) throw e;
        }
    }
    return NextResponse.json({ error: 'generic' }, { status: 503 });
}
