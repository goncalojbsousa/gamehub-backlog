import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { canMessage, messageSchema, type SubmissionStatus } from '@/src/lib/studio/rules';
import { postMessage, threadOf } from '@/src/lib/studio/messages';
import { isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

async function access(id: string) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    if (!isUuid(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const row = await prisma.gameSubmission.findUnique({ where: { id }, select: { studioId: true, status: true } });
    if (!row || !(await studioRole(user.id, row.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return { user, status: row.status as SubmissionStatus };
}

/** GET /api/studio/submissions/{id}/messages — the feedback thread, for the studio's members. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const a = await access(id);
    if (a instanceof NextResponse) return a;
    return NextResponse.json({ messages: await threadOf(id, { side: 'STUDIO', userId: a.user.id }), canWrite: canMessage(a.status) });
}

/** POST {body} — a studio member writes to QA. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    const a = await access(id);
    if (a instanceof NextResponse) return a;
    if (!canMessage(a.status)) return NextResponse.json({ error: 'locked' }, { status: 409 });
    const parsed = messageSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const r = await postMessage(id, 'STUDIO', a.user.id, parsed.data.body);
    if (!r.ok) return NextResponse.json({ error: 'busy' }, { status: 429 });
    return NextResponse.json({ ok: true, id: r.id }, { status: 201 });
}
