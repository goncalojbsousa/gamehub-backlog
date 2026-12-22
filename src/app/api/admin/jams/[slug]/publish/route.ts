import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { logAdminAction } from '@/src/utils/adminLogger';
import { JAM_RESULTS_TAG } from '@/src/lib/jams/awards';
import { JAM_ERROR_STATUS, jamError, publishJam } from '@/src/lib/jams/server';

/**
 * POST /api/admin/jams/{slug}/publish — doc 70: "Công bố", once, after "Tính điểm" and the play window.
 * The page shows the scores from the results day on; the scores are locked from now.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    try {
        const publishedAt = await publishJam(slug, admin.id);
        await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: 'JAM_PUBLISH', targetType: 'GameJam', targetId: slug, details: JSON.stringify({}) });
        revalidateTag(JAM_RESULTS_TAG);
        revalidatePath('/[lang]/jams/[slug]', 'page');
        return NextResponse.json({ ok: true, publishedAt });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
}
