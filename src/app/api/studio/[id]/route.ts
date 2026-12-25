import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { studioEditSchema } from '@/src/lib/studio/members';
import { isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** PATCH /api/studio/{id} {name, contactEmail} — the owner edits the studio's name and contact email. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const role = isUuid(id) ? await studioRole(user.id, id) : null;
    if (!role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (role !== 'OWNER') return NextResponse.json({ error: 'owner' }, { status: 403 });

    const parsed = studioEditSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    // select: only the id, so the edit works before and after a column is added (20270120120000).
    await prisma.studio.update({ where: { id }, data: parsed.data, select: { id: true } });
    return NextResponse.json({ ok: true });
}
