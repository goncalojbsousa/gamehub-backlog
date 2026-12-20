import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { auth } from '@/src/lib/auth/authConfig';
import { FEEDBACK_STATUSES, type FeedbackStatus } from '@/src/lib/feedback/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** Admins only; the reason is answered as a status, never a redirect. */
async function requireAdmin(): Promise<NextResponse | null> {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (user?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return null;
}

/** GET /api/admin/feedback?status=NEW — the latest 100 Góp ý, newest first, with counts by status. */
export async function GET(request: Request) {
    const denied = await requireAdmin();
    if (denied) return denied;
    const raw = new URL(request.url).searchParams.get('status');
    const status = FEEDBACK_STATUSES.includes(raw as FeedbackStatus) ? (raw as FeedbackStatus) : undefined;
    try {
        const [rows, counts] = await Promise.all([
            prisma.feedback.findMany({
                where: status ? { status } : {},
                orderBy: { createdAt: 'desc' },
                take: 100,
                select: { id: true, kind: true, message: true, page: true, lang: true, device: true, status: true, createdAt: true, userId: true },
            }),
            prisma.feedback.groupBy({ by: ['status'], _count: { _all: true } }),
        ]);
        return NextResponse.json(
            {
                items: rows.map(({ userId, id, ...r }) => ({ ...r, id: id.toString(), signedIn: userId !== null })),
                counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
            },
            { headers: { 'Cache-Control': 'private, no-store' } }
        );
    } catch (error) {
        console.error('feedback list failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** PATCH /api/admin/feedback { id, status } — mark a Góp ý read or done. Its text never changes. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const denied = await requireAdmin();
    if (denied) return denied;
    const body = (await request.json().catch(() => null)) as { id?: unknown; status?: unknown } | null;
    if (!body || typeof body.id !== 'string' || !/^\d{1,18}$/.test(body.id) || !FEEDBACK_STATUSES.includes(body.status as FeedbackStatus)) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    try {
        await prisma.feedback.update({ where: { id: BigInt(body.id) }, data: { status: body.status as FeedbackStatus } });
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('feedback update failed', error);
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
}
