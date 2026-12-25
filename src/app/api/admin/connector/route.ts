import { NextResponse } from 'next/server';
import { z } from 'zod';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { ADMIN_ACTIONS } from '@/src/lib/connector/rules';
import { connectorReport, switchConnector } from '@/src/lib/connector/store';
import { logAdminAction } from '@/src/utils/adminLogger';

const NO_STORE = { headers: { 'Cache-Control': 'private, no-store' } };

/** GET /api/admin/connector: totals and switches of the Claude connector (docs/nghiep-vu/138 mục 9). */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const report = await connectorReport();
    return report ? NextResponse.json(report, NO_STORE) : NextResponse.json({ error: 'Not ready' }, { status: 503, ...NO_STORE });
}

const bodySchema = z.object({ action: z.enum(ADMIN_ACTIONS) });

/** PATCH { action }: pause, resume, cut everyone, open to players, close. Each one goes to the admin log. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const body = bodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    if (!(await connectorReport())) return NextResponse.json({ error: 'Not ready' }, { status: 503, ...NO_STORE });
    await switchConnector(body.data.action);
    await logAdminAction({ action: `CONNECTOR_${body.data.action.toUpperCase()}`, adminId: admin.id, adminEmail: admin.email, targetType: 'CONNECTOR' });
    return NextResponse.json(await connectorReport(), NO_STORE);
}
