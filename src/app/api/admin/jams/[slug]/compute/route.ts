import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { logAdminAction } from '@/src/utils/adminLogger';
import { JAM_ERROR_STATUS, computeJam, jamError } from '@/src/lib/jams/server';

/** POST /api/admin/jams/{slug}/compute — doc 70 §7: "Tính điểm", by hand after the play window. Runs again until published. */
export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    try {
        const entries = await computeJam(slug, admin.id);
        await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: 'JAM_COMPUTE', targetType: 'GameJam', targetId: slug, details: JSON.stringify({ entries }) });
        return NextResponse.json({ ok: true, entries });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    } finally {
        revalidatePath('/[lang]/jams/[slug]', 'page');
    }
}
