import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { listReports, resolveReport } from '@/src/lib/moments/server';
import { FriendsError } from '@/src/lib/friends/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** Khoảnh khắc bị báo cáo (doc 48 §3.7): GET lists them (pending first), PATCH handles one. Admins only. */
async function requireAdmin(): Promise<string | NextResponse> {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (user?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return userId;
}

export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const status = new URL(request.url).searchParams.get('status') === 'all' ? 'ALL' : 'PENDING';
    return NextResponse.json({ reports: await listReports(status) }, { headers: { 'Cache-Control': 'private, no-store' } });
}

const bodySchema = z.object({
    id: z.string().uuid(),
    status: z.enum(['RESOLVED', 'DISMISSED']),
    blockDays: z.number().int().min(1).max(30).optional(),
});

export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    try {
        await resolveReport(admin, parsed.data.id, parsed.data.status, parsed.data.blockDays);
    } catch (error) {
        if (error instanceof FriendsError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status });
        throw error;
    }
    return NextResponse.json({ ok: true });
}
