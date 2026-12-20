import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction, getClientIP, getUserAgent } from '@/src/utils/adminLogger';
import { createSponsor, listSponsors } from '@/src/lib/sponsors/admin';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

/** GET /api/admin/sponsors — every event sponsor, any status (ADMIN only). */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const sponsors = await listSponsors();
    if (!sponsors) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
    return NextResponse.json({ sponsors }, { headers: { 'Cache-Control': 'private, no-store' } });
}

/** POST /api/admin/sponsors (multipart) — a new sponsor, waiting for review (ADMIN only). */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const form = await request.formData().catch(() => null);
    if (!form) return NextResponse.json({ error: 'Dữ liệu chưa đúng.' }, { status: 400 });
    try {
        const result = await createSponsor(form);
        if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
        await logAdminAction({
            action: 'SPONSOR_CREATED',
            adminId: admin.id,
            adminEmail: admin.email || 'unknown',
            targetId: result.id,
            targetType: 'EVENT_SPONSOR',
            details: 'Event sponsor added (pending review)',
            ipAddress: getClientIP(request),
            userAgent: getUserAgent(request),
        });
        return NextResponse.json(result, { status: 201, headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
        console.error('sponsor create failed:', error);
        return NextResponse.json({ error: 'Chưa lưu được (database chưa có bảng nhà tài trợ?).' }, { status: 503 });
    }
}
