import { after, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { messageSchema } from '@/src/lib/studio/rules';
import { postMessage, threadOf } from '@/src/lib/studio/messages';
import { isUuid } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { dispatchStudioNotices } from '@/src/lib/studio/notify';

export const dynamic = 'force-dynamic';

async function exists(id: string) {
    return isUuid(id) && Boolean(await prisma.gameSubmission.findUnique({ where: { id }, select: { id: true } }));
}

/** GET /api/admin/studio/submissions/{id}/messages — the feedback thread, for QA. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;
    if (!(await exists(id))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ messages: await threadOf(id, { side: 'TEAM', userId: admin.id }), canWrite: true });
}

/** POST {body} — QA writes to the studio (a verdict with rule numbers goes through PATCH on the submission). */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;
    if (!(await exists(id))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const parsed = messageSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const r = await postMessage(id, 'TEAM', admin.id, parsed.data.body);
    if (!r.ok) return NextResponse.json({ error: 'busy' }, { status: 429 });
    // G2: "có tin mới" for the studio (database trigger); push and email go out after the answer.
    after(() => dispatchStudioNotices());
    return NextResponse.json({ ok: true, id: r.id }, { status: 201 });
}
