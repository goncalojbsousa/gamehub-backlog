import { after, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { readJson } from '@/src/lib/gamification/http';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { clientIp, isUuid } from '@/src/lib/studio/server';
import { DEVLOG_TAG, reviewDevlog } from '@/src/lib/studio/devlog';
import { devlogReviewSchema } from '@/src/lib/studio/devlog-rules';
import { dispatchStudioNotices } from '@/src/lib/studio/notify';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** PATCH /api/admin/studio/devlogs/{id} {action: publish|reject|hide, note} — G7: review a studio's note. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;
    if (!isUuid(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const parsed = devlogReviewSchema.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const r = await reviewDevlog(id, parsed.data.action, admin.id, parsed.data.note);
    if (!r.ok) {
        const status = r.error === 'not_found' ? 404 : r.error === 'bad_state' ? 409 : 400;
        return NextResponse.json({ error: r.error === 'not_found' ? 'Not found' : r.error }, { status });
    }
    if (r.to !== 'REJECTED') revalidateTag(DEVLOG_TAG);
    // The studio's inbox got a notice from the database; push and email go out after the answer.
    after(() => dispatchStudioNotices());
    await logAdminAction({
        action: 'STUDIO_DEVLOG_REVIEW',
        adminId: admin.id,
        adminEmail: admin.email,
        targetId: id,
        targetType: 'GAME_DEVLOG',
        details: JSON.stringify({ gameSlug: r.gameSlug, to: r.to, note: parsed.data.note?.trim() || null }),
        ipAddress: clientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return NextResponse.json({ ok: true, status: r.to });
}
