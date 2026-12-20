import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { CATALOG_TAG } from '@/src/lib/catalog/studio';
import { MAX_STUDIOS_PER_USER, isStudioAge } from '@/src/lib/studio/rules';
import { restoreCheck, studioRestoreSchema, type Heir } from '@/src/lib/studio/members';
import { isUuid } from '@/src/lib/studio/server';

/**
 * POST /api/admin/studio/studios/{id} `{ owner?: username }` — G6: bring a suspended studio back.
 * Nothing was deleted while it was suspended, so its games return to the shelf with it. A studio
 * left without an owner needs one: the admin names an adult account by username, who joins as owner.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;
    const parsed = studioRestoreSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success || !isUuid(id)) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const studio = await prisma.studio.findUnique({ where: { id }, select: { status: true, members: { select: { role: true, userId: true } } } });
    if (!studio) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const name = parsed.data.owner.replace(/^@/, '');
    const user = name ? await prisma.user.findFirst({ where: { username: { equals: name, mode: 'insensitive' } }, select: { id: true, birthYear: true, isBanned: true } }) : null;
    const others = user ? await prisma.studioMember.count({ where: { userId: user.id, studioId: { not: id } } }) : 0;
    const heir: Heir | null = user ? { adult: isStudioAge(user.birthYear), banned: user.isBanned, otherStudios: others } : null;
    const check = restoreCheck({ status: studio.status, owners: studio.members.filter((m) => m.role === 'OWNER').length }, Boolean(name), heir, MAX_STUDIOS_PER_USER);
    if (!check.ok) return NextResponse.json({ error: check.error }, { status: check.error === 'bad_state' ? 409 : 400 });

    const restored = await prisma.$transaction(async (tx) => {
        if (check.addOwner && user) {
            await tx.studioMember.upsert({
                where: { studioId_userId: { studioId: id, userId: user.id } },
                create: { studioId: id, userId: user.id, role: 'OWNER' },
                update: { role: 'OWNER' },
            });
        }
        // Guarded on the status read above: two admins restoring at once change it once.
        const done = await tx.studio.updateMany({ where: { id, status: 'SUSPENDED' }, data: { status: 'ACTIVE', suspendedReason: null, suspendedAt: null } });
        return done.count === 1;
    });
    if (!restored) return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    revalidateTag(CATALOG_TAG);
    return NextResponse.json({ ok: true });
}
