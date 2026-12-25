import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction, getClientIP, getUserAgent } from '@/src/utils/adminLogger';
import { mapOff, mapOffSchema, planetReports } from '@/src/app/[lang]/admin/planets/data';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

/** GET /api/admin/planets — S7: reported planets, grouped (ADMIN only). */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const planets = await planetReports();
    if (!planets) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
    return NextResponse.json({ planets }, { headers: { 'Cache-Control': 'private, no-store' } });
}

/** POST /api/admin/planets {groupId, action: 'map_off'} — S7: take a planet off the 9K map (ADMIN only). */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = mapOffSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
    const result = await mapOff(parsed.data.groupId);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 404 });
    if (result.changed) {
        await logAdminAction({
            action: 'PLANET_MAP_OFF',
            adminId: admin.id,
            adminEmail: admin.email || 'unknown',
            targetId: parsed.data.groupId,
            targetType: 'FRIEND_GROUP',
            details: 'Planet taken off the 9K map after reports',
            ipAddress: getClientIP(request),
            userAgent: getUserAgent(request),
        });
    }
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
