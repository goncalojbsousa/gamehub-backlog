import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { hashMemberCode } from '@/src/lib/studio/codes';
import { MAX_MEMBERS, memberJoinSchema } from '@/src/lib/studio/members';
import { MAX_STUDIOS_PER_USER } from '@/src/lib/studio/rules';
import { requireStudioUser } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { enforceRateLimit } from '@/src/lib/gamification/http';

type JoinError = 'code' | 'already' | 'limit' | 'full';

/**
 * POST /api/studio/join {code} — a signed-in adult joins a studio as a
 * member with the owner's code. The code works once; a race loses here.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    // Invite codes are guessed here: the same per-IP limit as the link check.
    const denied = await enforceRateLimit();
    if (denied) return denied;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const parsed = memberJoinSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'code' }, { status: 400 });

    const now = new Date();
    const invite = await prisma.studioMemberInvite.findUnique({
        where: { codeHash: hashMemberCode(parsed.data.code) },
        select: { id: true, studioId: true, usedAt: true, revokedAt: true, expiresAt: true, studio: { select: { status: true, name: true } } },
    });
    if (!invite || invite.usedAt || invite.revokedAt || invite.expiresAt <= now || invite.studio.status !== 'ACTIVE') {
        return NextResponse.json({ error: 'code' }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx): Promise<JoinError | null> => {
        // One join at a time per studio, so the member cap holds.
        await tx.$executeRaw`SELECT 1 FROM "Studio" WHERE id = ${invite.studioId}::uuid FOR UPDATE`;
        const already = await tx.studioMember.findUnique({ where: { studioId_userId: { studioId: invite.studioId, userId: user.id } }, select: { role: true } });
        if (already) return 'already';
        if ((await tx.studioMember.count({ where: { userId: user.id } })) >= MAX_STUDIOS_PER_USER) return 'limit';
        if ((await tx.studioMember.count({ where: { studioId: invite.studioId } })) >= MAX_MEMBERS) return 'full';
        const claimed = await tx.studioMemberInvite.updateMany({
            where: { id: invite.id, usedAt: null, revokedAt: null, expiresAt: { gt: now } },
            data: { usedAt: now, usedById: user.id },
        });
        if (claimed.count !== 1) return 'code';
        await tx.studioMember.create({ data: { studioId: invite.studioId, userId: user.id, role: 'MEMBER' } });
        return null;
    });
    if (result) return NextResponse.json({ error: result }, { status: result === 'code' ? 400 : 409 });
    return NextResponse.json({ ok: true, studioId: invite.studioId, name: invite.studio.name }, { status: 201 });
}
