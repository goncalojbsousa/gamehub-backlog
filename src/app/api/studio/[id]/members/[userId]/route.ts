import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { canChangeRole, canRemoveMember, memberRoleSchema, type StudioRole } from '@/src/lib/studio/members';
import { isLastOwnerError, isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

type Params = { params: Promise<{ id: string; userId: string }> };

async function target(studioId: string, userId: string) {
    const m = await prisma.studioMember.findUnique({ where: { studioId_userId: { studioId, userId } }, select: { role: true } });
    return m ? (m.role === 'OWNER' ? 'OWNER' : 'MEMBER') as StudioRole : null;
}

/** DELETE /api/studio/{id}/members/{userId} — leave the studio, or (owner) remove someone. The last owner stays. */
export async function DELETE(_request: Request, { params }: Params) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id, userId } = await params;
    const role = isUuid(id) && isUuid(userId) ? await studioRole(user.id, id) : null;
    const theirs = role && (await target(id, userId));
    if (!role || !theirs) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    try {
        const verdict = await prisma.$transaction(async (tx) => {
            const owners = await tx.studioMember.count({ where: { studioId: id, role: 'OWNER' } });
            const check = canRemoveMember({ id: user.id, role }, { id: userId, role: theirs }, owners);
            if (!check.ok) return check;
            await tx.studioMember.delete({ where: { studioId_userId: { studioId: id, userId } } });
            return check;
        });
        if (!verdict.ok) return NextResponse.json({ error: verdict.error }, { status: verdict.error === 'owner' ? 403 : 409 });
        return NextResponse.json({ ok: true });
    } catch (e) {
        if (isLastOwnerError(e)) return NextResponse.json({ error: 'owner_last' }, { status: 409 });
        throw e;
    }
}

/** PATCH /api/studio/{id}/members/{userId} {role} — an owner makes someone an owner, or steps someone down. */
export async function PATCH(request: Request, { params }: Params) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id, userId } = await params;
    const role = isUuid(id) && isUuid(userId) ? await studioRole(user.id, id) : null;
    const theirs = role && (await target(id, userId));
    if (!role || !theirs) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const parsed = memberRoleSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    try {
        const verdict = await prisma.$transaction(async (tx) => {
            const owners = await tx.studioMember.count({ where: { studioId: id, role: 'OWNER' } });
            const check = canChangeRole({ role }, { role: theirs }, parsed.data.role, owners);
            if (!check.ok) return check;
            await tx.studioMember.update({ where: { studioId_userId: { studioId: id, userId } }, data: { role: parsed.data.role } });
            return check;
        });
        if (!verdict.ok) return NextResponse.json({ error: verdict.error }, { status: verdict.error === 'owner' ? 403 : 409 });
        return NextResponse.json({ ok: true });
    } catch (e) {
        if (isLastOwnerError(e)) return NextResponse.json({ error: 'owner_last' }, { status: 409 });
        throw e;
    }
}
