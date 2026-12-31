import { NextResponse } from 'next/server';
import { z } from 'zod';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { isSwitchId, reportOf } from '@/src/lib/plus-items/rules';
import { readSwitches, saveSwitch } from '@/src/lib/plus-items/server';
import { logAdminAction } from '@/src/utils/adminLogger';

const NO_STORE = { headers: { 'Cache-Control': 'private, no-store' } };
const notReady = () => NextResponse.json({ error: 'Not ready' }, { status: 503, ...NO_STORE });

/** GET /api/admin/prices: every planned price and its switch (docs/nghiep-vu/161 mục 12). ADMIN only. */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const switches = await readSwitches();
    return switches ? NextResponse.json(reportOf(switches), NO_STORE) : notReady();
}

const bodySchema = z.object({ id: z.string().max(40).refine(isSwitchId), visible: z.boolean() });

/** PATCH { id, visible }: show or hide all prices (id "all") or one item's. Goes to the admin log. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const body = bodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
    const { id, visible } = body.data;
    try {
        await saveSwitch(id, visible, admin.id);
    } catch (error) {
        console.error('[admin/prices] not saved:', error);
        return notReady();
    }
    await logAdminAction({ action: visible ? 'ITEM_PRICE_SHOWN' : 'ITEM_PRICE_HIDDEN', adminId: admin.id, adminEmail: admin.email, targetType: 'ITEM_PRICE', details: id });
    const switches = await readSwitches();
    return switches ? NextResponse.json(reportOf(switches), NO_STORE) : notReady();
}
