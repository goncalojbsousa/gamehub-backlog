import { NextResponse } from 'next/server';
import { z } from 'zod';
import '@/src/lib/zod-jitless';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { logAdminAction } from '@/src/utils/adminLogger';
import { JUDGING_MODES, PAIR_ROUNDS } from '@/src/lib/jams/rules';
import { JAM_ERROR_STATUS, adminJam, jamError, setJudging } from '@/src/lib/jams/server';

/** GET /api/admin/jams/{slug} — doc 70: every entry with its QA state, the admin's own marks, numbers and scores. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    const data = await adminJam(slug, admin.id).catch((error) => {
        console.error('admin jam failed:', error);
        return null;
    });
    if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
}

const judging = z.object({ judgingMode: z.enum(JUDGING_MODES), pairRounds: z.number().int().min(PAIR_ROUNDS.min).max(PAIR_ROUNDS.max) }).strict();

/** PATCH {judgingMode, pairRounds} — doc 79: marks game by game, blind pairs, or both. Locked once the results are published. */
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    const parsed = judging.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    try {
        if (!(await setJudging(slug, parsed.data, admin.id))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
    // No targetId: the column holds a uuid, and a jam goes by its slug here.
    await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: 'JAM_JUDGING_MODE', targetType: 'GameJam', details: JSON.stringify({ slug, ...parsed.data }) });
    return NextResponse.json({ ok: true });
}
