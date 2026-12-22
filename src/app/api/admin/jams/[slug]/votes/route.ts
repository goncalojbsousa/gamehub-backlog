import { NextResponse } from 'next/server';
import { z } from 'zod';
import '@/src/lib/zod-jitless';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { logAdminAction } from '@/src/utils/adminLogger';
import { JAM_ERROR_STATUS, jamError } from '@/src/lib/jams/server';
import { adminVotes, setVoteVoided } from '@/src/lib/jams/votes';

type Ctx = { params: Promise<{ slug: string }> };

/** GET /api/admin/jams/{slug}/votes — doc 70 §6a: every vote, newest accounts first, for the check before the results. */
export async function GET(_request: Request, { params }: Ctx) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    return NextResponse.json({ votes: await adminVotes((await params).slug) }, { headers: { 'Cache-Control': 'private, no-store' } });
}

/** PATCH {id, voided} — sets a dishonest vote aside, or puts it back. Locked once the results are published. */
export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    const parsed = z.object({ id: z.uuid(), voided: z.boolean() }).strict().safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    try {
        if (!(await setVoteVoided(slug, parsed.data.id, parsed.data.voided, admin.id))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
    await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: parsed.data.voided ? 'JAM_VOTE_VOID' : 'JAM_VOTE_RESTORE', targetType: 'JamVote', targetId: parsed.data.id, details: JSON.stringify({ slug }) });
    return NextResponse.json({ ok: true });
}
