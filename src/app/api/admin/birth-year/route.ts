import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * D3 · Admin review of minor → adult birth-year changes.
 * GET lists pending requests (oldest first); PUT approves or rejects one.
 */
async function requireAdmin(): Promise<string | NextResponse> {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (user?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return userId;
}

export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const rows = await prisma.user.findMany({
        where: { birthYearRequested: { not: null } },
        orderBy: { birthYearRequestedAt: 'asc' },
        take: 100,
        select: { id: true, username: true, birthYear: true, birthYearSetAt: true, birthYearRequested: true, birthYearRequestedAt: true },
    });
    return NextResponse.json(rows);
}

const bodySchema = z.object({ userId: z.string().uuid(), approve: z.boolean() });

export async function PUT(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    const { userId, approve } = parsed.data;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { birthYearRequested: true } });
    if (user?.birthYearRequested == null) return NextResponse.json({ error: 'No pending request' }, { status: 404 });
    await prisma.user.update({
        where: { id: userId },
        data: approve
            ? { birthYear: user.birthYearRequested, birthYearSetAt: new Date(), birthYearRequested: null, birthYearRequestedAt: null }
            : { birthYearRequested: null, birthYearRequestedAt: null },
    });
    return NextResponse.json({ userId, approved: approve });
}
