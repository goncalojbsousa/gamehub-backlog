import { NextResponse } from 'next/server';
import { readJson } from '@/src/lib/gamification/http';
import { requireStudioUser } from '@/src/lib/studio/server';
import { markRead, noticesOf, notifySettingsOf } from '@/src/lib/studio/notify';
import { readSchema } from '@/src/lib/studio/notify-rules';
import { vapid } from '@/src/lib/push/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

/**
 * GET /api/studio/notices — G2: the signed-in member's own inbox (every studio
 * they belong to), the unread count, and each studio's email setting.
 * Another member's or another studio's notices are never in it.
 */
export async function GET() {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const [inbox, settings] = await Promise.all([noticesOf(user.id), notifySettingsOf(user.id)]);
    return NextResponse.json({ ...inbox, settings, pushReady: vapid() !== null }, { headers: { 'Cache-Control': 'no-store' } });
}

/** PATCH {ids?} — mark some of one's own notices read, or all of them. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const parsed = readSchema.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    return NextResponse.json({ ok: true, read: await markRead(user.id, parsed.data.ids) });
}
