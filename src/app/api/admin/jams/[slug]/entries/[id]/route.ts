import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { logAdminAction } from '@/src/utils/adminLogger';
import { prisma } from '@/src/lib/prisma';
import { validJudgeScores } from '@/src/lib/jams/rules';
import { JAM_ERROR_STATUS, jamError, setEntryStatus, setJudgeScores } from '@/src/lib/jams/server';

/**
 * PATCH /api/admin/jams/{slug}/entries/{id} — doc 70, admin only:
 * `{ scores: { judgeScore, themeScore } }` (the admin's own marks, 0–100 each) or `{ status: "ACCEPTED" | "RETURNED" }`.
 * The database checks the admin again and refuses once the results are published.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug, id } = await params;
    const body = (await request.json().catch(() => null)) as { scores?: unknown; status?: unknown } | null;
    const entry = await prisma.jamEntry.findFirst({ where: { id, jam: { slug } }, select: { id: true } }).catch(() => null);
    if (!entry) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    try {
        if (body && validJudgeScores(body.scores)) {
            await setJudgeScores(id, body.scores, admin.id);
            await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: 'JAM_JUDGE', targetType: 'JamEntry', targetId: id, details: JSON.stringify({ slug, ...body.scores }) });
        } else if (body && (body.status === 'ACCEPTED' || body.status === 'RETURNED')) {
            await setEntryStatus(id, body.status, admin.id);
            await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: `JAM_${body.status}`, targetType: 'JamEntry', targetId: id, details: JSON.stringify({ slug }) });
        } else {
            return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
        }
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
    return NextResponse.json({ ok: true });
}
