import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import type { SuspendReason, SuspendedStudioView } from '@/src/lib/studio/members';

/** GET /api/admin/studio/studios — G6: suspended studios, newest first, for the admin to restore. */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const rows = await prisma.studio.findMany({
        where: { status: 'SUSPENDED' },
        orderBy: { suspendedAt: 'desc' },
        take: 100,
        select: { id: true, name: true, suspendedReason: true, suspendedAt: true, members: { select: { role: true } }, _count: { select: { games: true } } },
    });
    const studios: SuspendedStudioView[] = rows.map((s) => ({
        id: s.id,
        name: s.name,
        reason: (s.suspendedReason === 'NO_OWNER' ? 'NO_OWNER' : 'ADMIN') as SuspendReason,
        suspendedAt: (s.suspendedAt ?? new Date(0)).toISOString(),
        owners: s.members.filter((m) => m.role === 'OWNER').length,
        members: s.members.length,
        games: s._count.games,
    }));
    return NextResponse.json({ studios }, { headers: { 'Cache-Control': 'no-store' } });
}
